const PLAYLISTS = [
  { name: "المشاهدة لاحقاً", count: 24 },
  { name: "موسيقى مفضّلة", count: 58 },
  { name: "أفلام ومسلسلات", count: 12 },
  { name: "تعليم وتطوير", count: 31 },
  { name: "رياضة", count: 9 },
  { name: "ألعاب", count: 17 },
];

export default function Playlists() {
  return (
    <>
      <h1 className="ptitle">قوائم التشغيل</h1>
      <div className="plgrid">
        {PLAYLISTS.map((p) => (
          <div key={p.name} className="plcard">
            <div className="pc"><div className="cnt">{p.count} فيديو</div></div>
            <div className="pt">{p.name}</div>
            <div className="psub">قائمة تشغيل · {p.count} فيديو</div>
          </div>
        ))}
      </div>
    </>
  );
}
