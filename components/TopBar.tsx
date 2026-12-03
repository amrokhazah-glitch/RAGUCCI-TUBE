"use client";
import Link from "next/link";
import { useState } from "react";
import { signIn, signOut, useSession } from "next-auth/react";

const NAV = [
  { l: "الرئيسية", h: "/" },
  { l: "RAGUCCI Shorts", h: "/shorts" },
  { l: "الاشتراكات", h: "/subscriptions" },
  { l: "سجل المشاهدة", h: "/history" },
  { l: "المشاهدة لاحقاً", h: "/playlists" },
  { l: "قوائم التشغيل", h: "/playlists" },
  { l: "فيديوهات أعجبتني", h: "/liked" },
  { l: "الإعدادات", h: "/settings" },
  { l: "عن RAGUCCI TUBE", h: "/about" },
];

export default function TopBar() {
  const [open, setOpen] = useState(false);
  const { data: session } = useSession();
  const user = session?.user;

  return (
    <>
      <header className="top">
        <button className="icbtn" aria-label="القائمة" onClick={() => setOpen(true)}>
          <svg className="ic" viewBox="0 0 24 24"><path d="M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z" /></svg>
        </button>
        <Link className="brand" href="/">
          <span className="dot"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
          <b>RAGUCCI <span>TUBE</span></b>
        </Link>
        <form className="search" action="/results">
          <svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 10-.7.7l.27.28v.79l5 4.99L20.49 19zm-6 0A4.5 4.5 0 1114 9.5 4.5 4.5 0 019.5 14z" /></svg>
          <input name="q" placeholder="ابحث في RAGUCCI TUBE" autoComplete="off" />
        </form>
        <div className="right">
          <Link className="icbtn bell onlydesktop" href="/notifications" aria-label="الإشعارات">
            <span className="pip" />
            <svg className="ic" viewBox="0 0 24 24"><path d="M12 22a2 2 0 002-2h-4a2 2 0 002 2zm6-6v-5a6 6 0 00-5-5.91V4a1 1 0 10-2 0v1.09A6 6 0 006 11v5l-2 2v1h16v-1z" /></svg>
          </Link>
          <Link className="icbtn onlydesktop" href="/settings" aria-label="الإعدادات">
            <svg className="ic" viewBox="0 0 24 24"><path d="M19.14 12.94a7.49 7.49 0 000-1.88l2-1.56-2-3.46-2.39.96a7.03 7.03 0 00-1.62-.94l-.36-2.54h-4l-.36 2.54c-.58.23-1.12.55-1.62.94l-2.39-.96-2 3.46 2 1.56a7.49 7.49 0 000 1.88l-2 1.56 2 3.46 2.39-.96c.5.39 1.04.71 1.62.94l.36 2.54h4l.36-2.54c.58-.23 1.12-.55 1.62-.94l2.39.96 2-3.46zM12 15.5A3.5 3.5 0 1115.5 12 3.5 3.5 0 0112 15.5z" /></svg>
          </Link>
          {user ? (
            <Link href="/profile" className="uavatar" aria-label="حسابي">
              {user.image ? <img src={user.image} alt="" referrerPolicy="no-referrer" /> : null}
            </Link>
          ) : (
            <button className="login" onClick={() => signIn("google")}>
              <svg style={{ width: 17, height: 17, fill: "#fff" }} viewBox="0 0 24 24"><path d="M12 12a5 5 0 10-5-5 5 5 0 005 5zm0 2c-3.3 0-10 1.7-10 5v3h20v-3c0-3.3-6.7-5-10-5z" /></svg>
              <span>دخول</span>
            </button>
          )}
        </div>
      </header>

      {open && (
        <div className="drawer-wrap" onClick={() => setOpen(false)}>
          <aside className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-h">
              <span className="dot"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
              <b>RAGUCCI <span>TUBE</span></b>
            </div>
            {NAV.map((n, i) => (
              <Link key={n.l + i} href={n.h} className="dnav" onClick={() => setOpen(false)}>{n.l}</Link>
            ))}
            <div style={{ borderTop: "1px solid var(--line)", marginTop: 8, paddingTop: 8 }}>
              {user ? (
                <button className="dnav" style={{ width: "100%", textAlign: "start", background: "none", border: 0, cursor: "pointer" }}
                  onClick={() => { setOpen(false); signOut(); }}>تسجيل الخروج</button>
              ) : (
                <button className="dnav" style={{ width: "100%", textAlign: "start", background: "none", border: 0, cursor: "pointer", color: "var(--gold)" }}
                  onClick={() => { setOpen(false); signIn("google"); }}>تسجيل الدخول بحساب Google</button>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
