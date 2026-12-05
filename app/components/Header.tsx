"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import useAuthProvider from "@/app/providers/useAuthProvider";

export default function Header() {
  const pathname = usePathname();

  const isAuthPage = pathname === "/signup" || pathname === "/login";
  const isProposalDetailPage = pathname.startsWith("/proposal/");

  const router = useRouter();

  const {
    state: { user, isAuthenticated },
    dispatch,
  } = useAuthProvider();

  async function handleLogout() {
    try {
      const response = await fetch("/api/logout", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      dispatch({ type: "logout" });

      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <header
      className={`flex items-center justify-between ${
        isProposalDetailPage
          ? "proposal-detail-site-header"
          : "border-b-2 border-zinc-950 px-4 py-4"
      }`}
    >
      <Link href="/">
        <div className="flex items-center gap-3">
          <div
            className={`flex items-center justify-center bg-[#315C4A] ${
              isProposalDetailPage
                ? "h-7 w-7 rounded-lg"
                : "h-11 w-11 rounded-xl"
            }`}
          >
            <span
              className={
                isProposalDetailPage
                  ? "text-sm text-[#DDF277]"
                  : "text-xl text-[#DDF277]"
              }
            >
              ⌂
            </span>
          </div>

          <span
            className={`font-bold text-[#315C4A] ${
              isProposalDetailPage ? "text-sm" : "text-2xl"
            }`}
          >
            Urban Nest
          </span>
        </div>
      </Link>

      {isProposalDetailPage ? (
        <Link href="/proposal" className="proposal-detail-header-back">
          Back to proposals
        </Link>
      ) : !isAuthPage ? (
        <nav className="flex items-center gap-4 text-sm font-medium">
          <Link href="/listings">Listings</Link>
          <Link href="/subleases">Your Subleases</Link>
          <Link href="/proposal">Your Proposals</Link>
          {isAuthenticated && (
            <button onClick={handleLogout} className="primary-button">
              Logout
            </button>
          )}
        </nav>
      ) : null}
    </header>
  );
}
