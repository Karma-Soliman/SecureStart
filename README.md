# SecureStart

A web security learning library and self-assessment project for the course.

## Run locally

```bash
npm ci
npm run dev
```

Open http://localhost:3000. Browse `/controls` to filter the security library. On `/`, create a fictional project assessment and see it appear immediately in the saved list. Assessment creation currently stores project information; checklist answers and scoring are future work.

```bash
npm run lint
npm run build
npm start
```

Production builds use Next.js's Webpack compiler to avoid a Turbopack CSS-worker port restriction in the development environment. Tailwind uses its standard PostCSS adapter in development and production.

## Milestone 2 API

| Method | URL | Body / query | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/api/controls` | Optional `category`, matching a category exactly | 200 `{ data: SecurityControl[] }` | 400 invalid category; 500 unexpected failure |
| GET | `/api/audits` | None | 200 `{ data: Audit[] }` (empty array when none exist) | 500 storage failure |
| POST | `/api/audits` | JSON `{ "projectName": "Demo shop", "description": "Fictional student project" }` | 201 `{ data: Audit }` | 400 malformed JSON / wrong content type; 422 invalid fields; 500 storage failure |

Every application error uses the same shape:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "A safe explanation." } }
```

500 responses contain generic messages, never exception details. Responses explicitly select public fields. `projectName` is trimmed and must contain 2–100 characters. `description` is required as a string, may be empty, and is limited to 1,000 characters after trimming. Unknown fields, nulls, arrays, and wrong types are rejected with 422. Send `Content-Type: application/json` for writes.

### Working curl examples

Start the server first. The POST example creates a local record.

```bash
curl -i 'http://localhost:3000/api/controls'
curl -i 'http://localhost:3000/api/controls?category=Transport%20security'
curl -i 'http://localhost:3000/api/audits'
curl -i -X POST 'http://localhost:3000/api/audits' \
  -H 'Content-Type: application/json' \
  -d '{"projectName":"Demo shop","description":"Fictional student project"}'
```

Validation examples (400, 400, then 422):

```bash
curl -i 'http://localhost:3000/api/controls?category=unknown'
curl -i -X POST 'http://localhost:3000/api/audits' -H 'Content-Type: application/json' -d '{'
curl -i -X POST 'http://localhost:3000/api/audits' -H 'Content-Type: application/json' -d '{"projectName":"","description":""}'
```

## Structure and persistence

- `lib/controls.tsx` and `lib/audits.ts` are protected with `import "server-only"`.
- `data/audits.json` starts empty and stores assessments across local server restarts. Writes are serialized within one server process and replaced atomically.
- This JSON store is for a single local Node.js server, not multiple instances or Vercel persistence. Prisma replaces it in the next milestone.
- `ControlsLibrary` fetches the controls API from the browser; `AuditsDashboard` fetches and creates assessments. Both use a shared response helper that checks `res.ok` and show loading, error, and empty states. Failed reads have retry buttons; failed writes keep form values for resubmission.
- Creation is disabled until the initial list loads successfully. A successful POST prepends the returned assessment to React state; reloading confirms persistence.
- Server Components import data directly from `lib/`; they never fetch their own API. Dynamic control guides remain server-rendered with item-specific metadata.
- This demo has no login. Saved assessments are shared; enter invented information only.

## Manual UI checks

1. Open `/` with empty storage: loading is followed by the empty state.
2. Create an assessment: saving status appears, then the new record and success message. Reload: the record remains.
3. Open `/controls`, filter by category, and follow a control link.
4. Use browser network throttling to observe loading. Block `/api/controls` or `/api/audits`, then reload to observe an error; unblock and retry.
5. Block the POST request after the list loads, submit, and confirm the error retains your input; unblock and submit again.

## Submission

The `milestone-2` tag identifies the final submission commit.

```bash
git log -1 --format="%h %s" refs/tags/milestone-2
```
