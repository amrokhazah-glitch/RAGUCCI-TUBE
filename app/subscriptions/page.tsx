import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { fetchSubscriptions } from "@/lib/youtube-user";
import SignInPrompt from "@/components/SignInPrompt";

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

  const channels = await fetchSubscriptions(token);

  return (
    <>
      <h1 className="ptitle">اشتراكاتك</h1>
      {channels.length === 0 ? (
        <p className="muted" style={{ padding: "16px 2px" }}>ما لقينا اشتراكات على هذا الحساب.</p>
      ) : (
        <div className="chans" style={{ flexWrap: "wrap" }}>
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
    </>
  );
}
