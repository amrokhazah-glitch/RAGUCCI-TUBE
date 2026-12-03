"use client";
import { useState } from "react";

function Toggle({ on, set }: { on: boolean; set: (v: boolean) => void }) {
  return <div className={"toggle" + (on ? " on" : "")} onClick={() => set(!on)}><i /></div>;
}

export default function Settings() {
  const [dark, setDark] = useState(true);
  const [autoplay, setAutoplay] = useState(true);
  const [notif, setNotif] = useState(true);
  const [history, setHistory] = useState(true);
  const [dataSaver, setDataSaver] = useState(false);
  const [adBlock, setAdBlock] = useState(true);

  return (
    <div className="settings">
      <h1 className="ptitle">الإعدادات</h1>

      <div className="setsec">
        <h3>الحساب</h3>
        <div className="setrow"><div><div className="lab">تسجيل الدخول</div><div className="sub">ادخل لحفظ تفضيلاتك عبر الأجهزة</div></div><span className="selval">غير مسجّل</span></div>
      </div>

      <div className="setsec">
        <h3>المظهر</h3>
        <div className="setrow"><div className="lab">الوضع الليلي</div><Toggle on={dark} set={setDark} /></div>
        <div className="setrow"><div className="lab">اللغة</div><span className="selval">العربية ›</span></div>
      </div>

      <div className="setsec">
        <h3>التشغيل</h3>
        <div className="setrow"><div className="lab">جودة الفيديو</div><span className="selval">تلقائي ›</span></div>
        <div className="setrow"><div><div className="lab">التشغيل التلقائي</div><div className="sub">شغّل الفيديو التالي تلقائياً</div></div><Toggle on={autoplay} set={setAutoplay} /></div>
        <div className="setrow"><div><div className="lab">موفّر البيانات</div><div className="sub">جودة أقل لتوفير الإنترنت</div></div><Toggle on={dataSaver} set={setDataSaver} /></div>
      </div>

      <div className="setsec">
        <h3>الخصوصية والحماية</h3>
        <div className="setrow"><div><div className="lab">RAGUCCI Clean — حماية الإعلانات والتتبّع</div><div className="sub">حجب الإعلانات والمتتبّعات على محتوانا</div></div><Toggle on={adBlock} set={setAdBlock} /></div>
        <div className="setrow"><div className="lab">حفظ سجل المشاهدة</div><Toggle on={history} set={setHistory} /></div>
        <div className="setrow"><div className="lab">الإشعارات</div><Toggle on={notif} set={setNotif} /></div>
      </div>

      <div className="setsec">
        <h3>حول</h3>
        <div className="setrow"><div className="lab">عن RAGUCCI TUBE</div><span className="selval">›</span></div>
        <div className="setrow"><div className="lab">شروط الاستخدام</div><span className="selval">›</span></div>
        <div className="setrow"><div className="lab">سياسة الخصوصية</div><span className="selval">›</span></div>
        <div className="setrow"><div className="lab">الإصدار</div><span className="selval">1.0</span></div>
      </div>
    </div>
  );
}
