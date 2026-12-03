/**
 * @jest-environment node
 */

import { GET as getUserListings } from "@/app/api/User/listings/route";
import { GET as getReceivedProposals } from "@/app/api/User/proposals/received/route";
import { GET as getSentProposals } from "@/app/api/User/proposals/sent/route";
import { prisma } from "@/backend/lib/prisma";
import { cookies } from "next/headers";
import { sessionMap } from "@/backend/lib/auth";
import { ListingAssociation } from "@/app/types/listing";
import { ProposalAction, ProposalStatus } from "@/generated/prisma/enums";

jest.mock("@/backend/lib/prisma", () => ({
    prisma: {
        user: { findUnique: jest.fn() },
        listing: { findMany: jest.fn() },
        sublease: { findMany: jest.fn() },
        proposal: {
            findMany: jest.fn(),
            update: jest.fn(),
        },
        $transaction: jest.fn(),
    },
}));

jest.mock("@/backend/lib/helpers", () => {
    const { NextResponse } = jest.requireActual("next/server");

    return {
        buildErrorReponse: jest.fn(({ statusCode, errorMessage }) =>
            NextResponse.json(
                { isSuccess: false, statusCode, errorMessage },
                { status: statusCode },
            ),
        ),
    };
});

jest.mock("next/headers", () => ({
    cookies: jest.fn(),
}));

jest.mock("@/backend/lib/auth", () => ({
    sessionMap: new Map(),
}));

const db = prisma as unknown as {
    user: { findUnique: jest.Mock };
    listing: { findMany: jest.Mock };
    sublease: { findMany: jest.Mock };
    proposal: {
        findMany: jest.Mock;
        update: jest.Mock;
    };
    $transaction: jest.Mock;
};

const cookiesMock = cookies as jest.Mock;
const sessions = sessionMap as Map<string, string>;

const userId = "66036972-78de-4eb0-b71d-a9ec6fe71c7";
const sessionId = "test-session";

const transaction = {
    proposal: {
        findMany: jest.fn(),
        update: jest.fn(),
    },
};

function authenticateAs(id = userId) {
    sessions.set(sessionId, id);
    cookiesMock.mockResolvedValue({
        get: jest.fn(() => ({ value: sessionId })),
    });
}

function prepareTransactionMock() {
    db.$transaction.mockImplementation(
        async (callback: (tx: typeof transaction) => unknown) =>
            callback(transaction),
    );
}

describe("User listings and proposal query endpoints", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        sessions.clear();
        prepareTransactionMock();
    });

    test("[API-TC-05] returns the authenticated user's created listings", async () => {
        authenticateAs();
        db.user.findUnique.mockResolvedValue({ id: userId });

        const ownedListing = {
            id: "listing-1",
            userId,
            listingTitle: "Private Room Near Campus",
        };

        db.listing.findMany.mockResolvedValue([ownedListing]);
        db.sublease.findMany.mockResolvedValue([]);

        const response = await getUserListings();
        const body = await response.json();

        expect(response.status).toBe(200);
        expect(db.listing.findMany).toHaveBeenCalledWith({
            where: { userId },
        });
        expect(db.sublease.findMany).toHaveBeenCalledWith({
            where: { buyerId: userId },
            include: { listing: true },
        });

        expect(body.data).toEqual({
            0: {
                ...ownedListing,
                association: ListingAssociation.ListingCreator,
            },
        });
    });

    test("[API-TC-05] returns SubLeases bought by the authenticated user", async () => {
        authenticateAs();
        db.user.findUnique.mockResolvedValue({ id: userId });
        db.listing.findMany.mockResolvedValue([]);

        const boughtSublease = {
            id: "sublease-1",
            buyerId: userId,
            listing: {
                id: "listing-1",
                listingTitle: "Garden Apartment",
            },
        };

        db.sublease.findMany.mockResolvedValue([boughtSublease]);

        const response = await getUserListings();
        const body = await response.json();

        expect(response.status).toBe(200);
        expect(body.data).toEqual({
            0: {
                ...boughtSublease,
                association: ListingAssociation.ListingBuyer,
            },
        });
    });

    test("[API-TC-05] rejects a user listings request without a session", async () => {
        cookiesMock.mockResolvedValue({
            get: jest.fn(() => undefined),
        });

        const response = await getUserListings();

        expect(response.status).toBe(401);
        expect(db.user.findUnique).not.toHaveBeenCalled();
        expect(db.listing.findMany).not.toHaveBeenCalled();
        expect(db.sublease.findMany).not.toHaveBeenCalled();
    });

    test("[API-TC-06] returns received proposals with computed actions", async () => {
        authenticateAs();

        const proposals = [
            { id: "received-1", proposalStatus: ProposalStatus.PROPOSAL_SENT },
            {
                id: "received-2",
                proposalStatus: ProposalStatus.CONDITIONAL_APPROVAL,
            },
            { id: "received-3", proposalStatus: ProposalStatus.REJECTED },
        ];

        transaction.proposal.findMany.mockResolvedValue(proposals);
        transaction.proposal.update.mockResolvedValue({});

        const response = await getReceivedProposals();
        const body = await response.json();

        expect(response.status).toBe(200);
        expect(transaction.proposal.findMany).toHaveBeenCalledWith({
            where: { sellerId: userId },
        });

        expect(transaction.proposal.update).toHaveBeenNthCalledWith(1, {
            where: { id: "received-1" },
            data: { proposalAction: ProposalAction.PENDING_SELLER_RESPONSE },
        });
        expect(transaction.proposal.update).toHaveBeenNthCalledWith(2, {
            where: { id: "received-2" },
            data: { proposalAction: ProposalAction.PAYMENT_NEEDED },
        });
        expect(transaction.proposal.update).toHaveBeenNthCalledWith(3, {
            where: { id: "received-3" },
            data: { proposalAction: null },
        });

        expect(body.data.updatedProposals).toEqual([
            {
                ...proposals[0],
                proposalAction: ProposalAction.PENDING_SELLER_RESPONSE,
            },
            {
                ...proposals[1],
                proposalAction: ProposalAction.PAYMENT_NEEDED,
            },
            {
                ...proposals[2],
                proposalAction: null,
            },
        ]);
    });

    test("[API-TC-07] returns sent proposals with computed actions", async () => {
        authenticateAs();

        const proposals = [
            { id: "sent-1", proposalStatus: ProposalStatus.PROPOSAL_SENT },
            { id: "sent-2", proposalStatus: ProposalStatus.PAYMENT_FAILED },
            { id: "sent-3", proposalStatus: ProposalStatus.ACCEPTED },
        ];

        transaction.proposal.findMany.mockResolvedValue(proposals);
        transaction.proposal.update.mockResolvedValue({});

        const response = await getSentProposals();
        const body = await response.json();

        expect(response.status).toBe(200);
        expect(transaction.proposal.findMany).toHaveBeenCalledWith({
            where: { senderId: userId },
        });

        expect(transaction.proposal.update).toHaveBeenNthCalledWith(1, {
            where: { id: "sent-1" },
            data: { proposalAction: ProposalAction.PENDING_SELLER_RESPONSE },
        });
        expect(transaction.proposal.update).toHaveBeenNthCalledWith(2, {
            where: { id: "sent-2" },
            data: { proposalAction: ProposalAction.PAYMENT_NEEDED },
        });
        expect(transaction.proposal.update).toHaveBeenNthCalledWith(3, {
            where: { id: "sent-3" },
            data: { proposalAction: null },
        });

        expect(body.data.updatedProposals).toEqual([
            {
                ...proposals[0],
                proposalAction: ProposalAction.PENDING_SELLER_RESPONSE,
            },
            {
                ...proposals[1],
                proposalAction: ProposalAction.PAYMENT_NEEDED,
            },
            {
                ...proposals[2],
                proposalAction: null,
            },
        ]);
    });

    test("[API-TC-06] returns an empty list when the user has no received proposals", async () => {
        authenticateAs();
        transaction.proposal.findMany.mockResolvedValue([]);

        const response = await getReceivedProposals();
        const body = await response.json();

        expect(response.status).toBe(200);
        expect(body.data).toEqual([]);
        expect(transaction.proposal.update).not.toHaveBeenCalled();
    });

    test("[API-TC-07] returns an empty list when the user has no sent proposals", async () => {
        authenticateAs();
        transaction.proposal.findMany.mockResolvedValue([]);

        const response = await getSentProposals();
        const body = await response.json();

        expect(response.status).toBe(200);
        expect(body.data).toEqual([]);
        expect(transaction.proposal.update).not.toHaveBeenCalled();
    });
});