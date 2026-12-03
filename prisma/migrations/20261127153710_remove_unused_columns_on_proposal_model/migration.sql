/*
  Warnings:

  - You are about to drop the column `durationLength` on the `proposal` table. All the data in the column will be lost.
  - You are about to drop the column `durationType` on the `proposal` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "proposal" DROP COLUMN "durationLength",
DROP COLUMN "durationType";
