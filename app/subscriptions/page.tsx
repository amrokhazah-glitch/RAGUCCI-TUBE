import { getProvider } from "@/lib/video/provider";
import VideoCard from "@/components/VideoCard";
import type { Video } from "@/lib/video/types";

const CHANNELS = ["RAGUCCI Media", "Pro Gaming", "عالم التقنية", "Music Lounge", "Street Food", "Sports Zone", "Explore", "Daily News"];

export default async function Subscriptions() {
  const provider = getProvider();
  let vids: Video[] = [];
  try { vids = await provider.trending(); } catch {}
  return (
    <>
      <h1 className="ptitle">الاشتراكات</h1>
      <div className="chans">
        {CHANNELS.map((c) => (
          <div key={c} className="chan"><div className="ca" /><div className="cnm">{c}</div></div>
        ))}
      </div>
      <div className="sec-h"><h2>آخر الفيديوهات</h2></div>
      <div className="grid">{vids.map((v) => <VideoCard key={v.id} v={v} />)}</div>
    </>
  );
}
