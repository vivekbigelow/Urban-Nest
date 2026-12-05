"use client";

import { useEffect, useState } from "react";
import { Listing } from "../types/listing";
import { useRouter } from "next/navigation";
import useAuthProvider from "../providers/useAuthProvider";
import React from "react";
import ListingCard from "../components/ListingCard";

export default function Listings() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  const router = useRouter();
  const {
    state: { isAuthenticated, isLoading },
  } = useAuthProvider();

  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    async function fetchListings() {
      try {
        const response = await fetch("api/listings");

        if (!response.ok) {
          throw new Error("Failed to fetch listings.");
        }
        const data = await response.json();
        setListings(data.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchListings();
  }, []);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (loading) {
    return <p>Loading listings...</p>;
  }

  return (
    <div className="w-full">
      <div className="mb-10 flex flex-col gap-4">
        <h1 className="text-5xl tracking-tight">Current Listings</h1>
      </div>
      <div className="flex flex-wrap gap-2 w-full">
        {listings.map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
      </div>
    </div>
  );
}
