-- AlterTable: Make passwordHash optional and add Google OAuth fields
PRAGMA foreign_keys=OFF;

-- Create new table with updated schema
CREATE TABLE "User_new" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT,
    "role" TEXT NOT NULL DEFAULT 'CANDIDATE',
    "isActive" BOOLEAN NOT NULL DEFAULT 1,
    "avatarUrl" TEXT,
    "phone" TEXT,
    "address" TEXT,
    "bio" TEXT,
    "googleId" TEXT,
    "authProvider" TEXT DEFAULT 'local',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "companyId" TEXT,
    CONSTRAINT "User_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- Copy data from old table
INSERT INTO "User_new" (
    "id", "email", "name", "passwordHash", "role", "isActive", 
    "avatarUrl", "phone", "address", "bio", "createdAt", "updatedAt", "companyId"
)
SELECT 
    "id", "email", "name", "passwordHash", "role", "isActive",
    "avatarUrl", "phone", "address", "bio", "createdAt", "updatedAt", "companyId"
FROM "User";

-- Drop old table
DROP TABLE "User";

-- Rename new table
ALTER TABLE "User_new" RENAME TO "User";

-- Recreate indexes
CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX IF NOT EXISTS "User_googleId_key" ON "User"("googleId");

PRAGMA foreign_key_check;
PRAGMA foreign_keys=ON;
