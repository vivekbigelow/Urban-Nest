export type ListingState =
  | undefined
  | "Owner"
  | "Available"
  | "Proposal Sent"
  | "Payment Needed"
  | "Payment Failed"
  | "Purchased"
  | "Unavailable";

// export type Scenario = {
//     viewerId: string;
//     listing: { ownerId: string };
//     proposal?: { buyerId: string; status: string; proposedMonthlyAmount: number; moveInDate: string; moveOutDate: string };
//     sublease?: { buyerId: string; status: string; moveInDate: string; moveOutDate: string };
// };

// Check order: owner → booked → proposal → available
// export function getListingState(s: Scenario): ListingState {
//   const today = new Date().toLocaleDateString("en-CA"); // "YYYY-MM-DD"

//   // 1. Is the viewer the owner?
//   if (s.viewerId === s.listing.ownerId) return "Owner";

//   // 2. Is it booked? (active SubLease, today on or before move-out)
//   const sub = s.sublease;
//   if (sub && sub.status === "Active" && today <= sub.moveOutDate) {
//     return sub.buyerId === s.viewerId ? "Purchased" : "Unavailable";
//   }

//   // 3. Does the viewer have a proposal?
//   const p = s.proposal;
//   if (p && p.buyerId === s.viewerId) {
//     if (p.status === "Proposal Sent") return "Proposal Sent";
//     if (p.status === "Conditional Approval") return "Payment Needed";
//     if (p.status === "Payment Failed") return "Payment Failed";
//   }

//   // 4. None of the above
//   return "Available";
// }

type Chip = { text: string; tone: "lime" | "orange" | "plain" };
export type StateUI = {
  badge: "Available" | "Purchased" | "Unavailable";
  proposalButton: "on" | "off" | "hidden";
  chips: Chip[];
  note?: string;
  banner?: { title: string; text: string; button: string };
};

export const CHIP_CSS = {
  lime: "bg-(--accent)",
  orange: "bg-(--secondary)",
  plain: "",
};

const fmt = (d?: string) =>
  d
    ? new Date(d + "T00:00:00").toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

export function getStateUI(
  state: ListingState,
  dates?: { moveInDate?: string; moveOutDate?: string },
): StateUI | undefined {
  const moveIn = fmt(dates?.moveInDate);
  const moveOut = fmt(dates?.moveOutDate);

  switch (state) {
    case "Owner":
      return {
        badge: "Available",
        proposalButton: "hidden",
        chips: [],
        note: "Your listing",
      };
    case "Available":
      return { badge: "Available", proposalButton: "on", chips: [] };
    case "Proposal Sent":
      return {
        badge: "Available",
        proposalButton: "off",
        chips: [{ text: "Proposal Sent", tone: "plain" }],
        note: "Pending seller response",
      };
    case "Payment Needed":
      return {
        badge: "Available",
        proposalButton: "hidden",
        chips: [
          { text: "Conditional Approval", tone: "lime" },
          { text: "Payment Needed", tone: "orange" },
        ],
        banner: {
          title: "Action Required · Payment Needed",
          text: "The seller conditionally approved your offer. The listing remains Available until payment succeeds.",
          button: "Purchase",
        },
      };
    case "Payment Failed":
      return {
        badge: "Available",
        proposalButton: "hidden",
        chips: [{ text: "Payment Failed", tone: "orange" }],
        banner: {
          title: "Payment Failed · Retry Payment",
          text: "Your payment was not successful. No active sublease has been created.",
          button: "Retry Payment",
        },
      };
    case "Purchased":
      return {
        badge: "Purchased",
        proposalButton: "off",
        chips: [{ text: "Active", tone: "lime" }],
        note: `Your active sublease · ${moveIn} – ${moveOut}`,
      };
    case "Unavailable":
      return {
        badge: "Unavailable",
        proposalButton: "hidden",
        chips: [],
        note: `Unavailable through ${moveOut}, inclusive`,
      };
  }
}
