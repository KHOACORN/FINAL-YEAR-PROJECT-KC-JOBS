-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Message" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "content" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Message_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Message" ("content", "createdAt", "id", "updatedAt", "userId") SELECT "content", "createdAt", "id", "updatedAt", "userId" FROM "Message";
DROP TABLE "Message";
ALTER TABLE "new_Message" RENAME TO "Message";
CREATE INDEX "Message_createdAt_idx" ON "Message"("createdAt");
CREATE INDEX "Message_userId_idx" ON "Message"("userId");
CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT,
    "role" TEXT NOT NULL DEFAULT 'CANDIDATE',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "verificationCode" TEXT,
    "verificationCodeExpires" DATETIME,
    "avatarUrl" TEXT,
    "phone" TEXT,
    "address" TEXT,
    "bio" TEXT,
    "googleId" TEXT,
    "authProvider" TEXT DEFAULT 'local',
    "title" TEXT,
    "website" TEXT,
    "linkedin" TEXT,
    "github" TEXT,
    "education" TEXT,
    "experience" TEXT,
    "expectedSalary" TEXT,
    "availableDate" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_User" ("address", "authProvider", "availableDate", "avatarUrl", "bio", "createdAt", "education", "email", "expectedSalary", "experience", "github", "googleId", "id", "isActive", "linkedin", "name", "passwordHash", "phone", "role", "title", "updatedAt", "website") SELECT "address", "authProvider", "availableDate", "avatarUrl", "bio", "createdAt", "education", "email", "expectedSalary", "experience", "github", "googleId", "id", "isActive", "linkedin", "name", "passwordHash", "phone", "role", "title", "updatedAt", "website" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "User_googleId_key" ON "User"("googleId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
