"use client";
import { useParams } from "next/navigation";
import { formatString, Proposal } from "../proposal-data";
import { Listing } from "../../types/listing";
import { ProposalDetailsScreen } from "../proposal-details";
import { ProposalStatus } from "@/generated/prisma/enums";
import useAuthProvider from "../../providers/useAuthProvider";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import PaymentModal, {
  type PaymentOutcome,
} from "@/app/components/PaymentModal";

const formatDate = (value: string | undefined) =>
  new Date(`${value?.slice(0, 10)}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export default function ProposalDetailPage() {
  const { id } = useParams();
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [loading, setLoading] = useState(true);
  const [photoUnavailable, setPhotoUnavailable] = useState(false);
  const [showPayment, setShowPayment] = useState(false);

  const router = useRouter();
  const {
    state: { isAuthenticated, user, isLoading },
  } = useAuthProvider();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    async function fetchProposal() {
      try {
        const response = await fetch(`/api/User/proposals/${id}`);
        if (!response.ok) {
          throw new Error("Failed to fetch proposal.");
        }
        const { data } = await response.json();
        setProposal(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchProposal();
  }, [id]);

  const sellerName =
    proposal?.seller.firstName + " " + proposal?.seller.lastName;
  const senderName =
    proposal?.sender.firstName + " " + proposal?.sender.lastName;

  const currentUserId = user?.id;

  const viewerRole = proposal?.senderId === currentUserId ? "buyer" : "seller";

  const buyerNeedsToPay =
    viewerRole === "buyer" && proposal?.proposalAction === "PAYMENT_NEEDED";

  const sellerNeedsToRespond =
    viewerRole === "seller" &&
    proposal?.proposalAction === "PENDING_SELLER_RESPONSE";

  const actionNeeded = buyerNeedsToPay || sellerNeedsToRespond;

  const refreshProposal = async (proposalId: string) => {
    const response = await fetch(`/api/User/proposals/${proposalId}`, {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.errorMessage || "Failed to refresh proposal.");
    }

    setProposal(result.data);
  };

  const handleBuyerResponse = async (outcome: PaymentOutcome) => {
    if (!proposal?.id) {
      console.error("Proposal not found.");
      return;
    }

    try {
      const response = await fetch(
        `/api/proposals/${proposal.id}/mock-payment`,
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
        throw new Error(result.errorMessage || "Failed to purchase listing.");
      }

      await refreshProposal(proposal.id);
      setShowPayment(false);
      router.refresh();
    } catch (error) {
      console.error("Purchase error:", error);
    }
  };

  const handleSellerResponse = async (proposalResponse: ProposalStatus) => {
    if (!proposal) {
      console.error("Proposal not found.");
      return;
    }

    try {
      const response = await fetch(`/api/proposals/${proposal.id}/response`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ proposalResponse }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.errorMessage);
      }

      await refreshProposal(proposal.id);
      router.refresh();
    } catch (error) {
      console.error("Proposal response error:", error);
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }
  if (loading) {
    return <p>Loading Proposal...</p>;
  }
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
            <button
              type="button"
              className="secondary-button"
              onClick={() => setShowPayment(true)}
            >
              Purchase
            </button>
          )}

          {sellerNeedsToRespond && (
            <div className="proposal-detail-alert-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() =>
                  handleSellerResponse(ProposalStatus.CONDITIONAL_APPROVAL)
                }
              >
                Accept
              </button>

              <button
                type="button"
                className="secondary-button"
                onClick={() => handleSellerResponse(ProposalStatus.REJECTED)}
              >
                Decline
              </button>
            </div>
          )}
        </section>
      )}

      <section className="proposal-detail-listing">
        <p className="proposal-detail-meta">Proposal</p>
        <h1>{proposal?.listing?.listingTitle}</h1>
        <p className="proposal-detail-description">
          {proposal?.listing?.listingDescription}
        </p>
      </section>

      <div className="proposal-detail-image" aria-label="Listing photos">
        {photoUnavailable ? (
          <span>Listing photos</span>
        ) : (
          proposal?.listing?.imageRefs[0] && (
            <img
              src={proposal?.listing?.imageRefs[0]}
              alt={proposal?.listing?.listingTitle}
              className="proposal-detail-image-photo"
              sizes="(max-width: 640px) 100vw, 960px"
              onError={() => setPhotoUnavailable(true)}
            />
          )
        )}
      </div>

      <section className="proposal-detail-summary">
        <div className="proposal-detail-summary-top">
          <div className="proposal-detail-badges">
            <span className="proposal-detail-badge proposal-detail-badge--approval">
              {formatString(proposal?.proposalStatus)}
            </span>

            {proposal?.proposalAction && (
              <span className="proposal-detail-badge proposal-detail-badge--payment">
                {proposal?.proposalAction === "PAYMENT_NEEDED"
                  ? "Payment Needed"
                  : formatString(proposal?.proposalAction)}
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
              ${proposal?.listing?.monthlyRentPrice.toLocaleString()} USD /
              month
            </p>
          </div>

          <div>
            <p className="proposal-detail-label">Proposed rent</p>
            <p className="proposal-detail-value proposal-detail-value--price">
              ${proposal?.proposalAmount.toLocaleString()} USD / month
            </p>
          </div>
        </div>

        <div className="proposal-detail-fields">
          <div>
            <p className="proposal-detail-label">Move-in</p>
            <p className="proposal-detail-value">
              {formatDate(proposal?.moveInDate)}
            </p>
          </div>

          <div>
            <p className="proposal-detail-label">Move-out</p>
            <p className="proposal-detail-value">
              {formatDate(proposal?.moveOutDate)}
            </p>
          </div>

          <div>
            <p className="proposal-detail-label">
              {viewerRole === "buyer" ? "Seller" : "Buyer"}
            </p>
            <p className="proposal-detail-value">
              {viewerRole === "buyer" ? sellerName : senderName}
            </p>
          </div>

          <div>
            <p className="proposal-detail-label">Proposal sent</p>
            <p className="proposal-detail-value">
              {formatDate(proposal?.createDatetime)}
            </p>
          </div>

          {proposal?.conditionalApprovalDate && (
            <div>
              <p className="proposal-detail-label">Approval date</p>
              <p className="proposal-detail-value">
                {formatDate(proposal.conditionalApprovalDate)}
              </p>
            </div>
          )}

          {proposal?.sellerResponseDate && (
            <div>
              <p className="proposal-detail-label">Seller response</p>
              <p className="proposal-detail-value">
                {formatDate(proposal.sellerResponseDate)}
              </p>
            </div>
          )}
        </div>
      </section>
      {showPayment && proposal?.listing && (
        <PaymentModal
          listingTitle={proposal?.listing.listingTitle}
          amount={Number(proposal?.proposalAmount ?? 0)}
          onClose={() => setShowPayment(false)}
          onSubmit={handleBuyerResponse}
        />
      )}
    </main>
  );
}
