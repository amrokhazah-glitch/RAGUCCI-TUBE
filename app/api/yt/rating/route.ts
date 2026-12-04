import { NextResponse } from "next/server";
import { getAccessToken } from "@/lib/yt-token";

export const dynamic = "force-dynamic";

// Current like/dislike state of a video for the signed-in user.
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id");
  const token = await getAccessToken();
  if (!token) return NextResponse.json({ signedIn: false, rating: "none" });
  if (!id) return NextResponse.json({ signedIn: true, rating: "none" });

  const r = await fetch(`https://www.googleapis.com/youtube/v3/videos/getRating?id=${id}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!r.ok) {
    return NextResponse.json({ signedIn: true, rating: "none", stale: r.status === 401 || r.status === 403 });
  }
  const d = await r.json();
  return NextResponse.json({ signedIn: true, rating: d.items?.[0]?.rating || "none" });
}
