/*
 Warnings:
 
 - You are about to drop the column `leaseDescription` on the `listing` table. All the data in the column will be lost.
 - You are about to drop the column `leaseTitle` on the `listing` table. All the data in the column will be lost.
 - You are about to drop the column `subleaseDurationMonths` on the `listing` table. All the data in the column will be lost.
 - You are about to drop the column `subleaseRoomCount` on the `listing` table. All the data in the column will be lost.
 - Added the required column `listingDescription` to the `listing` table without a default value. This is not possible if the table is not empty.
 - Added the required column `listingRoomCount` to the `listing` table without a default value. This is not possible if the table is not empty.
 - Added the required column `listingTitle` to the `listing` table without a default value. This is not possible if the table is not empty.
 
 */
-- AlterTable
ALTER TABLE "listing"
  RENAME COLUMN "leaseDescription" to "listingDescription";
ALTER TABLE "listing"
  RENAME COLUMN "leaseTitle" to "listingTitle";
ALTER TABLE "listing"
  RENAME COLUMN "subleaseDurationMonths" to "listingDurationMonths";
ALTER TABLE "listing"
  RENAME COLUMN "subleaseRoomCount" to "listingRoomCount";