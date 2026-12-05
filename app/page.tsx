"use client";
import React from "react";
import { v1SharedVariables } from "./Assets/sharedVariables";
import useAuthProvider from "./providers/useAuthProvider";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Listings from "./components/Listings";
export default function Home() {
  const router = useRouter();
  const {
    state: { user, isAuthenticated, isLoading },
  } = useAuthProvider();

  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div>
      <h1 style={{ ...v1SharedVariables.typography.typeScale.display }}>
        Hi {user?.firstName}, Welcome to Urban Nest!
      </h1>
      <p>
        Urban Nest is an app where college students can find and post rooms
        availble to sublet.
      </p>
      <Link href="/create-listing">
        <button className="mt-5 primary-button">Create A New Listing</button>
      </Link>
      <div className="my-10">
        <Listings />
      </div>
    </div>
  );
}
