import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Live search suggestions, same source the YouTube search box uses.
// client=firefox returns clean JSON: ["query",["suggestion1","suggestion2",...]]
export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") || "").trim();
  if (!q) return NextResponse.json({ suggestions: [] });
  try {
    const r = await fetch(
      `https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&hl=ar&q=${encodeURIComponent(q)}`,
      { cache: "no-store" }
    );
    const d = await r.json();
    const list = Array.isArray(d?.[1]) ? d[1].filter((s: unknown) => typeof s === "string").slice(0, 10) : [];
    return NextResponse.json({ suggestions: list });
  } catch {
    return NextResponse.json({ suggestions: [] });
  }
}
