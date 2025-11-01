-- AlterTable
ALTER TABLE "ContactMessage" ADD COLUMN "response" TEXT;
ALTER TABLE "ContactMessage" ADD COLUMN "respondedAt" DATETIME;
ALTER TABLE "ContactMessage" ADD COLUMN "respondedBy" TEXT;

-- CreateIndex
CREATE INDEX "ContactMessage_email_idx" ON "ContactMessage"("email");