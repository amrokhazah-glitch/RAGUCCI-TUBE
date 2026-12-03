import { getProvider } from "@/lib/video/provider";
import type { Video } from "@/lib/video/types";

const A = {
  like: "M1 21h4V9H1zm22-11a2 2 0 00-2-2h-6.31l.95-4.57A2 2 0 0012 2L7 9v12h11a2 2 0 001.8-1.1l3-7a2 2 0 00.2-.9z",
  comment: "M20 2H4a2 2 0 00-2 2v18l4-4h14a2 2 0 002-2V4a2 2 0 00-2-2z",
  share: "M18 16a3 3 0 00-2.4 1.2l-7-4a3 3 0 000-2.4l7-4A3 3 0 1015 5l-7 4a3 3 0 100 6l7 4a3 3 0 103-3z",
  save: "M17 3H7a2 2 0 00-2 2v16l7-3 7 3V5a2 2 0 00-2-2z",
};

export default async function Shorts() {
  const provider = getProvider();
  let vids: Video[] = [];
  try { vids = await provider.trending(); } catch {}

  return (
    <div className="shortsfeed">
      {vids.map((v) => (
        <div key={v.id} className="shortitem">
          <div className="shortbox">
            <div className="shortacts">
              {([["like", "إعجاب"], ["comment", "تعليق"], ["share", "مشاركة"], ["save", "حفظ"]] as const).map(([k, lbl]) => (
                <div key={k} className="a"><b><svg viewBox="0 0 24 24"><path d={A[k]} /></svg></b>{lbl}</div>
              ))}
            </div>
            <div className="ov">
              <div className="st">{v.title}</div>
              <div className="sc">@{v.channelTitle}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
