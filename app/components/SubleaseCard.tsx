import Link from "next/link";
import { formatDate, Sublease, mockSubleaseUsers } from "../types/sublease";

type Props = { sublease: Sublease };

export default function SubleaseCard({ sublease }: Props) {
  return (
    <Link href={`/subleases/${sublease.id}`}>
      <div className="card-container w-full min-w-[450px] max-w-[550px]">
        <img
          src={sublease.listing.imageRefs[0]}
          alt={sublease.listing.listingTitle}
          className="h-48 w-full object-cover rounded-lg"
        />
        <span
          className={`w-fit rounded-full px-3 py-1 text-sm font-semibold text-(--dark-text) ${sublease.status === "Active" ? "bg-(--accent)" : "bg-(--secondary)"}`}
        >
          {sublease.status}
        </span>
        <div className="flex flex-col gap-1">
          <p className="text-lg font-bold">{sublease.listing.listingTitle}</p>
          <p className="text-xs text-[var(--muted-text)]">
            {sublease.listing.street} {sublease.listing.city},{" "}
            {sublease.listing.state} {sublease.listing.zipCode}
          </p>
        </div>
        <p className="text-xl font-bold text-[var(--primary)]">
          ${sublease.monthlyAmount} USD / month
        </p>
        <div className="flex justify-between">
          <div className="flex flex-col">
            <p className="text-xs text-[var(--primary)]">Move In</p>
            <p>{formatDate(sublease.moveInDate)}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--primary)]">Move Out</p>
            <p>{formatDate(sublease.moveOutDate)}</p>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-xs text-[var(--muted-text)]">
            Tenant / Buyer:{" "}
            {
              Object.values(mockSubleaseUsers).find(
                (user) => user.id === sublease.buyerId,
              )?.name
            }
          </p>
          <p className="text-xs text-[var(--muted-text)]">
            Seller:{" "}
            {
              Object.values(mockSubleaseUsers).find(
                (user) => user.id === sublease.sellerId,
              )?.name
            }
          </p>
        </div>
        <button className="secondary-button">VIEW SUBLEASE</button>
      </div>
    </Link>
  );
}
