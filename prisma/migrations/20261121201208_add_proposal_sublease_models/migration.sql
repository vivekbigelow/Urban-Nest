-- CreateEnum
CREATE TYPE "ProposalAction" AS ENUM ('PENDING_SELLER_RESPONSE', 'PAYMENT_NEEDED');

-- CreateEnum
CREATE TYPE "ProposalStatus" AS ENUM ('PROPOSAL_SENT', 'CONDITIONAL_APPROVAL', 'REJECTED', 'PAYMENT_FAILED', 'ACCEPTED');

-- CreateEnum
CREATE TYPE "DurationType" AS ENUM ('DAYS', 'WEEKS', 'MONTHS');

-- CreateEnum
CREATE TYPE "SubleaseStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- CreateTable
CREATE TABLE "proposal" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "senderId" UUID NOT NULL,
    "sellerId" UUID NOT NULL,
    "createDatetime" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "listingId" UUID NOT NULL,
    "proposalAmount" DECIMAL(10,2) NOT NULL,
    "moveInDate" TIMESTAMP(3) NOT NULL,
    "durationType" "DurationType" NOT NULL,
    "durationLength" INTEGER NOT NULL,
    "moveOutDate" TIMESTAMP(3) NOT NULL,
    "proposalStatus" "ProposalStatus" NOT NULL DEFAULT 'PROPOSAL_SENT',
    "proposalAction" "ProposalAction",
    "sellerResponseDate" TIMESTAMP(3),
    "conditionalApprovalDate" TIMESTAMP(3),
    "proposalAcceptDate" TIMESTAMP(3),

    CONSTRAINT "proposal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sublease" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "proposalId" UUID NOT NULL,
    "listingId" UUID NOT NULL,
    "buyerId" UUID NOT NULL,
    "sellerId" UUID NOT NULL,
    "subLeaseAmount" DECIMAL(10,2) NOT NULL,
    "subLeaseMoveInDate" TIMESTAMP(3) NOT NULL,
    "subLeaseMoveOutDate" TIMESTAMP(3) NOT NULL,
    "subLeaseDurationType" "DurationType" NOT NULL,
    "subLeaseDurationLength" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "subLeaseStatus" "SubleaseStatus" NOT NULL DEFAULT 'ACTIVE',

    CONSTRAINT "sublease_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "sublease_proposalId_key" ON "sublease"("proposalId");

-- AddForeignKey
ALTER TABLE "proposal" ADD CONSTRAINT "proposal_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "proposal" ADD CONSTRAINT "proposal_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "proposal" ADD CONSTRAINT "proposal_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "listing"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sublease" ADD CONSTRAINT "sublease_proposalId_fkey" FOREIGN KEY ("proposalId") REFERENCES "proposal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sublease" ADD CONSTRAINT "sublease_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "listing"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sublease" ADD CONSTRAINT "sublease_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sublease" ADD CONSTRAINT "sublease_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
