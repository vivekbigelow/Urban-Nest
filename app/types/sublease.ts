import { Listing } from "./listing";

export type Sublease = {
  id: string;
  proposalId: string;
  buyerId: string;
  sellerId: string;
  subLeaseStatus: string;
  subLeaseAmount: number;
  subLeaseMoveInDate: string;
  subLeaseMoveOutDate: string;
  approvalDate: string;
  association: string;
  listing: Listing;
  buyer: { firstName: string; lastName: string };
  seller: { firstName: string; lastName: string };
};

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

// export const mockSubleaseUsers = {
//   alex: { id: "usr_alex", name: "Alex Morgan" },
//   jamie: { id: "usr_jamie", name: "Jamie Lee" },
//   casey: { id: "usr_casey", name: "Casey Rivera" },
// };

// export const mockSubleases: Sublease[] = [
//   {
//     id: "UN-SL-1042",
//     proposalId: "prop_completed_01",

//     association: "Buyer",
//     buyer: { firstName: "Alex", lastName: "Morgan" },
//     seller: { firstName: "Alex", lastName: "Morgan" },
//     buyerId: "usr_alex",
//     sellerId: "usr_jamie",
//     subLeaseStatus: "Active",
//     subLeaseAmount: 900,
//     subLeaseMoveInDate: "2026-11-01",
//     subLeaseMoveOutDate: "2027-04-30",
//     approvalDate: "2026-10-28T14:00:00Z",
//     listing: {
//       id: "lst_private_room",
//       userId: "usr_jamie",
//       created_at: "2026-10-15T12:00:00Z",
//       monthlyRentPrice: 900,
//       listingTitle: "Private Room Near Campus",
//       listingDescription:
//         "Private bedroom available in a shared apartment near campus.",
//       subleaseDurationMonths: 6,
//       isIndefinite: false,
//       unitType: "Apartment",
//       livingSpaceType: "PrivateSpace",
//       additionalRoomCount: 2,
//       listingRoomCount: 1,
//       tenantCount: 2,
//       bathRoomCount: 1,
//       street: "123 College Ave",
//       city: "Indianapolis",
//       state: "IN",
//       zipCode: "46202",
//       freeWifi: true,
//       freeParking: false,
//       petFriendly: false,
//       washerDryer: true,
//       cookingSpace: true,
//       imageRefs: [
//         "https://txhvpsnfzefwmqoulnwo.supabase.co/storage/v1/object/public/listing-images/815669f9-c9e3-49cd-972e-494ef3d73baa/796c3bcd-5a4e-4bee-afd7-fd15896cc6a4.jpeg",
//       ],
//     },
//   },
//   {
//     id: "UN-SL-1048",
//     proposalId: "prop_completed_02",
//     listing: {
//       id: "lst_garden_apartment",
//       userId: "usr_casey",
//       created_at: "2026-10-16T14:30:00Z",
//       monthlyRentPrice: 1100,
//       listingTitle: "Garden Apartment in Broad Ripple",
//       listingDescription: "Apartment in Broad Ripple with garden access.",
//       subleaseDurationMonths: 6,
//       isIndefinite: false,
//       unitType: "Apartment",
//       livingSpaceType: "PrivateSpace",
//       additionalRoomCount: 1,
//       listingRoomCount: 1,
//       tenantCount: 0,
//       bathRoomCount: 1,
//       street: "6102 Guilford Ave",
//       city: "Indianapolis",
//       state: "IN",
//       zipCode: "46220",
//       freeWifi: false,
//       freeParking: false,
//       petFriendly: false,
//       washerDryer: true,
//       cookingSpace: false,
//       imageRefs: [
//         "https://txhvpsnfzefwmqoulnwo.supabase.co/storage/v1/object/public/listing-images/815669f9-c9e3-49cd-972e-494ef3d73baa/796c3bcd-5a4e-4bee-afd7-fd15896cc6a4.jpeg",
//       ],
//     },
//     buyerId: "usr_alex",
//     sellerId: "usr_casey",
//     buyer: { firstName: "Alex", lastName: "Morgan" },
//     seller: { firstName: "Alex", lastName: "Morgan" },
//     subLeaseStatus: "Inactive",
//     subLeaseAmount: 1100,
//     subLeaseMoveInDate: "2025-12-01",
//     subLeaseMoveOutDate: "2026-05-31",
//     approvalDate: "2026-10-28T15:00:00Z",
//     association: "Buyer",
//   },
// ];
