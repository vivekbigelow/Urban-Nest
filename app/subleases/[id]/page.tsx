"use client";

import { useParams, useRouter } from "next/navigation";
import { formatDate, Sublease } from "../../types/sublease";
import { useEffect, useState } from "react";
import useAuthProvider from "@/app/providers/useAuthProvider";
import Link from "next/link";

export default function SubleaseDetailsPage() {
  const { id } = useParams();
  const [sublease, setSublease] = useState<Sublease | null>(null);
  const [loading, setLoading] = useState(true);

  const router = useRouter();
  const {
    state: { isAuthenticated, isLoading },
  } = useAuthProvider();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    async function fetchSublease() {
      try {
        const response = await fetch(`/api/User/sublease/${id}`);
        if (!response.ok) {
          throw new Error("Failed to fetch sublease.");
        }
        const result = await response.json();
        setSublease(result.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchSublease();
  }, [id]);

  const includedAmenities = [
    sublease?.listing.freeWifi && "Free Wi-Fi",
    sublease?.listing.freeParking && "Free Parking",
    sublease?.listing.petFriendly && "Pet Friendly",
    sublease?.listing.washerDryer && "Washer · Dryer",
    sublease?.listing.cookingSpace && "Cooking Space",
  ].filter(Boolean);

  if (isLoading) {
    return <div>Loading...</div>;
  }
  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <div className="bg-background flex-row w-280 items-center justify-center mx-auto ">
      <div className="mx-auto w-full max-w-280 px-4 pt-1 flex flex-col gap-2">
        <h1 className="text-4xl text-decoration-underline text-[var(--primary)]">
          <Link href={`/listings/${sublease?.listing.id}`}>
            {sublease?.listing.listingTitle}
          </Link>
        </h1>
        <p className="text-[var(--muted-text)]">
          {sublease?.listing.listingDescription}
        </p>
        <p className="text-xs text-[var(--muted-text)]">
          {sublease?.listing.street} {sublease?.listing.city},{" "}
          {sublease?.listing.state} {sublease?.listing.zipCode}
        </p>
        <span
          className={`w-fit rounded-full px-3 py-1 text-sm font-semibold text-(--dark-text) ${sublease?.subLeaseStatus.toLowerCase() === "active" ? "bg-(--accent)" : "bg-(--secondary)"}`}
        >
          {sublease?.subLeaseStatus}
        </span>
      </div>
      <img
        src={sublease?.listing.imageRefs[0]}
        alt={`${sublease?.listing.listingTitle}`}
        className="mx-auto mt-6 mb-3 h-100 w-full rounded-lg object-cover"
      />
      <section className="card-container my-3">
        <h1 className="text-3xl font-bold text-[var(--primary)]">
          ${sublease?.subLeaseAmount} USD / month
        </h1>
        <div className="flex justify-between gap-10">
          <div className="flex flex-col gap-1">
            <p className=" text-[var(--primary)]">Tenant / Buyer</p>
            <p className="text-lg">
              {sublease?.buyer.firstName + " " + sublease?.buyer.lastName}
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <p className=" text-[var(--primary)]">Seller</p>
            <p className="text-lg">
              {sublease?.seller.firstName + " " + sublease?.seller.lastName}
            </p>
          </div>

          <div className="flex flex-col gap-1">
            <p className=" text-[var(--primary)]">Move In Date</p>
            <p className="text-lg">
              {sublease?.subLeaseMoveInDate
                ? formatDate(sublease?.subLeaseMoveInDate)
                : ""}
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <p className=" text-[var(--primary)]">Move Out Date</p>
            <p className="text-lg">
              {sublease?.subLeaseMoveOutDate
                ? formatDate(sublease?.subLeaseMoveOutDate)
                : ""}
            </p>
          </div>
        </div>
      </section>
      <section className="card-container my-3">
        <h1 className="text-3xl font-bold">About the space</h1>
        <p className="text-lg">
          {sublease?.listing.unitType} | {sublease?.listing.livingSpaceType}
        </p>
        <div className="flex justify-between gap-10">
          <div>
            <p className="text-[var(--primary)]">Rooms offered</p>
            <p className="text-lg">{sublease?.listing.listingRoomCount}</p>
          </div>
          <div>
            <p className="text-[var(--primary)]">Additional Rooms</p>
            <p className="text-lg">{sublease?.listing.additionalRoomCount}</p>
          </div>
          <div>
            <p className="text-[var(--primary)]">Other Tenants</p>
            <p className="text-lg">{sublease?.listing.tenantCount}</p>
          </div>
        </div>
        <div>
          <p className="text-xl font-bold">Included</p>
          {includedAmenities.length > 0 ? (
            <p className="mt-6 text-lg">{includedAmenities.join(" · ")}</p>
          ) : (
            <p className="mt-6 text-lg">No included amenities</p>
          )}
        </div>
      </section>
    </div>
  );
}
