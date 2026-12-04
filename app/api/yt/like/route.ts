import { NextResponse } from "next/server";
import { getAccessToken } from "@/lib/yt-token";

export const dynamic = "force-dynamic";

// Like / dislike / clear a video on the signed-in user's own YouTube account.
export async function POST(req: Request) {
  const { id, rating } = await req.json().catch(() => ({}));
  if (!id || !["like", "dislike", "none"].includes(rating)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const token = await getAccessToken();
  if (!token) return NextResponse.json({ ok: false, signedIn: false }, { status: 401 });

  const r = await fetch(`https://www.googleapis.com/youtube/v3/videos/rate?id=${id}&rating=${rating}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!r.ok) {
    return NextResponse.json({ ok: false, stale: r.status === 401 || r.status === 403 }, { status: r.status });
  }
  return NextResponse.json({ ok: true });
}
