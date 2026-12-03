/*
 Warnings:
 
 - You are about to drop the column `subLeaseDurationLength` on the `sublease` table. All the data in the column will be lost.
 - You are about to drop the column `subLeaseDurationType` on the `sublease` table. All the data in the column will be lost.
 
 */
-- AlterTable
ALTER TABLE "sublease" DROP COLUMN "subLeaseDurationLength",
  DROP COLUMN "subLeaseDurationType";