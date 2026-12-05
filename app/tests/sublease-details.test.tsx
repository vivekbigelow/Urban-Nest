// import { render, screen, waitFor } from "@testing-library/react";
// import { useParams, useRouter } from "next/navigation";
// import SubleaseDetailsPage from "../subleases/[id]/page";
// import {
//   formatDate,
//   mockSubleaseUsers,
//   mockSubleases,
// } from "../types/sublease";

// jest.mock("next/navigation", () => ({
//   useParams: jest.fn(),
//   useRouter: jest.fn(),
// }));

// jest.mock("@/app/providers/useAuthProvider", () => ({
//   __esModule: true,
//   default: jest.fn(() => ({
//     state: {
//       isAuthenticated: true,
//     },
//   })),
// }));

// const mockUseParams = useParams as jest.Mock;
// const mockUseRouter = useRouter as jest.Mock;

// describe("SubleaseDetailsPage", () => {
//   beforeEach(() => {
//     jest.clearAllMocks();

//     mockUseRouter.mockReturnValue({
//       push: jest.fn(),
//     });
//   });

//   it("SL-TC-04: displays the SubLease and related listing information", async () => {
//     const activeSublease = mockSubleases.find(
//       (sublease) => sublease.status === "Active",
//     );

//     expect(activeSublease).toBeDefined();

//     mockUseParams.mockReturnValue({
//       id: activeSublease!.id,
//     });

//     render(<SubleaseDetailsPage />);

//     await waitFor(() => {
//       expect(screen.queryByText("Loading...")).not.toBeInTheDocument();
//     });

//     const listing = activeSublease!.listing;

//     /*
//      * SubLease information
//      */

//     // Status
//     expect(screen.getByText(activeSublease!.status)).toBeInTheDocument();

//     // Agreed monthly rent
//     expect(
//       screen.getByText(`$${activeSublease!.monthlyAmount} USD / month`),
//     ).toBeInTheDocument();

//     // Move-in date
//     expect(
//       screen.getByText(formatDate(activeSublease!.moveInDate)),
//     ).toBeInTheDocument();

//     // Move-out date
//     expect(
//       screen.getByText(formatDate(activeSublease!.moveOutDate)),
//     ).toBeInTheDocument();

//     /*
//      * Buyer
//      */

//     const buyer = Object.values(mockSubleaseUsers).find(
//       (user) => user.id === activeSublease!.buyerId,
//     );

//     expect(buyer).toBeDefined();

//     expect(screen.getByText(buyer!.name)).toBeInTheDocument();

//     /*
//      * Seller
//      */

//     const seller = Object.values(mockSubleaseUsers).find(
//       (user) => user.id === activeSublease!.sellerId,
//     );

//     expect(seller).toBeDefined();

//     expect(screen.getByText(seller!.name)).toBeInTheDocument();

//     /*
//      * Related listing information
//      */

//     // Listing title
//     expect(
//       screen.getByRole("heading", {
//         name: listing.listingTitle,
//       }),
//     ).toBeInTheDocument();

//     // Listing description
//     expect(screen.getByText(listing.listingDescription)).toBeInTheDocument();

//     // Listing address
//     const address = `${listing.street} ${listing.city}, ${listing.state} ${listing.zipCode}`;

//     expect(screen.getByText(address)).toBeInTheDocument();

//     /*
//      * Space details
//      */

//     // Unit type + living space type
//     expect(
//       screen.getByText(`${listing.unitType} | ${listing.livingSpaceType}`),
//     ).toBeInTheDocument();

//     // Rooms offered
//     const roomsOffered = screen.getByText("Rooms offered").parentElement;

//     expect(roomsOffered).toHaveTextContent(String(listing.listingRoomCount));

//     // Additional rooms
//     const additionalRooms = screen.getByText("Additional Rooms").parentElement;

//     expect(additionalRooms).toHaveTextContent(
//       String(listing.additionalRoomCount),
//     );

//     // Other tenants
//     const otherTenants = screen.getByText("Other Tenants").parentElement;

//     expect(otherTenants).toHaveTextContent(String(listing.tenantCount));

//     /*
//      * Amenities
//      */

//     const expectedAmenities = [
//       listing.freeWifi && "Free Wi-Fi",
//       listing.freeParking && "Free Parking",
//       listing.petFriendly && "Pet Friendly",
//       listing.washerDryer && "Washer · Dryer",
//       listing.cookingSpace && "Cooking Space",
//     ].filter(Boolean);

//     expect(screen.getByText(expectedAmenities.join(" · "))).toBeInTheDocument();
//   });
//   it("SL-TC-05: opens Listing Details when the listing title is selected", async () => {
//     const activeSublease = mockSubleases.find(
//       (sublease) => sublease.status === "Active",
//     );

//     expect(activeSublease).toBeDefined();

//     mockUseParams.mockReturnValue({
//       id: activeSublease!.id,
//     });

//     render(<SubleaseDetailsPage />);

//     // Wait for the SubLease Details page to load
//     await waitFor(() => {
//       expect(screen.queryByText("Loading...")).not.toBeInTheDocument();
//     });

//     const listing = activeSublease!.listing;

//     // Find the listing title link
//     const listingTitle = screen.getByRole("link", {
//       name: listing.listingTitle,
//     });

//     expect(listingTitle).toBeInTheDocument();

//     // Verify it links to the related Listing Details page
//     expect(listingTitle).toHaveAttribute("href", `/listings/${listing.id}`);
//   });
// });
