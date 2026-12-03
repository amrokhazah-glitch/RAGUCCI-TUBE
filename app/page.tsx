import { getProvider } from "@/lib/video/provider";
import VideoCard from "@/components/VideoCard";
import type { Video } from "@/lib/video/types";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { fetchSubscriptionFeed } from "@/lib/youtube-user";

export const dynamic = "force-dynamic";

const CHIPS = ["الكل", "موسيقى", "رياضة", "ألعاب", "أخبار", "أفلام", "تعليم", "بودكاست", "تقنية", "مباشر"];

export default async function Home() {
  const provider = getProvider();
  const session = await getServerSession(authOptions);
  const token = (session as unknown as { accessToken?: string })?.accessToken;

  const [personal, trending] = await Promise.all([
    token ? fetchSubscriptionFeed(token).catch(() => []) : Promise.resolve<Video[]>([]),
    provider.trending().catch(() => [] as Video[]),
  ]);

  const main = personal.length ? personal : trending;
  const shorts = trending.slice(0, 10);

  return (
    <>
      <div className="chips">
        {CHIPS.map((c, i) => <div key={c} className={"chip" + (i === 0 ? " on" : "")}>{c}</div>)}
      </div>

      <div className="sec-h"><h2>مقترحة لك</h2></div>
      <div className="grid">{main.map((v) => <VideoCard key={v.id} v={v} />)}</div>

      <div className="sec-h"><h2>RAGUCCI Shorts</h2><span className="tag">قصيرة</span></div>
      <div className="shorts">
        {shorts.map((v) => (
          <a key={"s" + v.id} className="short" href={`/watch/${v.id}`}>
            <div className="sv">{v.thumbnail ? <img src={v.thumbnail} alt="" loading="lazy" referrerPolicy="no-referrer" /> : null}</div>
            <div className="st">{v.title}</div>
            <div className="sc">{v.channelTitle}</div>
          </a>
        ))}
      </div>

      {personal.length > 0 && (
        <>
          <div className="sec-h"><h2>الرائج الآن</h2></div>
          <div className="grid">{trending.map((v) => <VideoCard key={"t" + v.id} v={v} />)}</div>
        </>
      )}
    </>
  );
}
