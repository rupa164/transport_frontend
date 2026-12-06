"use client";

import { getApp, getApps, initializeApp } from "@firebase/app";
import { getAuth } from "@firebase/auth";

export function getFirebaseAuth() {
  const config = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };
  const missing = Object.entries(config).filter(([, value]) => !value).map(([key]) => key);

  if (missing.length) {
    throw new Error(
      `Firebase is not configured. Add ${missing.join(", ")} to frontend/.env.local and your deployment environment variables, then rebuild.`
    );
  }

  const app = getApps().length ? getApp() : initializeApp(config);
  return getAuth(app);
}
