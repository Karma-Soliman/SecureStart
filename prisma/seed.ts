import "dotenv/config"
import { readFile } from "node:fs/promises"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "../generated/prisma/client"

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
})

type SeedControl = {
  id: string
  slug: string
  title: string
  category: string
  description: string
  recommendation: string
}

async function main() {
  const controls: SeedControl[] = JSON.parse(
    await readFile("data/seed/controls.json", "utf8"),
  )
  // Upserts make repeated seeding safe without deleting users' assessments.
  await prisma.$transaction(async (tx) => {
    for (const control of controls) {
      await tx.securityControl.upsert({
        where: { slug: control.slug },
        create: control,
        update: {
          title: control.title,
          category: control.category,
          description: control.description,
          recommendation: control.recommendation,
        },
      })
    }
    const storedControls = await tx.securityControl.findMany()
    await tx.audit.upsert({
      where: { id: "11111111-1111-4111-8111-111111111111" },
      update: {},
      create: {
        id: "11111111-1111-4111-8111-111111111111",
        projectName: "Demo Bookshop",
        description: "A fictional student bookshop used to demonstrate the security checklist.",
        responses: {
          create: storedControls.map((control, index) => ({
            controlId: control.id,
            answer: index === 0 ? "YES" : index === 1 ? "NO" : "UNSURE",
          })),
        },
      },
    })
  })
  console.log(`Seeded ${controls.length} security controls and a demo assessment (existing assessments preserved).`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
