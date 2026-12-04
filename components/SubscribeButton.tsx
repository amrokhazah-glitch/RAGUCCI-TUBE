"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";

export default function SubscribeButton({ channelId }: { channelId: string }) {
  const [subbed, setSubbed] = useState(false);
  const [subId, setSubId] = useState<string | undefined>(undefined);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch(`/api/yt/sub?channelId=${channelId}`)
      .then((r) => r.json())
      .then((d) => { setSubbed(!!d.subscribed); setSubId(d.subId); })
      .catch(() => {});
  }, [channelId]);

  async function toggle() {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/yt/sub", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ channelId, action: subbed ? "unsubscribe" : "subscribe", subId }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.ok) {
        if (subbed) { setSubbed(false); setSubId(undefined); }
        else { setSubbed(true); setSubId(d.subId); }
      } else if (d.signedIn === false || d.stale) {
        signIn("google");
      }
    } catch {
      // leave state as-is
    } finally {
      setBusy(false);
    }
  }

  return (
    <button className={"chan-subscribe" + (subbed ? " subbed" : "")} onClick={toggle} disabled={busy}>
      {subbed ? "مشترك ✓" : "اشتراك"}
    </button>
  );
}
