-- CreateEnum
CREATE TYPE "Answer" AS ENUM ('YES', 'NO', 'UNSURE');

-- CreateTable
CREATE TABLE "Audit" (
    "id" TEXT NOT NULL,
    "projectName" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "revision" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Audit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SecurityControl" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "recommendation" TEXT NOT NULL,

    CONSTRAINT "SecurityControl_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditResponse" (
    "id" TEXT NOT NULL,
    "auditId" TEXT NOT NULL,
    "controlId" TEXT NOT NULL,
    "answer" "Answer" NOT NULL DEFAULT 'UNSURE',

    CONSTRAINT "AuditResponse_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SecurityControl_slug_key" ON "SecurityControl"("slug");

-- CreateIndex
CREATE INDEX "AuditResponse_controlId_idx" ON "AuditResponse"("controlId");

-- CreateIndex
CREATE UNIQUE INDEX "AuditResponse_auditId_controlId_key" ON "AuditResponse"("auditId", "controlId");

-- AddForeignKey
ALTER TABLE "AuditResponse" ADD CONSTRAINT "AuditResponse_auditId_fkey" FOREIGN KEY ("auditId") REFERENCES "Audit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditResponse" ADD CONSTRAINT "AuditResponse_controlId_fkey" FOREIGN KEY ("controlId") REFERENCES "SecurityControl"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
