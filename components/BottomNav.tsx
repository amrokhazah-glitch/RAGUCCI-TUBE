"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { label: "الرئيسية", href: "/", d: "M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" },
  { label: "Shorts", href: "/shorts", d: "M10 9.3l5 2.7-5 2.7zM12 2a10 10 0 100 20 10 10 0 000-20z" },
  { label: "اشتراكات", href: "/subscriptions", d: "M20 8H4V6h16zm2 4v8a2 2 0 01-2 2H4a2 2 0 01-2-2v-8a2 2 0 012-2h16a2 2 0 012 2zm-6 4l-6-3.27v6.53z" },
  { label: "المكتبة", href: "/profile", d: "M13 3a9 9 0 00-9 9H1l4 4 4-4H6a7 7 0 117 7v2a9 9 0 000-18z" },
];

export default function BottomNav() {
  const path = usePathname();
  return (
    <nav className="bottom">
      {items.map((it) => {
        const on = it.href === "/" ? path === "/" : path.startsWith(it.href);
        return (
          <Link key={it.label} className={"bn" + (on ? " on" : "")} href={it.href}>
            <svg viewBox="0 0 24 24"><path d={it.d} /></svg>
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}
