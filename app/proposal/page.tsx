"use client";

import { useState } from "react";
import Link from "next/link";
import {
  mockProposalListings,
  mockProposals,
  type Proposal,
  type ProposalListing,
} from "./proposal-data";

const formatDate = (value: string) =>
  new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export default function ProposalPage() {
  const currentUserId = "usr_alex"; // Replace with the signed-in user's ID

  const sent = mockProposals.filter(
    (proposal) => proposal.senderId === currentUserId
  );

  const received = mockProposals.filter(
    (proposal) => proposal.sellerId === currentUserId
  );

  const [activeTab, setActiveTab] = useState<"sent" | "received">(
    sent.length === 0 && received.length > 0 ? "received" : "sent"
  );

  const visibleProposals = activeTab === "sent" ? sent : received;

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
          Sent · {sent.length}
        </button>

        <button
          type="button"
          className={`proposal-tab ${
            activeTab === "received" ? "is-active" : ""
          }`}
          onClick={() => setActiveTab("received")}
        >
          Received · {received.length}
        </button>
      </div>

      <div className="proposal-list">
        {visibleProposals.length === 0 ? (
          <p>
            {activeTab === "sent"
              ? "You have no sent proposals yet."
              : "You have no received proposals yet."}
          </p>
        ) : (
          visibleProposals.map((proposal) => {
            const listing = Object.values(mockProposalListings).find(
              (item) => item.id === proposal.listingId
            );

            if (!listing) return null;

            return (
              <ProposalCard
                key={proposal.id}
                proposal={proposal}
                listing={listing}
                role={activeTab === "sent" ? "Buyer" : "Seller"}
              />
            );
          })
        )}
      </div>
    </main>
  );
}

type ProposalCardProps = {
  proposal: Proposal;
  listing: ProposalListing;
  role: "Buyer" | "Seller";
};

function ProposalCard({ proposal, listing, role }: ProposalCardProps) {
  return (
    <article className="proposal-card">
      <img
        className="proposal-card-image"
        src={listing.imageUrl}
        alt={listing.title}
      />

      <div className="proposal-card-content">
        <div className="proposal-card-top">
          <span className="proposal-status">
            <span aria-hidden="true">◷</span> {proposal.status}
          </span>
          <span className="proposal-role">Your role: {role}</span>
        </div>

        <h2 className="proposal-card-title">{listing.title}</h2>

        <p className="proposal-rent">
          ${proposal.proposedMonthlyAmount.toLocaleString()}{" "}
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
          <p>{proposal.action ?? proposal.status}</p>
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