import { getProvider } from "@/lib/video/provider";
import VideoCard from "@/components/VideoCard";
import type { Video } from "@/lib/video/types";

const CHIPS = ["الكل", "موسيقى", "رياضة", "ألعاب", "أخبار", "أفلام", "تعليم", "بودكاست", "تقنية", "مباشر"];

export default async function Home() {
  const provider = getProvider();
  let vids: Video[] = [];
  try { vids = await provider.trending(); } catch {}
  const shorts = vids.slice(0, 10);

  return (
    <>
      <div className="chips">
        {CHIPS.map((c, i) => (
          <div key={c} className={"chip" + (i === 0 ? " on" : "")}>{c}</div>
        ))}
      </div>

      <div className="sec-h"><h2>مقترحة لك</h2></div>
      <div className="grid">
        {vids.map((v) => <VideoCard key={v.id} v={v} />)}
      </div>

      <div className="sec-h"><h2>RAGUCCI Shorts</h2><span className="tag">قصيرة</span></div>
      <div className="shorts">
        {shorts.map((v) => (
          <a key={"s" + v.id} className="short" href={`/watch/${v.id}`}>
            <div className="sv">{v.thumbnail ? <img src={v.thumbnail} alt="" loading="lazy" /> : null}</div>
            <div className="st">{v.title}</div>
            <div className="sc">{v.channelTitle}</div>
          </a>
        ))}
      </div>
    </>
  );
}
