import { getProvider } from "@/lib/video/provider";
import VideoCard from "@/components/VideoCard";
import type { Video } from "@/lib/video/types";

const TABS = ["سجل المشاهدة", "المشاهدة لاحقاً", "قوائم التشغيل", "أعجبتني"];

export default async function Profile() {
  const provider = getProvider();
  let vids: Video[] = [];
  try { vids = await provider.trending(); } catch {}

  return (
    <>
      <div className="phead">
        <div className="pav" />
        <div>
          <div className="pn">MR.RAGUCCI</div>
          <div className="pe">سجّل دخولك لحفظ سجلّك وقوائمك عبر الأجهزة</div>
        </div>
      </div>
      <div className="ptabs">
        {TABS.map((t, i) => <div key={t} className={"ptab" + (i === 0 ? " on" : "")}>{t}</div>)}
      </div>
      <div className="grid">{vids.map((v) => <VideoCard key={v.id} v={v} />)}</div>
    </>
  );
}
