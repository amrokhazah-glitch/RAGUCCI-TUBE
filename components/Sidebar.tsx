"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { label: "الرئيسية", href: "/", d: "M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" },
  { label: "RAGUCCI Shorts", href: "/shorts", d: "M10 9.3l5 2.7-5 2.7zM12 2a10 10 0 100 20 10 10 0 000-20z" },
  { label: "الاشتراكات", href: "/subscriptions", d: "M20 8H4V6h16zm2 4v8a2 2 0 01-2 2H4a2 2 0 01-2-2v-8a2 2 0 012-2h16a2 2 0 012 2zm-6 4l-6-3.27v6.53z" },
  { label: "سجل المشاهدة", href: "/history", d: "M13 3a9 9 0 00-9 9H1l4 4 4-4H6a7 7 0 117 7v2a9 9 0 000-18z" },
  { label: "المشاهدة لاحقاً", href: "/playlists", d: "M12 8v5l4 2M12 2a10 10 0 100 20 10 10 0 000-20z" },
  { label: "قوائم التشغيل", href: "/playlists", d: "M3 10h11v2H3zm0-4h11v2H3zm0 8h7v2H3zm13-2v8l6-4z" },
  { label: "فيديوهات أعجبتني", href: "/liked", d: "M1 21h4V9H1zm22-11a2 2 0 00-2-2h-6.31l.95-4.57A2 2 0 0012 2L7 9v12h11a2 2 0 001.8-1.1l3-7a2 2 0 00.2-.9z" },
  { label: "الرائج", href: "/", d: "M3.5 18.5l6-6 4 4L22 6.9 20.6 5.5l-7.1 8-4-4L2 16z" },
  { label: "الإعدادات", href: "/settings", d: "M19.14 12.94a7.49 7.49 0 000-1.88l2-1.56-2-3.46-2.39.96a7.03 7.03 0 00-1.62-.94l-.36-2.54h-4l-.36 2.54c-.58.23-1.12.55-1.62.94l-2.39-.96-2 3.46 2 1.56a7.49 7.49 0 000 1.88l-2 1.56 2 3.46 2.39-.96c.5.39 1.04.71 1.62.94l.36 2.54h4l.36-2.54c.58-.23 1.12-.55 1.62-.94l2.39.96 2-3.46zM12 15.5A3.5 3.5 0 1115.5 12 3.5 3.5 0 0112 15.5z" },
  { label: "عن RAGUCCI TUBE", href: "/about", d: "M11 7h2v2h-2zm0 4h2v6h-2zm1-9a10 10 0 100 20 10 10 0 000-20z" },
];

export default function Sidebar() {
  const path = usePathname();
  return (
    <nav className="side">
      <div className="grp">
        {items.map((it, i) => {
          const on = it.href === "/" ? path === "/" : path.startsWith(it.href);
          return (
            <Link key={it.label + i} className={"nav" + (on ? " on" : "")} href={it.href}>
              <svg viewBox="0 0 24 24"><path d={it.d} /></svg>
              {it.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
