"use client";

import Image from "next/image";
import { useState } from "react";
import type { Proposal, ProposalListing } from "./proposal-data";

type ProposalDetailsScreenProps = {
  proposal: Proposal;
  listing: ProposalListing;
  sellerName: string;
  viewerRole: "buyer" | "seller";
};

const formatDate = (value: string) =>
  new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export function ProposalDetailsScreen({
  proposal,
  listing,
  sellerName,
  viewerRole,
}: ProposalDetailsScreenProps) {
  const [photoUnavailable, setPhotoUnavailable] = useState(false);
  const buyerNeedsToPay =
    viewerRole === "buyer" && proposal.action === "Pending Buyer Payment";

  const sellerNeedsToRespond =
    viewerRole === "seller" && proposal.action === "Pending Seller Response";

  const actionNeeded = buyerNeedsToPay || sellerNeedsToRespond;

  return (
    <main className="proposal-detail-page">
      {actionNeeded && (
        <section className="proposal-detail-alert">
          <div className="proposal-detail-alert-copy">
            <strong>
              Action Required:{" "}
              {buyerNeedsToPay ? "Payment Needed" : "Respond to Proposal"}
            </strong>
            <span>Review the proposal details below.</span>
          </div>

          {buyerNeedsToPay && (
            <button type="button" className="proposal-detail-payment-button">
              Purchase
            </button>
          )}

          {sellerNeedsToRespond && (
            <div className="proposal-detail-alert-actions">
              <button type="button" className="proposal-detail-payment-button">
                Accept
              </button>
              <button type="button" className="proposal-detail-reject-button">
                Decline
              </button>
            </div>
          )}
        </section>
      )}

      <section className="proposal-detail-listing">
        <p className="proposal-detail-meta">Proposal</p>
        <h1>{listing.title}</h1>
        <p className="proposal-detail-description">{listing.description}</p>
      </section>

      <div className="proposal-detail-image" aria-label="Listing photos">
        {photoUnavailable ? (
          <span>Listing photos</span>
        ) : (
          <Image
            src={listing.imageUrl}
            alt={listing.title}
            fill
            className="proposal-detail-image-photo"
            sizes="(max-width: 640px) 100vw, 960px"
            onError={() => setPhotoUnavailable(true)}
          />
        )}
      </div>

      <section className="proposal-detail-summary">
        <div className="proposal-detail-summary-top">
          <div className="proposal-detail-badges">
            <span className="proposal-detail-badge proposal-detail-badge--approval">
              {proposal.status}
            </span>

            {proposal.action && (
              <span className="proposal-detail-badge proposal-detail-badge--payment">
                {proposal.action === "Pending Buyer Payment"
                  ? "Payment Needed"
                  : proposal.action}
              </span>
            )}

            {actionNeeded && (
              <span className="proposal-detail-badge proposal-detail-badge--action">
                Action Required
              </span>
            )}
          </div>
          <p className="proposal-detail-role">
            Your role: {viewerRole === "buyer" ? "Buyer" : "Seller"}
          </p>
        </div>

        <div className="proposal-detail-prices">
          <div>
            <p className="proposal-detail-label">Original rent</p>
            <p className="proposal-detail-value proposal-detail-value--price">
              ${listing.monthlyRent.toLocaleString()} USD / month
            </p>
          </div>

          <div>
            <p className="proposal-detail-label">Proposed rent</p>
            <p className="proposal-detail-value proposal-detail-value--price">
              ${proposal.proposedMonthlyAmount.toLocaleString()} USD / month
            </p>
          </div>
        </div>

        <div className="proposal-detail-fields">
          <div>
            <p className="proposal-detail-label">Move-in</p>
            <p className="proposal-detail-value">
              {formatDate(proposal.moveInDate)}
            </p>
          </div>

          <div>
            <p className="proposal-detail-label">Move-out</p>
            <p className="proposal-detail-value">
              {formatDate(proposal.moveOutDate)}
            </p>
          </div>

          <div>
            <p className="proposal-detail-label">
              {viewerRole === "buyer" ? "Seller" : "Buyer"}
            </p>
            <p className="proposal-detail-value">{sellerName}</p>
          </div>

          <div>
            <p className="proposal-detail-label">Proposal sent</p>
            <p className="proposal-detail-value">
              {formatDate(proposal.sentAt)}
            </p>
          </div>

          {proposal.conditionalApprovalDate && (
            <div>
              <p className="proposal-detail-label">Approval date</p>
              <p className="proposal-detail-value">
                {formatDate(proposal.conditionalApprovalDate)}
              </p>
            </div>
          )}

          {proposal.sellerResponseDate && (
            <div>
              <p className="proposal-detail-label">Seller response</p>
              <p className="proposal-detail-value">
                {formatDate(proposal.sellerResponseDate)}
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}