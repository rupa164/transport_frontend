"use client";

import { useEffect, useRef, useState } from "react";
import {
  onAuthStateChanged,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signOut,
} from "@firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase";

const phoneCountryCode = "+91";

const authErrorMessages = {
  "auth/invalid-phone-number": "Enter a valid 10-digit mobile number.",
  "auth/invalid-verification-code": "That verification code is incorrect. Check it and try again.",
  "auth/code-expired": "That verification code has expired. Request a new one.",
  "auth/too-many-requests": "Too many attempts. Wait a while before trying again.",
  "auth/quota-exceeded": "SMS quota has been reached. Try again later.",
  "auth/operation-not-allowed": "Phone sign-in is not enabled in Firebase Authentication.",
  "auth/unauthorized-domain": "Add this website's domain to Firebase Authentication's authorized domains.",
  "auth/invalid-app-credential": "Phone verification failed. Check the Firebase authorized domain and reCAPTCHA settings.",
};

function getAuthErrorMessage(error) {
  return authErrorMessages[error?.code]
    || (error instanceof Error ? error.message : "Authentication failed. Please try again.");
}

export default function LoginForm({ role }) {
  const [phone, setPhone] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [configError, setConfigError] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const authRef = useRef(null);
  const recaptchaContainerRef = useRef(null);
  const recaptchaVerifierRef = useRef(null);
  const label = role === "driver" ? "Driver" : "Company";

  useEffect(() => {
    let unsubscribe;
    try {
      const auth = getFirebaseAuth();
      authRef.current = auth;
      unsubscribe = onAuthStateChanged(
        auth,
        (currentUser) => {
          setUser(currentUser);
          setAuthReady(true);
        },
        (authError) => {
          setError(getAuthErrorMessage(authError));
          setAuthReady(true);
        }
      );
    } catch (firebaseError) {
      setConfigError(getAuthErrorMessage(firebaseError));
      setAuthReady(true);
    }

    return () => {
      unsubscribe?.();
      recaptchaVerifierRef.current?.clear();
      recaptchaVerifierRef.current = null;
    };
  }, []);

  async function sendVerificationCode(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!/^\d{10}$/.test(phone)) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }

    if (!authRef.current || !recaptchaContainerRef.current) {
      setError("Phone authentication is not ready. Refresh the page and try again.");
      return;
    }

    setBusy(true);
    try {
      recaptchaVerifierRef.current?.clear();
      recaptchaVerifierRef.current = new RecaptchaVerifier(
        authRef.current,
        recaptchaContainerRef.current,
        { size: "invisible" }
      );
      const result = await signInWithPhoneNumber(
        authRef.current,
        `${phoneCountryCode}${phone}`,
        recaptchaVerifierRef.current
      );
      setConfirmation(result);
      setMessage(`A verification code was sent to ${phoneCountryCode} ${phone}.`);
    } catch (sendError) {
      recaptchaVerifierRef.current?.clear();
      recaptchaVerifierRef.current = null;
      setError(getAuthErrorMessage(sendError));
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!confirmation || !/^\d{6}$/.test(verificationCode)) {
      setError("Enter the 6-digit verification code.");
      return;
    }

    setBusy(true);
    try {
      const result = await confirmation.confirm(verificationCode);
      setUser(result.user);
      setConfirmation(null);
      setVerificationCode("");
      setMessage("Your phone number is verified and you are signed in.");
    } catch (verificationError) {
      setError(getAuthErrorMessage(verificationError));
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    setError("");
    setMessage("");
    if (!authRef.current) {
      setError("Authentication is not ready. Refresh the page and try again.");
      return;
    }

    setBusy(true);
    try {
      await signOut(authRef.current);
      setPhone("");
      setVerificationCode("");
      setConfirmation(null);
      setMessage("You have been signed out.");
    } catch (signOutError) {
      setError(getAuthErrorMessage(signOutError));
    } finally {
      setBusy(false);
    }
  }

  function useDifferentNumber() {
    recaptchaVerifierRef.current?.clear();
    recaptchaVerifierRef.current = null;
    setConfirmation(null);
    setVerificationCode("");
    setError("");
    setMessage("");
  }

  return (
    <section className="login-wrap">
      <div className="login-outer">
        <h1 className="h-white">Log in here</h1>
        <div className="login-box">
          <h2>{user ? "You’re signed in" : confirmation ? "Verify your mobile number" : `Enter ${label} Mobile Number`}</h2>
          {configError ? (
            <p className="login-status login-error" role="alert">{configError}</p>
          ) : !authReady ? (
            <p className="login-status" role="status">Connecting to authentication…</p>
          ) : user ? (
            <div>
              <p className="login-status" role="status">
                Signed in as {user.phoneNumber || "your verified phone number"}.
              </p>
              <button className="btn purple" type="button" disabled={busy} onClick={handleSignOut}>
                {busy ? "Signing out…" : "Sign out"}
              </button>
            </div>
          ) : (
            <form onSubmit={confirmation ? verifyCode : sendVerificationCode}>
              {confirmation ? (
                <>
                  <label className="login-phone-label" htmlFor="login-code">6-digit verification code</label>
                  <input
                    id="login-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder="Enter code"
                    value={verificationCode}
                    onChange={(event) => {
                      setVerificationCode(event.target.value.replace(/\D/g, "").slice(0, 6));
                      setError("");
                    }}
                  />
                </>
              ) : (
                <>
                  <label className="login-phone-label" htmlFor="login-phone">Mobile number</label>
                  <div className="login-phone-control">
                    <span aria-hidden="true">{phoneCountryCode}</span>
                    <input
                      id="login-phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      maxLength={10}
                      placeholder="10-digit mobile number"
                      value={phone}
                      onChange={(event) => {
                        setPhone(event.target.value.replace(/\D/g, "").slice(0, 10));
                        setError("");
                        setMessage("");
                      }}
                    />
                  </div>
                  <small>We’ll send a one-time verification code by SMS.</small>
                  <div ref={recaptchaContainerRef} />
                </>
              )}
              {error && <p className="login-status login-error" role="alert">{error}</p>}
              {message && <p className="login-status" role="status">{message}</p>}
              <button
                className="btn purple"
                type="submit"
                disabled={busy || (confirmation ? verificationCode.length !== 6 : phone.length !== 10)}
              >
                {busy ? "Please wait…" : confirmation ? "Verify and log in" : "Send verification code"}
              </button>
              {confirmation && (
                <button className="login-secondary" type="button" disabled={busy} onClick={useDifferentNumber}>
                  Use a different number
                </button>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
