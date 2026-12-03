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

      <div className="sec-h"><h2>الأحدث من قنواتك</h2></div>
      {feed.length === 0 ? (
        <p className="muted" style={{ padding: "16px 2px" }}>ما لقينا فيديوهات جديدة من اشتراكاتك.</p>
      ) : (
        <div className="grid">{feed.map((v) => <VideoCard key={v.id} v={v} />)}</div>
      )}
    </>
  );
}
