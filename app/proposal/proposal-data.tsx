import { Listing } from "../types/listing";

export type ProposalListing = {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  monthlyRent: number;
  imageUrl: string;
};

export type Proposal = {
  id: string;
  senderId: string;
  sellerId: string;
  listingId: string;
  proposalAmount: number;
  moveInDate: string;
  moveOutDate: string;
  proposalStatus:
    | "PROPOSAL_SENT"
    | "CONDITIONAL_APPROVAL"
    | "REJECTED"
    | "PAYMENT_FAILED"
    | "ACCEPTED";
  proposalAction: "PENDING_SELLER_RESPONSE" | "PAYMENT_NEEDED" | null;
  createDatetime: string;
  conditionalApprovalDate?: string | null;
  sellerResponseDate?: string | null;
  proposalAcceptDate?: string | null;
  listing: Listing;
  seller: { firstName: string; lastName: string };
  sender: { firstName: string; lastName: string };
};

export function formatString(value: string | undefined): string | undefined {
  if (value) {
    return value
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  }
}

// export const mockProposalListings: Record<string, ProposalListing> = {
//   privateRoom: {
//     id: "lst_private_room",
//     ownerId: "usr_jamie",
//     title: "Private Room Near Campus",
//     description: "Private bedroom available in a shared apartment near campus.",
//     monthlyRent: 950,
//     imageUrl: "/mock/private-room.jpg",
//   },
//   sunnyStudio: {
//     id: "lst_sunny_studio",
//     ownerId: "usr_casey",
//     title: "Sunny Studio in Herron-Morton",
//     description: "Bright studio available in Herron-Morton.",
//     monthlyRent: 1100,
//     imageUrl: "/mock/sunny-studio.jpg",
//   },
//   quietRoom: {
//     id: "lst_quiet_room",
//     ownerId: "usr_sam",
//     title: "Quiet Room on Park Avenue",
//     description: "A quiet room in a shared home.",
//     monthlyRent: 800,
//     imageUrl: "/mock/quiet-room.jpg",
//   },
//   alexListing: {
//     id: "lst_alex_listing",
//     ownerId: "usr_alex",
//     title: "Maple Street Apartment",
//     description: "A private space in a shared apartment.",
//     monthlyRent: 1000,
//     imageUrl: "/mock/maple-street.jpg",
//   },
// };

// export const mockProposals: Proposal[] = [
//   {
//     id: "prop_sent_01",
//     senderId: "usr_alex",
//     sellerId: "usr_jamie",
//     listingId: "lst_private_room",
//     proposalAmount: 900,
//     moveInDate: "2026-11-01",
//     moveOutDate: "2027-04-30",
//     proposalStatus: "Proposal Sent",
//     action: "Pending Seller Response",
//     sentAt: "2026-10-25T14:00:00Z",
//   },
//   {
//     id: "prop_sent_02",
//     senderId: "usr_alex",
//     sellerId: "usr_casey",
//     listingId: "lst_sunny_studio",
//     proposalAmount: 1100,
//     moveInDate: "2026-12-01",
//     moveOutDate: "2027-05-31",
//     proposalStatus: "Conditional Approval",
//     action: "Pending Buyer Payment",
//     sentAt: "2026-10-24T16:00:00Z",
//     conditionalApprovalDate: "2026-10-26T10:00:00Z",
//   },
//   {
//     id: "prop_sent_03",
//     senderId: "usr_alex",
//     sellerId: "usr_sam",
//     listingId: "lst_quiet_room",
//     proposalAmount: 775,
//     moveInDate: "2026-11-15",
//     moveOutDate: "2027-02-14",
//     proposalStatus: "Rejected",
//     action: null,
//     sentAt: "2026-10-20T12:00:00Z",
//     sellerResponseDate: "2026-10-22T12:00:00Z",
//   },
//   {
//     id: "prop_received_01",
//     senderId: "usr_quinn",
//     sellerId: "usr_alex",
//     listingId: "lst_alex_listing",
//     proposalAmount: 900,
//     moveInDate: "2026-12-01",
//     moveOutDate: "2027-03-31",
//     proposalStatus: "PROPOSAL_SENT",
//     proposalAction: "Pending Seller Response",
//     sentAt: "2026-10-27T09:00:00Z",
//   },
// ];
