// /**
//  * @jest-environment node
//  */

// import { NextRequest } from "next/server";
// import { POST } from "@/app/api/proposals/[id]/mock-payment/route";
// import { prisma } from "@/backend/lib/prisma";
// import { cookies } from "next/headers";
// import { sessionMap } from "@/backend/lib/auth";
// import {
//     ProposalStatus,
//     SubleaseStatus,
// } from "@/generated/prisma/enums";

// jest.mock("@/backend/lib/prisma", () => ({
//     prisma: {
//         proposal: {
//             findUnique: jest.fn(),
//             update: jest.fn(),
//         },
//         sublease: {
//             findFirst: jest.fn(),
//         },
//         $transaction: jest.fn(),
//     },
// }));

// jest.mock("@/backend/lib/helpers", () => {
//     const { NextResponse } = jest.requireActual("next/server");

//     return {
//         getCurrentDate: jest.fn(() => "2026-10-01"),

//         buildErrorReponse: jest.fn(({ statusCode, errorMessage }) =>
//             NextResponse.json(
//                 { isSuccess: false, statusCode, errorMessage },
//                 { status: statusCode },
//             ),
//         ),

//         buildGenericSuccesResponse: jest.fn(({ statusCode, data }) =>
//             NextResponse.json(
//                 { isSuccess: true, statusCode, data },
//                 { status: statusCode },
//             ),
//         ),
//     };
// });

// jest.mock("next/headers", () => ({
//     cookies: jest.fn(),
// }));

// jest.mock("@/backend/lib/auth", () => ({
//     sessionMap: new Map(),
// }));

// const db = prisma as unknown as {
//     proposal: {
//         findUnique: jest.Mock;
//         update: jest.Mock;
//     };
//     sublease: {
//         findFirst: jest.Mock;
//     };
//     $transaction: jest.Mock;
// };

// const cookiesMock = cookies as jest.Mock;
// const sessions = sessionMap as Map<string, string>;

// const proposalId = "1bafee33-f8fc-4c05-9a3e-febbf27e4719";
// const buyerId = "8b8f38ca-08ad-4b12-9c63-553c9f10a0a1";
// const sellerId = "e10b35af-f6fb-4964-b39c-70ce4b9252f1";
// const listingId = "260b9ac1-e0f4-476d-865a-287eb89997ed";
// const sessionId = "buyer-session";
// const subleaseId = "generated-sublease-id";

// const eligibleProposal = {
//     id: proposalId,
//     senderId: buyerId,
//     sellerId,
//     listingId,
//     proposalAmount: 900,
//     moveInDate: new Date("2026-11-01"),
//     moveOutDate: new Date("2027-04-30"),
//     proposalStatus: ProposalStatus.CONDITIONAL_APPROVAL,
// };

// const transaction = {
//     sublease: {
//         create: jest.fn(),
//     },
//     proposal: {
//         updateMany: jest.fn(),
//         update: jest.fn(),
//     },
// };

// function makeRequest(body: Record<string, unknown>) {
//     return new NextRequest(
//         `http://localhost:3000/api/proposals/${proposalId}/mock-payment`,
//         {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify(body),
//         },
//     );
// }

// function authenticateAs(userId = buyerId) {
//     sessions.set(sessionId, userId);
//     cookiesMock.mockResolvedValue({
//         get: jest.fn(() => ({ value: sessionId })),
//     });
// }

// function prepareEligiblePayment() {
//     authenticateAs();
//     db.proposal.findUnique.mockResolvedValue(eligibleProposal);
//     db.sublease.findFirst.mockResolvedValue(null);
//     transaction.sublease.create.mockResolvedValue({ id: subleaseId });
//     transaction.proposal.updateMany.mockResolvedValue({ count: 0 });
//     transaction.proposal.update.mockResolvedValue(eligibleProposal);

//     db.$transaction.mockImplementation(
//         async (callback: (tx: typeof transaction) => unknown) =>
//             callback(transaction),
//     );
// }

// describe("POST /api/proposals/[id]/mock-payment", () => {
//     beforeEach(() => {
//         jest.clearAllMocks();
//         sessions.clear();
//         prepareEligiblePayment();
//     });

//     test("[API-TC-08] records a failed payment and allows retry", async () => {
//         const response = await POST(
//             makeRequest({
//                 proposalId,
//                 paymentStatus: "failure",
//             }),
//         );

//         expect(response.status).toBe(200);

//         expect(db.proposal.update).toHaveBeenCalledWith({
//             where: { id: proposalId },
//             data: {
//                 proposalStatus: ProposalStatus.PAYMENT_FAILED,
//             },
//         });

//         expect(db.$transaction).not.toHaveBeenCalled();
//         expect(transaction.sublease.create).not.toHaveBeenCalled();
//     });

//     test("[API-TC-09] successful payment creates a SubLease and rejects competing proposals", async () => {
//         const response = await POST(
//             makeRequest({
//                 proposalId,
//                 paymentStatus: "success",
//             }),
//         );

//         const body = await response.json();

//         expect(response.status).toBe(201);
//         expect(body.data.entityId).toBe(subleaseId);

//         expect(transaction.sublease.create).toHaveBeenCalledWith({
//             data: {
//                 proposalId,
//                 sellerId,
//                 listingId,
//                 buyerId,
//                 subLeaseAmount: 900,
//                 subLeaseMoveInDate: new Date("2026-11-01"),
//                 subLeaseMoveOutDate: new Date("2027-04-30"),
//             },
//         });

//         expect(transaction.proposal.updateMany).toHaveBeenCalledWith({
//             where: {
//                 listingId,
//                 id: { not: proposalId },
//             },
//             data: {
//                 proposalStatus: ProposalStatus.REJECTED,
//                 proposalAction: null,
//                 conditionalApprovalDate: null,
//             },
//         });

//         expect(transaction.proposal.update).toHaveBeenCalledWith({
//             where: { id: proposalId },
//             data: {
//                 proposalAcceptDate: expect.any(Date),
//                 proposalStatus: ProposalStatus.ACCEPTED,
//                 proposalAction: null,
//             },
//         });
//     });

//     test("[API-TC-10] rejects a payment request without a session", async () => {
//         cookiesMock.mockResolvedValue({
//             get: jest.fn(() => undefined),
//         });

//         const response = await POST(
//             makeRequest({
//                 proposalId,
//                 paymentStatus: "success",
//             }),
//         );

//         expect(response.status).toBe(401);
//         expect(db.$transaction).not.toHaveBeenCalled();
//         expect(db.proposal.update).not.toHaveBeenCalled();
//     });

//     test("[API-TC-10] rejects an invalid payment result", async () => {
//         const response = await POST(
//             makeRequest({
//                 proposalId,
//                 paymentStatus: "pending",
//             }),
//         );

//         expect(response.status).toBe(400);
//         expect(db.$transaction).not.toHaveBeenCalled();
//     });

//     test("[API-TC-10] rejects payment by someone other than the Proposal buyer", async () => {
//         authenticateAs(sellerId);

//         const response = await POST(
//             makeRequest({
//                 proposalId,
//                 paymentStatus: "success",
//             }),
//         );

//         expect(response.status).toBe(401);
//         expect(db.$transaction).not.toHaveBeenCalled();
//     });

//     test("[API-TC-10] rejects payment when the Proposal is not eligible for payment", async () => {
//         db.proposal.findUnique.mockResolvedValue({
//             ...eligibleProposal,
//             proposalStatus: ProposalStatus.ACCEPTED,
//         });

//         const response = await POST(
//             makeRequest({
//                 proposalId,
//                 paymentStatus: "success",
//             }),
//         );

//         expect(response.status).toBe(401);
//         expect(db.$transaction).not.toHaveBeenCalled();
//     });

//     test("[API-TC-10] rejects purchase when the Listing has an active SubLease", async () => {
//         db.sublease.findFirst.mockResolvedValue({
//             id: "existing-sublease-id",
//             subLeaseStatus: SubleaseStatus.ACTIVE,
//         });

//         const response = await POST(
//             makeRequest({
//                 proposalId,
//                 paymentStatus: "success",
//             }),
//         );

//         expect(response.status).toBe(401);
//         expect(db.$transaction).not.toHaveBeenCalled();
//     });

//     test("[API-TC-10] rejects a repeated successful payment after the Proposal is accepted", async () => {
//         db.proposal.findUnique.mockResolvedValue({
//             ...eligibleProposal,
//             proposalStatus: ProposalStatus.ACCEPTED,
//         });

//         const response = await POST(
//             makeRequest({
//                 proposalId,
//                 paymentStatus: "success",
//             }),
//         );

//         expect(response.status).toBe(401);
//         expect(db.$transaction).not.toHaveBeenCalled();
//     });

//     test("[API-TC-10] returns an error when the purchase transaction fails", async () => {
//         db.$transaction.mockRejectedValue(new Error("Transaction failed"));

//         const response = await POST(
//             makeRequest({
//                 proposalId,
//                 paymentStatus: "success",
//             }),
//         );

//         expect(response.status).toBe(500);
//     });
// });
