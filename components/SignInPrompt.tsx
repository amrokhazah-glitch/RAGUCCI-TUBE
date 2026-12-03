"use client";
import { signIn } from "next-auth/react";

export default function SignInPrompt({ text }: { text?: string }) {
  return (
    <div className="signin-prompt">
      <div className="sp-logo"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></div>
      <h2>سجّل دخولك بـ Google</h2>
      <p className="ptxt">{text || "ادخل بحساب Google لتشوف اشتراكاتك على يوتيوب داخل RAGUCCI TUBE."}</p>
      <button className="primary" onClick={() => signIn("google")}>تسجيل الدخول بحساب Google</button>
    </div>
  );
}
