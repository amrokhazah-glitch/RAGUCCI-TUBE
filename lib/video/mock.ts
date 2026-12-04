import type { Video, VideoDetail, VideoProvider, Comment, Channel } from "./types";

const COMMENTS = [
  "فيديو رائع! استمر 🔥",
  "شكراً على المحتوى المفيد",
  "أفضل قناة أتابعها",
  "جودة التصوير ممتازة 👌",
  "بانتظار الجزء الثاني",
  "محتوى محترم جداً",
  "أول تعليق 😄",
  "الله يعطيك العافية",
];
const NAMES = ["Amro", "سارة", "Khaled", "ليان", "Omar", "RAGUCCI Fan", "نور", "Ziad"];

const TITLES = [
  "أقوى اللحظات في المباراة النهائية",
  "جولة في أجمل مدن العالم 2026",
  "شرح كامل للمبتدئين خطوة بخطوة",
  "ريمكس هادئ للاسترخاء والدراسة",
  "مراجعة أحدث الأجهزة التقنية",
  "وصفة سريعة ولذيذة بـ 10 دقائق",
  "تحدّي 24 ساعة داخل اللعبة",
  "أسرار لا تعرفها عن الفضاء",
  "أفضل اللقطات المضحكة لهذا الأسبوع",
  "دمشق القديمة كما لم ترها من قبل",
  "ملخّص أهم أخبار اليوم",
  "رحلة طبخ على الحطب في الطبيعة",
];
const CHAN = ["RAGUCCI Media", "Pro Gaming", "عالم التقنية", "Music Lounge", "Street Food", "Sports Zone", "Explore", "Daily News"];
const pick = <T,>(a: T[], i: number) => a[i % a.length];

function make(i: number): Video {
  return {
    id: "mock" + i,
    title: pick(TITLES, i * 3 + 1),
    channelTitle: pick(CHAN, i * 2),
    thumbnail: "",
    durationText: (2 + (i % 38)) + ":" + String(10 + (i % 49)).padStart(2, "0"),
    viewsText: (1 + (i % 9)) + "." + (i % 9) + " مليون مشاهدة",
    publishedText: pick(["قبل يوم", "قبل 3 أيام", "قبل أسبوع", "قبل شهر"], i),
  };
}

const list = (n: number, seed = 0): Video[] => Array.from({ length: n }, (_, i) => make(i + seed));

export const mockProvider: VideoProvider = {
  playable: false,
  async trending() { return list(16); },
  async search() { return list(16, 5); },
  async related() { return list(10, 9); },
  async channel(id): Promise<Channel> {
    return {
      id,
      title: pick(CHAN, 0),
      description: "قناة تجريبية لعرض شكل RAGUCCI TUBE. تظهر القنوات الحقيقية بعد ربط مصدر الفيديو الرسمي.",
      subsText: "1.2 مليون مشترك",
      videoCountText: "320 فيديو",
    };
  },
  async channelVideos() { return list(12, 3); },
  async video(id) {
    const base = make(1);
    const detail: VideoDetail = { ...base, id, description: "هذا محتوى تجريبي لعرض شكل RAGUCCI TUBE. تظهر الفيديوهات الحقيقية بعد ربط مصدر الفيديو الرسمي." };
    return detail;
  },
  async comments() {
    const out: Comment[] = [];
    for (let i = 0; i < 8; i++) {
      out.push({
        id: "c" + i,
        author: pick(NAMES, i * 3 + 1),
        text: pick(COMMENTS, i * 2),
        likesText: String((i * 7 + 3) % 50),
        publishedText: pick(["قبل ساعة", "قبل يوم", "قبل أسبوع"], i),
      });
    }
    return out;
  },
};
