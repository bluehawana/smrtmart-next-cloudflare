-- Migration: Add missing columns for Better Auth v1.x compatibility
-- Run each statement separately if needed

-- Session table fixes
ALTER TABLE "session" ADD COLUMN "token" TEXT;
ALTER TABLE "session" ADD COLUMN "createdAt" INTEGER;
ALTER TABLE "session" ADD COLUMN "updatedAt" INTEGER;

-- Account table fixes
ALTER TABLE "account" ADD COLUMN "accessTokenExpiresAt" INTEGER;
ALTER TABLE "account" ADD COLUMN "refreshTokenExpiresAt" INTEGER;
