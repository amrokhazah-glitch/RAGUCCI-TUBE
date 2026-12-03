"use client";

import { useEffect } from "react";
import { signIn } from "next-auth/react";

// Entry point for the iOS app's secure sign-in (ASWebAuthenticationSession).
// Opened in Safari (which Google allows), it starts Google OAuth and, when done,
// NextAuth redirects to /app-auth-done which hands the session back to the app.
export default function AppAuth() {
  useEffect(() => {
    signIn("google", { callbackUrl: "/app-auth-done" });
  }, []);

  return (
    <main style={{ display: "grid", placeItems: "center", minHeight: "70vh", color: "#f3ede2", fontFamily: "-apple-system, sans-serif", textAlign: "center", padding: 24 }}>
      <div>
        <div style={{ fontSize: 20, fontWeight: 800 }}>RAGUCCI <span style={{ color: "#d4af37" }}>TUBE</span></div>
        <p style={{ marginTop: 12, color: "#9a8e84" }}>جارٍ فتح تسجيل الدخول…</p>
      </div>
    </main>
  );
}
