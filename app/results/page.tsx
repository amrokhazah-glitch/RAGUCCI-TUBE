import { getProvider } from "@/lib/video/provider";
import VideoCard from "@/components/VideoCard";
import type { Video } from "@/lib/video/types";

export default async function Results({ searchParams }: { searchParams: { q?: string } }) {
  const q = (searchParams.q || "").trim();
  const provider = getProvider();
  let vids: Video[] = [];
  if (q) { try { vids = await provider.search(q); } catch {} }

  return (
    <>
      <div className="sec-h"><h2>نتائج البحث: {q || "—"}</h2></div>
      {vids.length === 0 ? (
        <p style={{ color: "var(--muted)", padding: "20px 2px" }}>
          {q ? "ما في نتائج (أو مصدر الفيديو لسا غير مربوط)." : "اكتب كلمة بالبحث."}
        </p>
      ) : (
        <div className="grid">{vids.map((v) => <VideoCard key={v.id} v={v} />)}</div>
      )}
    </>
  );
}
