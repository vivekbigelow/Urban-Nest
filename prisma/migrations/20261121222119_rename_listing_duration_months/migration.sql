/*
 Warnings:
 
 - You are about to drop the column `listingDurationMonths` on the `listing` table. All the data in the column will be lost.
 
 */
-- AlterTable
ALTER TABLE "listing"
  RENAME COLUMN "listingDurationMonths" to "subleaseDurationMonths" INTEGER;