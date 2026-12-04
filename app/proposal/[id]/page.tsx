import { notFound } from "next/navigation";
import {
  mockProposalListings,
  mockProposals,
} from "../proposal-data";
import { ProposalDetailsScreen } from "../proposal-details";

const currentUserId = "usr_alex";

const participantNames: Record<string, string> = {
  usr_alex: "Alex",
  usr_jamie: "Jamie",
  usr_casey: "Casey",
  usr_sam: "Sam",
  usr_quinn: "Quinn",
};

type ProposalDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProposalDetailPage({
  params,
}: ProposalDetailPageProps) {
  const { id } = await params;
  const proposal = mockProposals.find((item) => item.id === id);

  if (!proposal) {
    notFound();
  }

  const listing = Object.values(mockProposalListings).find(
    (item) => item.id === proposal.listingId,
  );

  if (!listing) {
    notFound();
  }

  const viewerRole =
    proposal.senderId === currentUserId ? "buyer" : "seller";

  const counterpartyId =
    viewerRole === "buyer" ? proposal.sellerId : proposal.senderId;

  return (
    <ProposalDetailsScreen
      proposal={proposal}
      listing={listing}
      sellerName={participantNames[counterpartyId] ?? "Unknown"}
      viewerRole={viewerRole}
    />
  );
}