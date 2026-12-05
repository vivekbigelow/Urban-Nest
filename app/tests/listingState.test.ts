// import { getListingState, getStateUI, type Scenario } from "@/app/listings/[id]/listingState";

// const listing = { ownerId: "usr_jamie" };
// const proposal = { buyerId: "usr_alex", status: "Proposal Sent", proposedMonthlyAmount: 900, moveInDate: "2026-11-01", moveOutDate: "2027-04-30" };
// const sublease = { buyerId: "usr_alex", status: "Active", moveInDate: "2026-11-01", moveOutDate: "2027-04-30" };

// describe("getListingState", () => {
//   // Freeze "today" so results don't depend on the real date
//   beforeEach(() => {
//     jest.useFakeTimers();
//     jest.setSystemTime(new Date(2026, 10, 17, 12)); // Nov 17, 2026
//   });
//   afterEach(() => jest.useRealTimers());

//   // One test per state (LD-01, 02, 04, 05, 07, 08, 09, 10)
//   test.each<[string, Scenario, string]>([
//     ["owner sees Owner", { viewerId: "usr_jamie", listing }, "Owner"],
//     ["non-owner with nothing sees Available", { viewerId: "usr_alex", listing }, "Available"],
//     ["buyer with a sent proposal sees Proposal Sent", { viewerId: "usr_alex", listing, proposal }, "Proposal Sent"],
//     ["approved proposal shows Payment Needed", { viewerId: "usr_alex", listing, proposal: { ...proposal, status: "Conditional Approval" } }, "Payment Needed"],
//     ["failed payment shows Payment Failed", { viewerId: "usr_alex", listing, proposal: { ...proposal, status: "Payment Failed" } }, "Payment Failed"],
//     ["rejected proposal makes it Available again", { viewerId: "usr_alex", listing, proposal: { ...proposal, status: "Rejected" } }, "Available"],
//     ["buyer with active SubLease sees Purchased", { viewerId: "usr_alex", listing, sublease }, "Purchased"],
//     ["other viewer of a booked listing sees Unavailable", { viewerId: "usr_quinn", listing, sublease }, "Unavailable"],
//     ["ended SubLease makes it Available again", { viewerId: "usr_quinn", listing, sublease: { ...sublease, status: "Ended" } }, "Available"],
//   ])("%s", (_name, scenario, expected) => {
//     expect(getListingState(scenario)).toBe(expected);
//   });

//   // Date rule: booked through move-out day (inclusive), free the day after
//   test("still Unavailable ON the move-out day", () => {
//     jest.setSystemTime(new Date(2027, 3, 30, 12)); // Apr 30, 2027
//     expect(getListingState({ viewerId: "usr_quinn", listing, sublease })).toBe("Unavailable");
//   });

//   test("Available the day AFTER move-out", () => {
//     jest.setSystemTime(new Date(2027, 4, 1, 12)); // May 1, 2027
//     expect(getListingState({ viewerId: "usr_quinn", listing, sublease })).toBe("Available");
//   });

//   test("a future move-in still blocks the listing right away", () => {
//     const future = { ...sublease, moveInDate: "2027-01-01", moveOutDate: "2027-06-30" };
//     expect(getListingState({ viewerId: "usr_quinn", listing, sublease: future })).toBe("Unavailable");
//   });
// });

// describe("getStateUI", () => {
//   test("Make a proposal button: on / off / hidden per state", () => {
//     const s: Scenario = { viewerId: "usr_alex", listing, sublease };
//     expect(getStateUI("Available", s).proposalButton).toBe("on");
//     expect(getStateUI("Proposal Sent", s).proposalButton).toBe("off");
//     expect(getStateUI("Purchased", s).proposalButton).toBe("off");
//     expect(getStateUI("Owner", s).proposalButton).toBe("hidden");
//     expect(getStateUI("Unavailable", s).proposalButton).toBe("hidden");
//     expect(getStateUI("Payment Needed", s).banner?.button).toBe("Purchase");
//     expect(getStateUI("Payment Failed", s).banner?.button).toBe("Retry Payment");
//     expect(getStateUI("Unavailable", s).note).toBe("Unavailable through Apr 30, 2027, inclusive");
//   });
// });
