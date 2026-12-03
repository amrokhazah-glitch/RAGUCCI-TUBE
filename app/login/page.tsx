"use client";
import { useState } from "react";

export default function Login() {
  const [mode, setMode] = useState<"in" | "up">("in");
  return (
    <div className="auth">
      <div className="logo"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></div>
      <h2>{mode === "in" ? "تسجيل الدخول" : "إنشاء حساب"}</h2>
      <p className="ptxt">{mode === "in" ? "ادخل إلى RAGUCCI TUBE" : "انضم إلى RAGUCCI TUBE"}</p>
      <form onSubmit={(e) => e.preventDefault()}>
        {mode === "up" && <input placeholder="الاسم" autoComplete="name" />}
        <input type="email" placeholder="البريد الإلكتروني" autoComplete="email" />
        <input type="password" placeholder="كلمة المرور" autoComplete="current-password" />
        <button className="primary" type="submit">{mode === "in" ? "دخول" : "إنشاء حساب"}</button>
      </form>
      {mode === "in" && <div className="alt"><a href="#">نسيت كلمة المرور؟</a></div>}
      <div className="alt">
        {mode === "in" ? "ما عندك حساب؟ " : "عندك حساب؟ "}
        <a onClick={() => setMode(mode === "in" ? "up" : "in")} style={{ cursor: "pointer" }}>
          {mode === "in" ? "أنشئ حساب" : "سجّل دخول"}
        </a>
      </div>
    </div>
  );
}
