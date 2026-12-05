// /**
//  * @jest-environment node
//  */

// import { NextRequest } from "next/server";
// import { GET as getSubleases } from "@/app/api/User/subleases/route";
// import { GET as getSubleaseDetails } from "@/app/api/User/sublease/[id]/route";
// import { prisma } from "@/backend/lib/prisma";
// import { cookies } from "next/headers";
// import { sessionMap } from "@/backend/lib/auth";

// jest.mock("@/backend/lib/prisma", () => ({
//     prisma: {
//         sublease: {
//             findMany: jest.fn(),
//             findUnique: jest.fn(),
//         },
//     },
// }));

// jest.mock("@/backend/lib/helpers", () => {
//     const { NextResponse } = jest.requireActual("next/server");

//     return {
//         buildErrorReponse: jest.fn(({ statusCode, errorMessage }) =>
//             NextResponse.json(
//                 { isSuccess: false, statusCode, errorMessage },
//                 { status: statusCode },
//             ),
//         ),
//         getCurrentDate: jest.fn(() => "2026-10-01"),
//     };
// });

// jest.mock("next/headers", () => ({
//     cookies: jest.fn(),
// }));

// jest.mock("@/backend/lib/auth", () => ({
//     sessionMap: new Map(),
// }));

// const db = prisma as unknown as {
//     sublease: {
//         findMany: jest.Mock;
//         findUnique: jest.Mock;
//     };
// };

// const cookiesMock = cookies as jest.Mock;
// const sessions = sessionMap as Map<string, string>;

// const buyerId = "8b8f38ca-08ad-4b12-9c63-553c9f10a0a1";
// const sellerId = "e10b35af-f6fb-4964-b39c-70ce4b9252f1";
// const unrelatedUserId = "a964ea10-31cb-4251-b9d9-387cb7094b26";
// const subleaseId = "66036972-78de-4eb0-b71d-a9ec6fe71c7a";
// const sessionId = "test-session";

// const sublease = {
//     id: subleaseId,
//     buyerId,
//     sellerId,
//     listingId: "260b9ac1-e0f4-476d-865a-287eb89997ed",
//     subLeaseStatus: "ACTIVE",
// };

// function authenticateAs(userId: string) {
//     sessions.set(sessionId, userId);
//     cookiesMock.mockResolvedValue({
//         get: jest.fn(() => ({ value: sessionId })),
//     });
// }

// function makeDetailsRequest(id: string) {
//     return new NextRequest(`http://localhost/api/User/sublease/${id}`);
// }

// describe("Sublease list and details endpoints", () => {
//     beforeEach(() => {
//         jest.clearAllMocks();
//         sessions.clear();
//     });

//     test("[API-TC-11] returns SubLeases bought or sold by the current user", async () => {
//         authenticateAs(buyerId);

//         const sellerSublease = {
//             ...sublease,
//             id: "seller-sublease-id",
//             sellerId: buyerId,
//             buyerId: sellerId,
//         };

//         const buyerSublease = {
//             ...sublease,
//             id: "buyer-sublease-id",
//         };

//         db.sublease.findMany.mockResolvedValue([
//             sellerSublease,
//             buyerSublease,
//         ]);

//         const response = await getSubleases();
//         const body = await response.json();

//         expect(response.status).toBe(200);
//         expect(db.sublease.findMany).toHaveBeenCalledWith({
//             where: {
//                 OR: [
//                     { sellerId: buyerId },
//                     { buyerId },
//                 ],
//             },
//         });

//         expect(body.data).toEqual([
//             {
//                 ...sellerSublease,
//                 assosiation: "Seller",
//             },
//             {
//                 ...buyerSublease,
//                 assosiation: "Buyer",
//             },
//         ]);
//     });

//     test("[API-TC-11] returns an empty list when the user has no SubLeases", async () => {
//         authenticateAs(buyerId);
//         db.sublease.findMany.mockResolvedValue([]);

//         const response = await getSubleases();
//         const body = await response.json();

//         expect(response.status).toBe(200);
//         expect(body.data).toEqual([]);
//     });

//     test("[API-TC-11] rejects a Sublease list request without a session", async () => {
//         cookiesMock.mockResolvedValue({
//             get: jest.fn(() => undefined),
//         });

//         const response = await getSubleases();

//         expect(response.status).toBe(401);
//         expect(db.sublease.findMany).not.toHaveBeenCalled();
//     });

//     test.each([
//         [buyerId, "Buyer"],
//         [sellerId, "Seller"],
//     ] as const)(
//         "[API-TC-13] lets a Sublease party view details as %s",
//         async (userId, expectedAssociation) => {
//             authenticateAs(userId);
//             db.sublease.findUnique.mockResolvedValue(sublease);

//             const response = await getSubleaseDetails(
//                 makeDetailsRequest(subleaseId),
//                 { params: Promise.resolve({ id: subleaseId }) },
//             );
//             const body = await response.json();

//             expect(response.status).toBe(200);
//             expect(db.sublease.findUnique).toHaveBeenCalledWith({
//                 where: { id: subleaseId },
//             });
//             expect(body.data).toEqual({
//                 ...sublease,
//                 association: expectedAssociation,
//             });
//         },
//     );

//     test("[API-TC-14] denies Sublease details to an unrelated user", async () => {
//         authenticateAs(unrelatedUserId);
//         db.sublease.findUnique.mockResolvedValue(sublease);

//         const response = await getSubleaseDetails(
//             makeDetailsRequest(subleaseId),
//             { params: Promise.resolve({ id: subleaseId }) },
//         );

//         expect(response.status).toBe(401);
//         expect(db.sublease.findUnique).toHaveBeenCalledTimes(1);
//     });

//     test("[API-TC-15] returns not found for a missing Sublease", async () => {
//         authenticateAs(buyerId);
//         db.sublease.findUnique.mockResolvedValue(null);

//         const response = await getSubleaseDetails(
//             makeDetailsRequest(subleaseId),
//             { params: Promise.resolve({ id: subleaseId }) },
//         );

//         expect(response.status).toBe(404);
//         expect(db.sublease.findUnique).toHaveBeenCalledTimes(1);
//     });
// });
