import Link from "next/link";
import { Listing } from "../types/listing";

type Props = { listing: Listing };
export default function ListingCard({ listing }: Props) {
  return (
    <Link href={`/listings/${listing.id}`}>
      <div className="card-container w-[350px]">
        <img
          src={listing.imageRefs[0]}
          alt={listing.listingTitle}
          className="h-48 w-full object-cover rounded-lg"
        />
        <div className="flex flex-col gap-1">
          <p className="text-xl font-bold">{listing.listingTitle}</p>
          <p className="text-xs text-[var(--muted-text)]">
            {listing.street} {listing.city}, {listing.state} {listing.zipCode}
          </p>
        </div>
        <p className="text-xl font-bold text-[var(--primary)]">
          ${listing.monthlyRentPrice} USD / month
        </p>
        <p>Unit Type: {listing.unitType}</p>
      </div>
    </Link>
  );
}
