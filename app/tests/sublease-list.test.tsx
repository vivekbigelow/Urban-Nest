// import { fireEvent, render, screen, waitFor } from "@testing-library/react";
// import { useRouter } from "next/navigation";
// import SubleasesPage from "../subleases/page";
// import AuthProvider from "../providers/useAuthProvider";
// import {
//   mockSubleaseUsers,
//   mockSubleases,
//   formatDate,
// } from "../types/sublease";

// jest.mock("next/navigation", () => ({
//   useRouter: jest.fn(),
// }));

// jest.mock("../providers/useAuthProvider", () => ({
//   __esModule: true,
//   default: jest.fn(),
// }));

// describe("SubleasesPage", () => {
//   const mockPush = jest.fn();

//   beforeEach(() => {
//     jest.clearAllMocks();

//     (useRouter as jest.Mock).mockReturnValue({
//       push: mockPush,
//     });

//     (AuthProvider as jest.Mock).mockReturnValue({
//       state: {
//         user: mockSubleaseUsers.alex,
//         isAuthenticated: true,
//       },
//     });
//   });

//   it.each([
//     ["buyer", "active"],
//     ["buyer", "inactive"],
//     ["seller", "active"],
//     ["seller", "inactive"],
//   ])(
//     "displays the correct subleases for %s with %s status",
//     async (role, status) => {
//       render(<SubleasesPage />);

//       /*
//        * Select the role.
//        */
//       fireEvent.click(
//         screen.getByRole("radio", {
//           name: new RegExp(`^${role}$`, "i"),
//         }),
//       );

//       /*
//        * Select the status.
//        */
//       fireEvent.click(
//         screen.getByRole("radio", {
//           name: new RegExp(`^${status}$`, "i"),
//         }),
//       );

//       /*
//        * Wait for the page to finish loading.
//        */
//       await waitFor(() => {
//         expect(
//           screen.queryByText("Loading your subleases..."),
//         ).not.toBeInTheDocument();
//       });

//       /*
//        * Determine which subleases should be displayed
//        * for this particular scenario.
//        */
//       const expectedSubleases = mockSubleases.filter((sublease) => {
//         const matchesRole =
//           role === "buyer"
//             ? sublease.buyerId === mockSubleaseUsers.alex.id
//             : sublease.sellerId === mockSubleaseUsers.alex.id;

//         const matchesStatus = sublease.status.toLowerCase() === status;

//         return matchesRole && matchesStatus;
//       });

//       /*
//        * If there are no matching subleases,
//        * verify the appropriate empty-state message.
//        */
//       if (expectedSubleases.length === 0) {
//         expect(
//           screen.getByText(
//             `You are not the ${role} of any ${status.toLowerCase()} subleases.`,
//           ),
//         ).toBeInTheDocument();

//         return;
//       }

//       /*
//        * If there are matching subleases,
//        * verify that each one is rendered correctly.
//        */
//       for (const sublease of expectedSubleases) {
//         /*
//          * Listing title
//          */
//         expect(
//           screen.getByText(sublease.listing.listingTitle),
//         ).toBeInTheDocument();

//         /*
//          * Listing address
//          */
//         const address = `${sublease.listing.street} ${sublease.listing.city}, ${sublease.listing.state} ${sublease.listing.zipCode}`;

//         expect(screen.getByText(address)).toBeInTheDocument();

//         /*
//          * Listing photo
//          */
//         const image = screen.getByAltText(sublease.listing.listingTitle);

//         expect(image).toBeInTheDocument();

//         expect(image).toHaveAttribute("src", sublease.listing.imageRefs[0]);

//         /*
//          * Monthly rent
//          */
//         expect(
//           screen.getByText(`$${sublease.monthlyAmount} USD / month`),
//         ).toBeInTheDocument();

//         /*
//          * Move-in date
//          */
//         expect(
//           screen.getByText(formatDate(sublease.moveInDate)),
//         ).toBeInTheDocument();

//         /*
//          * Move-out date
//          */
//         expect(
//           screen.getByText(formatDate(sublease.moveOutDate)),
//         ).toBeInTheDocument();

//         /*
//          * Buyer name
//          */
//         const buyer = Object.values(mockSubleaseUsers).find(
//           (user) => user.id === sublease.buyerId,
//         );

//         expect(buyer).toBeDefined();

//         expect(
//           screen.getByText(`Tenant / Buyer: ${buyer?.name}`),
//         ).toBeInTheDocument();

//         /*
//          * Seller name
//          */
//         const seller = Object.values(mockSubleaseUsers).find(
//           (user) => user.id === sublease.sellerId,
//         );

//         expect(seller).toBeDefined();

//         expect(screen.getByText(`Seller: ${seller?.name}`)).toBeInTheDocument();
//       }
//     },
//   );
//   it("SL-TC-02: opens SubLease Details when an active SubLease card is selected", async () => {
//     render(<SubleasesPage />);

//     // Select Buyer + Active
//     fireEvent.click(
//       screen.getByRole("radio", {
//         name: /^buyer$/i,
//       }),
//     );

//     fireEvent.click(
//       screen.getByRole("radio", {
//         name: /^active$/i,
//       }),
//     );

//     // Wait for the page to finish loading
//     await waitFor(() => {
//       expect(
//         screen.queryByText("Loading your subleases..."),
//       ).not.toBeInTheDocument();
//     });

//     // Find an active sublease belonging to the current user
//     const activeSublease = mockSubleases.find(
//       (sublease) =>
//         sublease.status === "Active" &&
//         sublease.buyerId === mockSubleaseUsers.alex.id,
//     );

//     expect(activeSublease).toBeDefined();

//     // Find the card's Link
//     const card = screen.getByRole("link", {
//       name: new RegExp(activeSublease!.listing.listingTitle, "i"),
//     });

//     // Verify selecting the card navigates to the matching SubLease Details page
//     expect(card).toHaveAttribute("href", `/subleases/${activeSublease!.id}`);
//   });
//   it("SL-TC-02: opens SubLease Details when an active SubLease card is selected", async () => {
//     render(<SubleasesPage />);

//     // Select Buyer + Active
//     fireEvent.click(
//       screen.getByRole("radio", {
//         name: /^buyer$/i,
//       }),
//     );

//     fireEvent.click(
//       screen.getByRole("radio", {
//         name: /^active$/i,
//       }),
//     );

//     // Wait for the page to finish loading
//     await waitFor(() => {
//       expect(
//         screen.queryByText("Loading your subleases..."),
//       ).not.toBeInTheDocument();
//     });

//     // Find an active sublease belonging to the current user
//     const activeSublease = mockSubleases.find(
//       (sublease) =>
//         sublease.status === "Active" &&
//         sublease.buyerId === mockSubleaseUsers.alex.id,
//     );

//     expect(activeSublease).toBeDefined();

//     // Find the View Sublease action
//     const viewSubleaseButton = screen.getByRole("button", {
//       name: /view sublease/i,
//     });

//     expect(viewSubleaseButton).toBeInTheDocument();

//     // The button is inside the Link for the matching sublease
//     const link = viewSubleaseButton.closest("a");

//     expect(link).toHaveAttribute("href", `/subleases/${activeSublease!.id}`);
//   });
// });
