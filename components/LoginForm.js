"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm({ role }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const label = role === "driver" ? "Driver" : "Company";

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!/^\d{4}$/.test(code)) {
      setError("Enter the 4-digit access code.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Login failed. Please try again.");
        return;
      }

      router.replace("/admin");
    } catch {
      setError("Could not reach the login service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="login-wrap">
      <div className="login-outer">
        <h1 className="h-white">Log in here</h1>
        <div className="login-box">
          <h2>Enter {label} Access Code</h2>
          <form onSubmit={handleSubmit}>
            <label className="login-phone-label" htmlFor="login-code">4-digit access code</label>
            <input
              id="login-code"
              type="password"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={4}
              placeholder="Enter code"
              value={code}
              onChange={(event) => {
                setCode(event.target.value.replace(/\D/g, "").slice(0, 4));
                setError("");
              }}
            />
            {error && <p className="login-status login-error" role="alert">{error}</p>}
            <button className="btn purple" type="submit" disabled={busy || code.length !== 4}>
              {busy ? "Please wait…" : "Log in"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
