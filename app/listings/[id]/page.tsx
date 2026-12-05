"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Listing, ListingStatus } from "@/app/types/listing";
import useAuthProvider from "@/app/providers/useAuthProvider";
import ProposalModal, {
  type ProposalInput,
} from "@/app/components/ProposalModal";
import PaymentModal, {
  type PaymentOutcome,
} from "@/app/components/PaymentModal";
import React from "react";
import {
  //getListingState,
  ListingState,
  getStateUI,
  CHIP_CSS,
  //type Scenario,
} from "./listingState";

import { type Proposal } from "@/app/proposal/proposal-data";

const showIsIncluded = <p className="text-(--dark-section)">Yes · Included</p>;

const showIsNotIncluded = <p className="text-[#66717E]">No · Not Included</p>;

// TEMP mock data from SCRUM-31. Replace with Samuel's proposal/sublease
// endpoints (SCRUM-30) when ready. Field names differ from the planned API
// (e.g. buyerId → senderId, proposedMonthlyAmount → proposalAmount).
// const mockListing = {
//   id: "lst_private_room",
//   ownerId: "usr_jamie",
//   title: "Private Room Near Campus",
//   description: "Private bedroom available in a shared apartment near campus.",
//   monthlyRent: 950,
//   advertisedSubleaseDuration: "6 months",
//   address: "123 College Ave, Indianapolis, IN 46202",
//   imageUrl: "/mock/private-room.jpg",
//   amenities: ["Free Wi-Fi", "Washer", "Dryer", "Cooking Space"],
// };

// const mockProposal = {
//   id: "prop_private_room",
//   listingId: "lst_private_room",
//   buyerId: "usr_alex",
//   sellerId: "usr_jamie",
//   proposedMonthlyAmount: 900,
//   moveInDate: "2026-11-01",
//   moveOutDate: "2027-04-30",
//   status: "Proposal Sent",
//   action: "Pending Seller Response",
// };

// const mockSublease = {
//   id: "UN-SL-1042",
//   proposalId: "prop_private_room",
//   listingId: "lst_private_room",
//   buyerId: "usr_alex",
//   sellerId: "usr_jamie",
//   status: "Active",
//   monthlyAmount: 900,
//   moveInDate: "2026-11-01",
//   moveOutDate: "2027-04-30",
// };

// const mockListingScenarios = {
//   owner: { viewerId: "usr_jamie", state: "Owner", listing: mockListing },
//   available: { viewerId: "usr_alex", state: "Available", listing: mockListing },
//   proposalSent: {
//     viewerId: "usr_alex",
//     state: "Proposal Sent",
//     listing: mockListing,
//     proposal: mockProposal,
//   },
//   paymentNeeded: {
//     viewerId: "usr_alex",
//     state: "Payment Needed",
//     listing: mockListing,
//     proposal: {
//       ...mockProposal,
//       status: "Conditional Approval",
//       action: "Pending Buyer Payment",
//     },
//   },
//   paymentFailed: {
//     viewerId: "usr_alex",
//     state: "Payment Failed",
//     listing: mockListing,
//     proposal: {
//       ...mockProposal,
//       status: "Payment Failed",
//       action: "Pending Buyer Payment",
//     },
//   },
//   purchased: {
//     viewerId: "usr_alex",
//     state: "Purchased",
//     listing: mockListing,
//     sublease: mockSublease,
//   },
//   unavailable: {
//     viewerId: "usr_quinn",
//     state: "Unavailable",
//     listing: mockListing,
//     sublease: mockSublease,
//   },
//   availableAfterMoveOut: {
//     viewerId: "usr_quinn",
//     state: "Available",
//     listing: mockListing,
//     sublease: { ...mockSublease, status: "Ended" },
//   },
// };

// type ScenarioKey = keyof typeof mockListingScenarios;

export default function ListingDetails() {
  const { id } = useParams();
  const [showProposal, setShowProposal] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  // const [scenarioKey, setScenarioKey] = useState<ScenarioKey>("available");
  const [listing, setListing] = useState<Listing | null>(null);

  const router = useRouter();
  const {
    state: { user, isAuthenticated, isLoading },
  } = useAuthProvider();

  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  // const [scenario, setScenario] = useState<Scenario>(
  //   mockListingScenarios.available,
  // );
  const isPurchased = listing?.listingStatus === ListingStatus.PURCHASED;
  const isUnavailable = listing?.listingStatus === ListingStatus.UNAVAILABLE;
  const isAvailable = listing?.listingStatus === ListingStatus.AVAILABLE;

  const listingState: ListingState | undefined = !listing
    ? undefined
    : isPurchased
      ? "Purchased"
      : isUnavailable
        ? "Unavailable"
        : isAvailable
          ? listing.userId === user?.id
            ? "Owner"
            : listing.proposal?.proposalStatus === "PROPOSAL_SENT"
              ? "Proposal Sent"
              : listing.proposal?.proposalStatus === "CONDITIONAL_APPROVAL"
                ? "Payment Needed"
                : listing.proposal?.proposalStatus === "PAYMENT_FAILED"
                  ? "Payment Failed"
                  : "Available"
          : undefined;

  const ui = listingState ? getStateUI(listingState) : undefined;

  // Fake proposal API: save it → page shows Proposal Sent
  async function handleProposalSubmit(p: ProposalInput) {
    try {
      const amount = Number(p.amount);

      if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error("Please enter a valid proposal amount.");
      }
      const response = await fetch("/api/proposals", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          listingId: listing?.id,
          amount: amount,
          moveInDate: p.moveInDate,
          moveOutDate: p.moveOutDate,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        console.log(result);
        throw new Error(result.error || "Failed to submit proposal.");
      }
      // Update the listing with the newly created proposal
      setListing((prev) =>
        prev
          ? {
              ...prev,
              proposal: result.data,
            }
          : prev,
      );

      setShowProposal(false);
    } catch (error) {
      console.error("Error submitting proposal:", error);
    }

    setShowProposal(false);
  }

  // Fake payment API: failure → Payment Failed; success → one Active SubLease
  async function handlePaymentResult(outcome: PaymentOutcome) {
    const proposalId = listing?.proposal?.id;

    if (!proposalId) {
      console.error("No proposal found for this listing.");
      return;
    }

    try {
      const response = await fetch(
        `/api/proposals/${proposalId}/mock-payment`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            paymentStatus: outcome,
          }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.errorMessage || result.error || "Failed to process payment.",
        );
      }

      // Refresh the listing data from the database.
      const listingResponse = await fetch(`/api/listings/${id}`, {
        credentials: "include",
        cache: "no-store",
      });

      if (!listingResponse.ok) {
        throw new Error("Payment processed, but failed to refresh listing.");
      }

      const listingResult = await listingResponse.json();

      setListing(listingResult.data);
      setShowPayment(false);
    } catch (error) {
      console.error("Payment error:", error);
    }
  }

  useEffect(() => {
    async function fetchListing() {
      try {
        const response = await fetch(`/api/listings/${id}`);

        if (!response.ok) {
          throw new Error("Failed to fetch listing.");
        }

        const { data } = await response.json();
        setListing(data);
      } catch (error) {
        console.error("Error fetching listing:", error);
      }
    }

    if (id) {
      fetchListing();
    }
  }, [id]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!listing) {
    return <p>Loading...</p>;
  }
  return (
    <>
      <div className="bg-background flex-row w-280 items-center justify-center mx-auto ">
        {/* {process.env.NODE_ENV === "development" && (
          <select
            value={scenarioKey}
            onChange={(e) => {
              const key = e.target.value as keyof typeof mockListingScenarios;
              setScenarioKey(key);
              setScenario(mockListingScenarios[key]);
            }}
            className="mx-4 mt-2 rounded-lg border border-(--card-border) bg-white px-2 py-1 text-sm"
          >
            {Object.keys(mockListingScenarios).map((key) => (
              <option key={key} value={key}>
                {key}
              </option>
            ))}
          </select>
        )} */}

        <div className="mx-auto w-full max-w-280 px-4 pt-1">
          {ui?.banner && (
            <div className="mb-4 flex items-center justify-between rounded-2xl bg-white px-5 py-3">
              <div>
                <p className="text-sm font-semibold text-(--dark-text)">
                  {ui.banner.title}
                </p>
                <p className="text-xs text-[#66716E]">{ui.banner.text}</p>
              </div>
              <button
                onClick={() => setShowPayment(true)}
                className="rounded-full bg-(--primary) px-5 py-2 text-sm font-semibold text-(--accent)"
              >
                {ui.banner.button}
              </button>
            </div>
          )}

          <div className="flex items-center justify-between">
            <h1 className="text-4xl">{listing.listingTitle}</h1>
            <span
              className={`rounded-full px-3 py-1 text-sm font-semibold text-(--dark-text) ${ui?.badge === "Unavailable" ? "" : "bg-(--accent)"}`}
            >
              {ui?.badge}
            </span>
          </div>
          <p className="text-[#66716E]"> {listing.listingDescription}</p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {ui && (
              <button
                disabled={ui.proposalButton === "off"}
                onClick={() => setShowProposal(true)}
                className="rounded-full bg-(--primary) px-5 py-2 font-semibold text-(--accent) disabled:bg-(--card-border) disabled:text-[#66716E]"
              >
                Make a proposal
              </button>
            )}
            {ui?.chips.map((c) => (
              <span
                key={c.text}
                className={`rounded-full px-3 py-1 text-sm font-semibold text-(--dark-text) ${CHIP_CSS[c.tone]}`}
              >
                {c.text}
              </span>
            ))}
            {ui?.note && (
              <span className="text-sm text-[#66716E]">{ui.note}</span>
            )}
          </div>
        </div>

        <img
          src={listing.imageRefs[0]}
          alt={`${listing.listingTitle}`}
          className="mx-auto mt-6 mb-3 h-90 w-full max-w-190 rounded-2xl object-cover"
        ></img>

        <div className="mb-10  flex items-center justify-between">
          <button className="inline-flex items-center gap-2 justify-center rounded-full bg-white px-4 py-2 font-semibold text-(--dark-section) w-26.75">
            <span>←</span>
            Previous
          </button>

          <button className="inline-flex items-center gap-2 justify-center rounded-full bg-white px-4 py-2 font-semibold text-(--dark-section) w-26.75">
            Next
            <span>→</span>
          </button>
        </div>

        <section className="card-container my-3">
          <div>
            <h2 className="text-4xl font-bold text-(--dark-section)">
              Listing Details
            </h2>
            <p className="mt-1 text-[#66716E]">
              The essentials about this listing
            </p>
          </div>

          <div className="mt-6 space-y-6">
            <div className="space-y-1">
              <p className="text-(--dark-section)">Listing Title</p>
              <p className="text-[17px]">{listing.listingTitle}</p>
            </div>

            <div className="space-y-1">
              <p className="text-(--dark-section)">Listing Description</p>
              <p className="text-[17px]">{listing.listingDescription}</p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-1">
                <p className="text-(--dark-section)">Monthly Rent</p>
                <p className="text-[17px]">
                  ${listing.monthlyRentPrice} USD / Month
                </p>
                <p className="pt-1 text-[#66716E]">
                  Rent for the space being listed, per month.
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-(--dark-section)">Sublease Duration</p>
                <p className="text-[17px]">
                  {listing.subleaseDurationMonths} Months
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="card-container my-3">
          <h2 className="text-4xl font-bold text-(--dark-section)">
            Space Details
          </h2>
          <p className="mt-1 text-[#66716E]">
            The space and who it’s shared with.
          </p>

          <div className="mt-6 space-y-6">
            <div className="space-y-1">
              <p className="text-(--dark-section)">Unit Type</p>
              <p className="text-[17px]">{listing.unitType}</p>
            </div>

            <div className="space-y-1">
              <p className="text-(--dark-section)">Living Space Type</p>
              <p className="text-[17px]">{listing.livingSpaceType}</p>
            </div>

            <div className="space-y-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-1">
                  <p className="text-(--dark-section)">Rooms Being listed</p>
                  <p className="text-[#66716E]">
                    Rooms offered in this listing.
                  </p>
                </div>
                <div className="space-y-1 text-right font-semibold text-[17px]">
                  <p>{listing.listingRoomCount}</p>
                </div>

                <div className="space-y-1">
                  <p className="text-(--dark-section)">Additional Rooms</p>
                  <p className="text-[#66716E]">
                    Other rooms in the unit, beyond the room being offered.
                  </p>
                </div>
                <div className="space-y-1 text-right font-semibold text-[17px]">
                  <p>{listing.additionalRoomCount}</p>
                </div>

                <div>
                  <p className="text-(--dark-section)">Current Other Tenants</p>
                  <p className="text-[#66716E]">
                    Other people currently living in the entire unit, not
                    including the lister.
                  </p>
                </div>
                <div className="space-y-1 text-right font-semibold text-[17px]">
                  <p>{listing.tenantCount}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="card-container my-3">
          <h2 className="text-4xl font-bold text-(--dark-section)">
            Property Address
          </h2>
          <p className="mt-1 text-[#66716E]">Where the space is located.</p>

          <div className="mt-6 space-y-6">
            <div className="space-y-1">
              <p className="text-(--dark-section)">Street Address</p>
              <p className="text-[17px]">{listing.street}</p>
            </div>

            <div className="grid gap-6 sm:grid-cols-3">
              <div className="space-y-1">
                <p className="text-(--dark-section)">City</p>
                <p className="text-[17px]">{listing.city}</p>
              </div>
              <div className="space-y-1">
                <p className="text-(--dark-section)">State</p>
                <p className="text-[17px]">{listing.state}</p>
              </div>
              <div className="space-y-1">
                <p className="text-(--dark-section)">ZIP Code</p>
                <p className="text-[17px]">{listing.zipCode}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="card-container my-3">
          <h2 className="text-4xl font-bold text-(--dark-section)">
            Amenities
          </h2>
          <p className="mt-1 text-[#66716E]">
            What’s included — and what isn’t.
          </p>

          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            <div className="space-y-1">
              <p className="text-(--dark-section)">Free Wi-Fi</p>
              {listing.freeWifi ? showIsIncluded : showIsNotIncluded}
            </div>
            <div className="space-y-1">
              <p className="text-(--dark-section)">Free Parking</p>
              {listing.freeParking ? showIsIncluded : showIsNotIncluded}
            </div>
            <div className="space-y-1">
              <p className="text-(--dark-section)">Pet Friendly</p>
              {listing.petFriendly ? showIsIncluded : showIsNotIncluded}
            </div>
            <div className="space-y-1">
              <p className="text-(--dark-section)">Washer/Dryer</p>
              {listing.washerDryer ? showIsIncluded : showIsNotIncluded}
            </div>
            <div className="space-y-1">
              <p className="text-(--dark-section)">Cooking Space</p>
              {listing.cookingSpace ? showIsIncluded : showIsNotIncluded}
            </div>
          </div>
        </section>
      </div>
      {showProposal && (
        <ProposalModal
          listingTitle={listing.listingTitle}
          onClose={() => setShowProposal(false)}
          onSubmit={handleProposalSubmit}
        />
      )}
      {showPayment && (
        <PaymentModal
          listingTitle={listing.listingTitle}
          amount={Number(listing.proposal?.proposalAmount ?? 0)}
          onClose={() => setShowPayment(false)}
          onSubmit={handlePaymentResult}
        />
      )}
    </>
  );
}
