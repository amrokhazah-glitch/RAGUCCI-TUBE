"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function SearchPage() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [sugs, setSugs] = useState<string[]>([]);

  useEffect(() => { inputRef.current?.focus(); }, []);

  useEffect(() => {
    const term = q.trim();
    if (!term) { setSugs([]); return; }
    const id = setTimeout(() => {
      fetch(`/api/suggest?q=${encodeURIComponent(term)}`)
        .then((r) => r.json())
        .then((d) => setSugs(d.suggestions || []))
        .catch(() => {});
    }, 180);
    return () => clearTimeout(id);
  }, [q]);

  const go = (term: string) => {
    const t = term.trim();
    if (!t) return;
    router.push(`/results?q=${encodeURIComponent(t)}`);
  };

  return (
    <div className="searchpage">
      <form
        className="searchbar"
        onSubmit={(e) => { e.preventDefault(); go(q); }}
      >
        <button type="button" className="icbtn" aria-label="رجوع" onClick={() => router.back()}>
          <svg className="ic" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <div className="searchbox">
          <svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 10-.7.7l.27.28v.79l5 4.99L20.49 19zm-6 0A4.5 4.5 0 1114 9.5 4.5 4.5 0 019.5 14z" /></svg>
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="ابحث في RAGUCCI TUBE"
            autoComplete="off"
            enterKeyHint="search"
          />
          {q && <button type="button" className="searchx" aria-label="مسح" onClick={() => { setQ(""); inputRef.current?.focus(); }}>✕</button>}
        </div>
      </form>

      <div className="sugs">
        {sugs.map((s) => (
          <button key={s} className="sug" onClick={() => go(s)}>
            <svg viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 10-.7.7l.27.28v.79l5 4.99L20.49 19zm-6 0A4.5 4.5 0 1114 9.5 4.5 4.5 0 019.5 14z" /></svg>
            <span>{s}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
