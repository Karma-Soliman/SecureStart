import "dotenv/config"
import assert from "node:assert/strict"
import { Pool } from "pg"

const base = process.env.TEST_BASE_URL ?? "http://127.0.0.1:3100"
const pool = new Pool({ connectionString: process.env.DATABASE_URL })
let auditId

async function call(path, method = "GET", body) {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: body !== undefined ? { "Content-Type": "application/json" } : {},
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = response.status === 204 ? undefined : await response.json()
  return { response, data }
}

function checkError(result, status) {
  assert.equal(result.response.status, status)
  assert.deepEqual(Object.keys(result.data), ["error"])
  assert.deepEqual(Object.keys(result.data.error).sort(), ["code", "fields", "message"])
  assert.equal(typeof result.data.error.message, "string")
}

try {
  const controls = await call("/api/controls")
  assert.equal(controls.response.status, 200)
  assert(controls.data.data.length > 0)
  const control = controls.data.data[0]
  const filtered = await call(`/api/controls?category=${encodeURIComponent(control.category)}`)
  assert(filtered.data.data.every((item) => item.category === control.category))
  checkError(await call("/api/controls?category=does-not-exist"), 400)
  checkError(await call("/api/audits/not-a-uuid"), 400)
  const missing = "/api/audits/00000000-0000-4000-8000-000000000000"
  checkError(await call(missing), 404)
  const malformed = await fetch(`${base}/api/audits`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{" })
  assert.equal(malformed.status, 400)
  const invalid = await call("/api/audits", "POST", { projectName: "", description: 123 })
  checkError(invalid, 422)
  assert(invalid.data.error.fields.projectName && invalid.data.error.fields.description)

  const input = { projectName: "Integration test project", description: "Fictional test data" }
  const created = await call("/api/audits", "POST", input)
  assert.equal(created.response.status, 201)
  auditId = created.data.data.id
  const path = `/api/audits/${auditId}`
  assert.equal(created.response.headers.get("location"), path)
  assert(!("_count" in created.data.data))
  const detail = await call(path)
  assert.equal(detail.response.status, 200)
  assert.equal(detail.data.data.responses.length, controls.data.data.length)
  assert(detail.data.data.responses.every((item) => item.answer === "UNSURE"))
  const answers = controls.data.data.map((item) => ({ controlId: item.id, answer: "YES" }))
  const update = { ...input, projectName: "Updated integration project", responses: answers }
  const saved = await call(path, "PUT", update)
  assert.equal(saved.response.status, 200)
  assert.equal(saved.data.data.revision, 1)
  assert(saved.data.data.responses.every((item) => item.answer === "YES"))
  assert.equal((await call(path)).data.data.projectName, update.projectName)
  assert((await call("/api/audits")).data.data.some((item) => item.id === auditId))

  checkError(await call(path, "PUT", { ...input, responses: [{ controlId: control.id, answer: "MAYBE" }] }), 422)
  checkError(await call(path, "PUT", { ...input, responses: [answers[0], answers[0]] }), 422)
  checkError(await call(path, "PUT", { ...input, responses: [{ controlId: "missing-control", answer: "NO" }] }), 404)
  // P2003 must roll back both the metadata update and revision increment.
  assert.equal((await call(path)).data.data.revision, 1)
  checkError(await call(missing, "PUT", input), 404)
  checkError(await call(missing, "DELETE"), 404)

  const writes = await Promise.all(Array.from({ length: 20 }, () => call(path, "PUT", input)))
  assert(writes.every((item) => item.response.status === 200))
  assert.equal((await call(path)).data.data.revision, 21)
  assert.equal((await call(path, "DELETE")).response.status, 204)
  checkError(await call(path), 404)
  checkError(await call(path, "DELETE"), 404)
  const children = await pool.query('SELECT count(*)::int AS count FROM "AuditResponse" WHERE "auditId" = $1', [auditId])
  assert.equal(children.rows[0].count, 0)
  auditId = undefined
  console.log("PASS: CRUD, 400/404/422 errors, field messages, persisted answers, FK rollback, 20 atomic increments, and cascading delete.")
} finally {
  if (auditId) await call(`/api/audits/${auditId}`, "DELETE")
  await pool.end()
}
