const NOTIFS = [
  { t: "فيديو جديد من RAGUCCI Media", s: "قبل ساعة" },
  { t: "قناة عالم التقنية نشرت فيديو", s: "قبل 3 ساعات" },
  { t: "تحديث جديد في RAGUCCI TUBE", s: "قبل يوم" },
];

export default function Notifications() {
  return (
    <div style={{ maxWidth: 680, margin: "0 auto" }}>
      <h1 className="ptitle">الإشعارات</h1>
      {NOTIFS.map((n, i) => (
        <div key={i} className="setrow" style={{ borderTop: "1px solid var(--line)", gap: 12 }}>
          <div className="avatar" style={{ width: 40, height: 40 }} />
          <div style={{ flex: 1 }}>
            <div className="lab">{n.t}</div>
            <div className="sub">{n.s}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
