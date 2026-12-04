"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";

type Rating = "like" | "dislike" | "none";

const LIKE = "M1 21h4V9H1zm22-11a2 2 0 00-2-2h-6.31l.95-4.57A2 2 0 0012 2L7 9v12h11a2 2 0 001.8-1.1l3-7a2 2 0 00.2-.9z";
const DISLIKE = "M23 3h-4v12h4zM1 14a2 2 0 002 2h6.31l-.95 4.57A2 2 0 0012 22l5-7V3H6a2 2 0 00-1.8 1.1l-3 7A2 2 0 001 12z";
const SHARE = "M18 16a3 3 0 00-2.4 1.2l-7-4a3 3 0 000-2.4l7-4A3 3 0 1015 5l-7 4a3 3 0 100 6l7 4a3 3 0 103-3z";
const SAVE = "M17 3H7a2 2 0 00-2 2v16l7-3 7 3V5a2 2 0 00-2-2z";

export default function WatchActions({ videoId, title }: { videoId: string; title: string }) {
  const [rating, setRating] = useState<Rating>("none");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch(`/api/yt/rating?id=${videoId}`)
      .then((r) => r.json())
      .then((d) => setRating(d.rating || "none"))
      .catch(() => {});
  }, [videoId]);

  async function rate(next: Rating) {
    if (busy) return;
    const target: Rating = rating === next ? "none" : next;
    const prev = rating;
    setRating(target); // optimistic
    setBusy(true);
    try {
      const res = await fetch("/api/yt/like", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: videoId, rating: target }),
      });
      if (!res.ok) {
        setRating(prev);
        const d = await res.json().catch(() => ({}));
        if (d.signedIn === false || d.stale) signIn("google");
      }
    } catch {
      setRating(prev);
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    const url = `${location.origin}/watch/${videoId}`;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        alert("تم نسخ الرابط");
      }
    } catch {}
  }

  return (
    <div className="actions">
      <button className={"act" + (rating === "like" ? " on" : "")} onClick={() => rate("like")}>
        <svg viewBox="0 0 24 24"><path d={LIKE} /></svg>أعجبني
      </button>
      <button className={"act" + (rating === "dislike" ? " on" : "")} onClick={() => rate("dislike")}>
        <svg viewBox="0 0 24 24"><path d={DISLIKE} /></svg>لم يعجبني
      </button>
      <button className="act" onClick={share}>
        <svg viewBox="0 0 24 24"><path d={SHARE} /></svg>مشاركة
      </button>
      <button className="act">
        <svg viewBox="0 0 24 24"><path d={SAVE} /></svg>حفظ
      </button>
    </div>
  );
}
