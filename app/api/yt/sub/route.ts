import { NextResponse } from "next/server";
import { getAccessToken } from "@/lib/yt-token";

export const dynamic = "force-dynamic";

const API = "https://www.googleapis.com/youtube/v3/subscriptions";

// Is the signed-in user subscribed to this channel? Returns the subscription id if so.
async function findSub(token: string, channelId: string): Promise<string | undefined> {
  const r = await fetch(`${API}?part=id&mine=true&forChannelId=${channelId}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!r.ok) return undefined;
  const d = await r.json();
  return d.items?.[0]?.id;
}

export async function GET(req: Request) {
  const channelId = new URL(req.url).searchParams.get("channelId");
  const token = await getAccessToken();
  if (!token) return NextResponse.json({ signedIn: false, subscribed: false });
  if (!channelId) return NextResponse.json({ signedIn: true, subscribed: false });

  const r = await fetch(`${API}?part=id&mine=true&forChannelId=${channelId}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!r.ok) {
    return NextResponse.json({ signedIn: true, subscribed: false, stale: r.status === 401 || r.status === 403 });
  }
  const d = await r.json();
  const subId = d.items?.[0]?.id;
  return NextResponse.json({ signedIn: true, subscribed: !!subId, subId });
}

export async function POST(req: Request) {
  const { channelId, action, subId } = await req.json().catch(() => ({}));
  if (!channelId || !["subscribe", "unsubscribe"].includes(action)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const token = await getAccessToken();
  if (!token) return NextResponse.json({ ok: false, signedIn: false }, { status: 401 });

  if (action === "subscribe") {
    const r = await fetch(`${API}?part=snippet`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({ snippet: { resourceId: { kind: "youtube#channel", channelId } } }),
    });
    if (!r.ok) {
      // Already subscribed is fine; anything else is an error worth surfacing.
      const txt = await r.text();
      const already = txt.includes("subscriptionDuplicate");
      if (already) return NextResponse.json({ ok: true, subId: await findSub(token, channelId) });
      return NextResponse.json({ ok: false, stale: r.status === 401 || r.status === 403 }, { status: r.status });
    }
    const d = await r.json();
    return NextResponse.json({ ok: true, subId: d.id });
  }

  // unsubscribe
  const id = subId || (await findSub(token, channelId));
  if (!id) return NextResponse.json({ ok: true }); // nothing to delete
  const r = await fetch(`${API}?id=${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!r.ok && r.status !== 404) {
    return NextResponse.json({ ok: false, stale: r.status === 401 || r.status === 403 }, { status: r.status });
  }
  return NextResponse.json({ ok: true });
}
