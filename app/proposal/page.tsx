"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import useAuthProvider from "../providers/useAuthProvider";
import { type Proposal } from "./proposal-data";
import { useRouter } from "next/navigation";
import { Listing } from "../types/listing";

const formatDate = (value: string) =>
  new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

function formatString(value: string): string {
  return value
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

export default function ProposalPage() {
  const router = useRouter();

  const {
    state: { user, isAuthenticated, isLoading },
  } = useAuthProvider();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  const [proposals, setProposals] = useState<{
    sentProposals: Proposal[];
    receivedProposals: Proposal[];
  }>({
    sentProposals: [],
    receivedProposals: [],
  });
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<"sent" | "received">(
    proposals.sentProposals.length === 0 &&
      proposals.receivedProposals.length > 0
      ? "received"
      : "sent",
  );

  useEffect(() => {
    async function fetchProposals() {
      try {
        const response = await fetch("/api/User/proposals");
        if (!response.ok) {
          throw new Error("Failed to fetch proposals.");
        }
        const { data } = await response.json();
        setProposals(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchProposals();
  }, [user]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (loading) {
    return <p>Loading your proposals...</p>;
  }

  return (
    <main className="proposals-header">
      <h1>Your proposals</h1>
      <p>
        Keep track of the spaces you&apos;ve proposed for and the offers you
        receive.
      </p>

      <div className="proposal-tabs">
        <button
          type="button"
          className={`proposal-tab ${activeTab === "sent" ? "is-active" : ""}`}
          onClick={() => setActiveTab("sent")}
        >
          Sent · {proposals.sentProposals.length}
        </button>

        <button
          type="button"
          className={`proposal-tab ${
            activeTab === "received" ? "is-active" : ""
          }`}
          onClick={() => setActiveTab("received")}
        >
          Received · {proposals.receivedProposals.length}
        </button>
      </div>

      <div className="proposal-list">
        {(activeTab === "sent"
          ? proposals.sentProposals
          : proposals.receivedProposals
        ).length === 0 ? (
          <p>
            {activeTab === "sent"
              ? "You have no sent proposals yet."
              : "You have no received proposals yet."}
          </p>
        ) : (
          (activeTab === "sent"
            ? proposals.sentProposals
            : proposals.receivedProposals
          ).map((proposal) => (
            <ProposalCard
              key={proposal.id}
              proposal={proposal}
              listing={proposal.listing}
              role={activeTab === "sent" ? "Buyer" : "Seller"}
            />
          ))
        )}
      </div>
    </main>
  );
}

type ProposalCardProps = {
  proposal: Proposal;
  listing: Listing;
  role: "Buyer" | "Seller";
};

function ProposalCard({ proposal, listing, role }: ProposalCardProps) {
  return (
    <article className="proposal-card">
      <img
        className="proposal-card-image"
        src={listing.imageRefs[0]}
        alt={listing.listingTitle}
      />

      <div className="proposal-card-content">
        <div className="proposal-card-top">
          <span className="proposal-status">
            <span aria-hidden="true">◷</span>{" "}
            {formatString(proposal.proposalStatus)}
          </span>
          <span className="proposal-role">Your role: {role}</span>
        </div>

        <h2 className="proposal-card-title">{listing.listingTitle}</h2>

        <p className="proposal-rent">
          ${proposal.proposalAmount.toLocaleString()}{" "}
          <span>USD / month · proposed</span>
        </p>

        <div className="proposal-dates">
          <div>
            <span>Move-in</span>
            <p>{formatDate(proposal.moveInDate)}</p>
          </div>
          <div>
            <span>Move-out</span>
            <p>{formatDate(proposal.moveOutDate)}</p>
          </div>
        </div>

        <div className="proposal-card-bottom">
          <p>
            {formatString(proposal.proposalAction ?? proposal.proposalStatus)}
          </p>
          <Link
            href={`/proposal/${proposal.id}`}
            className="view-proposal-button"
          >
            View proposal
          </Link>
        </div>
      </div>
    </article>
  );
}
