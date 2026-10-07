"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { loginUser } from "../../Routes/userRoutes"
import { ILoginResponse } from "../../../backend/API/userApi"

export default function LoginPage() {
  const router = useRouter();
  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    try {
      const data: ILoginResponse = await loginUser({ usernameOrEmail, password });
      if (data?.error) {
        setMessage(data.errorMessage ?? "Error logging in")
        return;
      }
      router.push("/");
    } finally {
      setIsSubmitting(false)
    }
  }
  return (
    <div className="flex flex-col gap-12 justify-self-center w-1/2 min-w-[500px]">
      <div>
        <h2>Welcome back</h2>
      </div>
      <div>
        <form
          className="flex flex-col text-[var(--primary)] card-container gap-4"
          onSubmit={handleSubmit}
        >
          <div className="flex flex-col">
            <label className="font-bold" htmlFor="usernameOrEmail">
              Username or Email
            </label>
            <input
              type="text"
              placeholder="Enter your Username or Email"
              value={usernameOrEmail}
              onChange={(e) => setUsernameOrEmail(e.target.value)}
              required
              className="w-full"
            />
          </div>
          <div className="flex flex-col">
            <label className="font-bold" htmlFor="password">
              Password
            </label>
            <input
              type="password"
              placeholder="&#9679;&#9679;&#9679;&#9679;&#9679;&#9679;"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full"
            />
          </div>
          <div>
            <button
              className="primary-button w-full"
              type="submit"
              disabled={isSubmitting}
            >
              <span>{isSubmitting ? "Loading" : "Login"}</span>
            </button>
          </div>
          {message && <p>{message}</p>}
        </form>
      </div>
    </div>
  );
}
