import { getProvider } from "@/lib/video/provider";
import VideoCard from "@/components/VideoCard";
import type { Video } from "@/lib/video/types";

export default async function History() {
  const provider = getProvider();
  let vids: Video[] = [];
  try { vids = await provider.trending(); } catch {}
  return (
    <>
      <h1 className="ptitle">سجل المشاهدة</h1>
      <div className="grid">{vids.map((v) => <VideoCard key={v.id} v={v} />)}</div>
    </>
  );
}
