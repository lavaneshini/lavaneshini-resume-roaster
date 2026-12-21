CREATE TABLE "ResumeReport" (
  "id" TEXT NOT NULL,
  "ownerId" TEXT NOT NULL,
  "score" INTEGER NOT NULL,
  "report" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ResumeReport_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ResumeReport_ownerId_createdAt_idx" ON "ResumeReport"("ownerId", "createdAt");
