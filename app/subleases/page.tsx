"use client";
import { useRouter } from "next/navigation";
import useAuthProvider from "../providers/useAuthProvider";
import { useEffect, useState } from "react";
import { Sublease } from "../types/sublease";
import SubleaseCard from "../components/SubleaseCard";

export default function SubleasesPage() {
  // Check if user is logged in.
  const router = useRouter();

  const {
    state: { user, isAuthenticated, isLoading },
  } = useAuthProvider();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);
  const [subleases, setSubleases] = useState<Sublease[]>([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState("buyer");
  const [status, setStatus] = useState("active");

  const isUserDefined = user !== undefined;

  useEffect(() => {
    async function fetchSubleases() {
      try {
        const response = await fetch("/api/User/subleases");
        if (!response.ok) {
          throw new Error("Failed to fetch subleases.");
        }
        const result = await response.json();
        setSubleases(result.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    if (user?.id) {
      fetchSubleases();
    }
  }, [user]);

  const filteredSubleases = subleases.filter((sublease) => {
    const matchesRole =
      role === "buyer"
        ? sublease.association === "Buyer"
        : sublease.association === "Seller";

    const matchesStatus =
      status === "active"
        ? sublease.subLeaseStatus.toLowerCase() === "active"
        : sublease.subLeaseStatus.toLowerCase() === "inactive";

    return matchesRole && matchesStatus;
  });

  if (isLoading) {
    return <div>Loading...</div>;
  }
  if (loading) {
    return <p>Loading your subleases...</p>;
  }

  return (
    <div className="w-full">
      <div className="mb-10 flex flex-col gap-4">
        <h1 className="text-5xl tracking-tight">Your Subleases</h1>
        <p className="text-[var(--muted-text)]">
          Your active subleases, all in one place.
        </p>
      </div>
      <section className="flex flex-col gap-4">
        <div className="flex gap-4">
          <fieldset className="bg-white py-3 px-5 rounded w-fit flex flex-col gap-2">
            <p className="text-[var(--primary)] px-0">
              Select your role in the subleases
            </p>
            <div className="flex items-center gap-4">
              <label htmlFor="buyer" className="flex items-center gap-1 ">
                <input
                  id="buyer"
                  name="buyer"
                  value="buyer"
                  checked={role === "buyer"}
                  onChange={(e) => setRole("buyer")}
                  type="radio"
                  className="checkbox-field"
                />
                <span>Buyer</span>
              </label>
              <label htmlFor="seller" className="flex items-center gap-1 ">
                <input
                  id="seller"
                  name="seller"
                  value="seller"
                  checked={role === "seller"}
                  onChange={(e) => setRole("seller")}
                  type="radio"
                  className="checkbox-field"
                />
                <span>Seller</span>
              </label>
            </div>
          </fieldset>
          <fieldset className="bg-white py-3 px-5 rounded w-fit flex flex-col gap-2">
            <p className="text-[var(--primary)] px-0">
              Select the status of the subleases
            </p>
            <div className="flex items-center gap-4">
              <label htmlFor="active" className="flex items-center gap-1 ">
                <input
                  id="active"
                  name="active"
                  value="active"
                  checked={status === "active"}
                  onChange={(e) => setStatus("active")}
                  type="radio"
                  className="checkbox-field"
                />
                <span>Active</span>
              </label>
              <label htmlFor="inactive" className="flex items-center gap-1 ">
                <input
                  id="inactive"
                  name="inactive"
                  value="inactive"
                  checked={status === "inactive"}
                  onChange={(e) => setStatus("inactive")}
                  type="radio"
                  className="checkbox-field"
                />
                <span>Inactive</span>
              </label>
            </div>
          </fieldset>
        </div>
        <div className="flex flex-wrap w-full gap-2">
          {filteredSubleases.length > 0 ? (
            filteredSubleases.map((sublease) => (
              <SubleaseCard key={sublease.id} sublease={sublease} />
            ))
          ) : (
            <p>
              You are not the {role} of any {status} subleases.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
