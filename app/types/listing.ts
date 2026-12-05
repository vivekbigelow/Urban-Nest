import { Proposal } from "../proposal/proposal-data";

export type Listing = {
  id: string;
  userId: string;
  created_at: string;
  monthlyRentPrice: number;
  listingTitle: string;
  listingDescription: string;
  subleaseDurationMonths: number | null;
  isIndefinite: boolean;
  unitType: string;
  livingSpaceType: string;
  additionalRoomCount: number;
  listingRoomCount: number;
  tenantCount: number;
  bathRoomCount: number;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  freeWifi: boolean;
  freeParking: boolean;
  petFriendly: boolean;
  washerDryer: boolean;
  cookingSpace: boolean;
  imageRefs: string[];
  listingStatus: ListingStatus;
  proposal: Proposal | null;
};

export type ListingFormData = {
  listingTitle: string;
  listingDescription: string;
  unitType: string;
  livingSpaceType: string;
  subleaseDurationMonths: string;
  isIndefinite: boolean;
  monthlyRentPrice: string;
  listingRoomCount: string;
  additionalRoomCount: string;
  tenantCount: string;
  bathRoomCount: string;
  address: { street: string; city: string; state: string; zipCode: string };
  amenities: {
    freeWifi: boolean;
    freeParking: boolean;
    petFriendly: boolean;
    washerDryer: boolean;
    cookingSpace: boolean;
  };
};

export enum ListingStatus {
  AVAILABLE = "Available",
  UNAVAILABLE = "Unavailable",
  PURCHASED = "Purchased",
}

export enum ListingAssociation {
  ListingCreator = "Listing Creator",
  ListingBuyer = "Listing Buyer",
}
