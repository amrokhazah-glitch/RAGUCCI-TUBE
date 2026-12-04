import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { fetchSubscriptions, fetchSubscriptionFeed } from "@/lib/youtube-user";
import SignInPrompt from "@/components/SignInPrompt";
import VideoCard from "@/components/VideoCard";

export const dynamic = "force-dynamic";

export default async function Subscriptions() {
  const session = await getServerSession(authOptions);
  const token = (session as unknown as { accessToken?: string })?.accessToken;

  if (!token) {
    return (
      <>
        <h1 className="ptitle">الاشتراكات</h1>
        <SignInPrompt />
      </>
    );
  }

  const [channels, feed] = await Promise.all([
    fetchSubscriptions(token),
    fetchSubscriptionFeed(token),
  ]);

  // YouTube Shorts can now run up to 3 minutes, so split anything <= 180s out.
  const isShort = (sec?: number) => sec != null && sec > 0 && sec <= 180;
  const shorts = feed.filter((v) => isShort(v.durationSec)).slice(0, 12);
  const videos = feed.filter((v) => !isShort(v.durationSec));

  return (
    <>
      <h1 className="ptitle">الاشتراكات</h1>

      {channels.length > 0 && (
        <div className="chans">
          {channels.map((c) => (
            <div key={c.id} className="chan">
              <div className="ca">
                {c.thumbnail ? <img src={c.thumbnail} alt="" referrerPolicy="no-referrer" style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} /> : null}
              </div>
              <div className="cnm">{c.title}</div>
            </div>
          ))}
        </div>
      )}

      {shorts.length > 0 && (
        <>
          <div className="sec-h"><h2>شورتس من اشتراكاتك</h2><span className="tag">قصيرة</span></div>
          <div className="shorts">
            {shorts.map((v) => (
              <a key={"s" + v.id} className="short" href={`/watch/${v.id}`}>
                <div className="sv">{v.thumbnail ? <img src={v.thumbnail} alt="" loading="lazy" referrerPolicy="no-referrer" /> : null}</div>
                <div className="st">{v.title}</div>
                <div className="sc">{v.channelTitle}</div>
              </a>
            ))}
          </div>
        </>
      )}

      <div className="sec-h"><h2>الأحدث من قنواتك</h2></div>
      {videos.length === 0 ? (
        <p className="muted" style={{ padding: "16px 2px" }}>ما لقينا فيديوهات جديدة من اشتراكاتك.</p>
      ) : (
        <div className="grid">{videos.map((v) => <VideoCard key={v.id} v={v} />)}</div>
      )}
    </>
  );
}
