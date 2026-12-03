import Link from "next/link";
import type { Video } from "@/lib/video/types";

export default function VideoCard({ v }: { v: Video }) {
  const sub = [v.viewsText, v.publishedText].filter(Boolean).join(" · ");
  return (
    <Link className="card" href={`/watch/${v.id}`}>
      <div className="thumb">
        {v.thumbnail ? <img src={v.thumbnail} alt="" loading="lazy" /> : null}
        {v.durationText ? <span className="dur">{v.durationText}</span> : null}
      </div>
      <div className="meta">
        <div className="avatar" />
        <div className="mt">
          <div className="t">{v.title}</div>
          <div className="c"><b>{v.channelTitle}</b>{sub ? ` · ${sub}` : ""}</div>
        </div>
      </div>
    </Link>
  );
}
