// /**
//  * @jest-environment node
//  */

// // app/tests/proposalRequestAndResponse.test.tsx

// import { NextRequest } from "next/server";
// import { POST } from "@/app/api/proposals/route";
// import { PATCH } from "@/app/api/proposals/[id]/response/route";
// import { prisma } from "@/backend/lib/prisma";
// import { cookies } from "next/headers";
// import { sessionMap } from "@/backend/lib/auth";

// jest.mock("@/backend/lib/prisma", () => ({
//     prisma: {
//         listing: { findUnique: jest.fn() },
//         user: { findUnique: jest.fn() },
//         proposal: {
//             findMany: jest.fn(),
//             findUnique: jest.fn(),
//             create: jest.fn(),
//             update: jest.fn(),
//         },
//         sublease: { findMany: jest.fn() },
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
//     listing: { findUnique: jest.Mock };
//     user: { findUnique: jest.Mock };
//     proposal: {
//         findMany: jest.Mock;
//         findUnique: jest.Mock;
//         create: jest.Mock;
//         update: jest.Mock;
//     };
//     sublease: { findMany: jest.Mock };
// };

// const cookiesMock = cookies as jest.Mock;
// const sessions = sessionMap as Map<string, string>;

// const listingId = "260b9ac1-e0f4-476d-865a-287eb89997ed";
// const buyerId = "8b8f38ca-08ad-4b12-9c63-553c9f10a0a1";
// const sellerId = "e10b35af-f6fb-4964-b39c-70ce4b9252f1";
// const proposalId = "5cd3db14-a4a8-48f0-b8f2-6b69dcf5f120";

// const validProposalBody = {
//     listingId,
//     senderId: buyerId,
//     moveInDate: "2026-11-01",
//     moveOutDate: "2027-04-30",
//     amount: 900,
// };

// const existingProposal = {
//     id: proposalId,
//     senderId: buyerId,
//     sellerId,
//     listingId,
//     proposalStatus: "PROPOSAL_SENT",
// };

// function makeRequest(
//     url: string,
//     method: string,
//     body: Record<string, unknown>,
// ) {
//     return new NextRequest(url, {
//         method,
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(body),
//     });
// }

// function prepareValidProposalMocks() {
//     db.listing.findUnique.mockResolvedValue({ id: listingId, userId: sellerId });
//     db.user.findUnique.mockResolvedValue({ id: buyerId });
//     db.proposal.findMany.mockResolvedValue([]);
//     db.sublease.findMany.mockResolvedValue([]);
//     db.proposal.create.mockResolvedValue({ id: "generated-proposal-id" });
// }

// describe("Proposal creation and seller response endpoints", () => {
//     beforeEach(() => {
//         jest.clearAllMocks();
//         sessions.clear();
//         prepareValidProposalMocks();
//     });

//     test("[API-TC-01] creates a proposal with its listing owner as seller", async () => {
//         const response = await POST(
//             makeRequest(
//                 "http://localhost:3000/api/proposals",
//                 "POST",
//                 validProposalBody,
//             ),
//         );

//         const body = await response.json();

//         // The handler currently returns HTTP 200 and statusCode 201 in the body.
//         expect(response.status).toBe(200);
//         expect(body.statusCode).toBe(201);
//         expect(body.data.proposalId).toBe("generated-proposal-id");

//         expect(db.proposal.create).toHaveBeenCalledWith({
//             data: {
//                 senderId: buyerId,
//                 sellerId,
//                 listingId,
//                 proposalAmount: 900,
//                 moveInDate: new Date("2026-11-01"),
//                 moveOutDate: new Date("2027-04-30"),
//                 proposalStatus: "PROPOSAL_SENT",
//                 proposalAction: "PENDING_SELLER_RESPONSE",
//             },
//         });
//     });

//     test("[API-TC-02] rejects invalid or duplicate proposal requests", async () => {
//         const scenarios = [
//             {
//                 setup: () => { },
//                 body: { ...validProposalBody, amount: -1 },
//             },
//             {
//                 setup: () => db.listing.findUnique.mockResolvedValue(null),
//                 body: validProposalBody,
//             },
//             {
//                 setup: () => db.user.findUnique.mockResolvedValue(null),
//                 body: validProposalBody,
//             },
//             {
//                 setup: () =>
//                     db.listing.findUnique.mockResolvedValue({
//                         id: listingId,
//                         userId: buyerId,
//                     }),
//                 body: validProposalBody,
//             },
//             {
//                 setup: () =>
//                     db.proposal.findMany.mockResolvedValue([{ listingId }]),
//                 body: validProposalBody,
//             },
//             {
//                 setup: () =>
//                     db.sublease.findMany.mockResolvedValue([
//                         { subLeaseStatus: "ACTIVE" },
//                     ]),
//                 body: validProposalBody,
//             },
//         ];

//         for (const scenario of scenarios) {
//             jest.clearAllMocks();
//             prepareValidProposalMocks();
//             scenario.setup();

//             const response = await POST(
//                 makeRequest(
//                     "http://localhost:3000/api/proposals",
//                     "POST",
//                     scenario.body,
//                 ),
//             );

//             // These validation failures currently return HTTP 401 in this handler.
//             expect(response.status).toBe(401);
//             expect(db.proposal.create).not.toHaveBeenCalled();
//         }
//     });

//     test.each(["CONDITIONAL_APPROVAL", "REJECTED"] as const)(
//         "[API-TC-03] seller responds to a pending proposal with %s",
//         async (proposalResponse) => {
//             sessions.set("seller-session", sellerId);
//             cookiesMock.mockResolvedValue({
//                 get: jest.fn(() => ({ value: "seller-session" })),
//             });

//             db.proposal.findUnique.mockResolvedValue(existingProposal);

//             const response = await PATCH(
//                 makeRequest(
//                     `http://localhost:3000/api/proposals/${proposalId}/response`,
//                     "PATCH",
//                     { proposalId, proposalResponse },
//                 ),
//             );

//             expect(response.status).toBe(201);

//             if (proposalResponse === "CONDITIONAL_APPROVAL") {
//                 expect(db.proposal.update).toHaveBeenCalledWith({
//                     where: { id: proposalId },
//                     data: expect.objectContaining({
//                         proposalStatus: "CONDITIONAL_APPROVAL",
//                         proposalAction: "PAYMENT_NEEDED",
//                         sellerResponseDate: expect.any(Date),
//                         conditionalApprovalDate: expect.any(Date),
//                     }),
//                 });
//             } else {
//                 expect(db.proposal.update).toHaveBeenCalledWith({
//                     where: { id: proposalId },
//                     data: expect.objectContaining({
//                         proposalStatus: "REJECTED",
//                         proposalAction: null,
//                         sellerResponseDate: expect.any(Date),
//                         conditionalApprovalDate: null,
//                     }),
//                 });
//             }
//         },
//     );

//     test.each([buyerId, "a964ea10-31cb-4251-b9d9-387cb7094b26"])(
//         "[API-TC-04] rejects a response from a non-seller (%s)",
//         async (nonSellerId) => {
//             sessions.set("user-session", nonSellerId);
//             cookiesMock.mockResolvedValue({
//                 get: jest.fn(() => ({ value: "user-session" })),
//             });

//             db.proposal.findUnique.mockResolvedValue(existingProposal);

//             const response = await PATCH(
//                 makeRequest(
//                     `http://localhost:3000/api/proposals/${proposalId}/response`,
//                     "PATCH",
//                     {
//                         proposalId,
//                         proposalResponse: "CONDITIONAL_APPROVAL",
//                     },
//                 ),
//             );

//             expect(response.status).toBe(401);
//             expect(db.proposal.update).not.toHaveBeenCalled();
//         },
//     );
// });
