"use client";
import Link from "next/link";
import { useState } from "react";
import type { PrefLang } from "@/lib/prefs";

const COPY: Record<PrefLang, { title: string; points: string[]; back: string }> = {
  ms: {
    title: "Privasi & Had TEDUH",
    points: [
      "Tiada nama, nombor telefon, nombor IC atau akaun bank diminta.",
      "Tangkapan skrin pendapatan diproses dalam memori sahaja dan tidak pernah disimpan.",
      "Jawapan senarai semak kesihatan tidak disimpan di mana-mana pelayan.",
      "Koordinat GPS dibundarkan kepada ~1 km (0.01 darjah) untuk cuaca dan tempat teduh.",
      "Rekod peristiwa dipadam automatik selepas 30 hari, atau bila-bila masa melalui Tetapan → Padam data saya.",
      "TEDUH bukan peranti perubatan. Jika rasa tidak sihat, hubungi 999 segera.",
    ],
    back: "Kembali ke Hari Ini",
  },
  en: {
    title: "Privacy & Limits",
    points: [
      "No name, phone number, IC or bank account is collected.",
      "Earnings screenshots are read in memory and never stored on disk or database.",
      "Unwell checklist answers stay in memory only and are never saved.",
      "Location is rounded to ~1 km (0.01 deg) for weather and nearby shade spots.",
      "Event logs expire after 30 days, or immediately via Settings → Delete my data.",
      "TEDUH is not a medical device. If you feel unwell, call 999 immediately.",
    ],
    back: "Back to Today",
  },
  zh: {
    title: "隐私与使用限制 (needsNativeReview)",
    points: [
      "不收集姓名、电话号码、身份证或银行资料。",
      "收入截图仅在内存中识别，绝不保存图片。",
      "健康检查清单答案仅留在本地内存中，从不上传。",
      "位置四舍五入至约 1 公里范围用于天气与遮荫点查询。",
      "可随时在设置中点击「删除我的数据」清除全部记录。",
      "TEDUH 不是医疗设备。如感不适请立即拨打 999。",
    ],
    back: "返回今日",
  },
  ta: {
    title: "தனியுரிமை & வரம்புகள் (needsNativeReview)",
    points: [
      "பெயர், தொலைபேசி எண், அடையாள அட்டை அல்லது வங்கி விவரம் சேகரிக்கப்படாது.",
      "வருமானப் படங்கள் சேமிக்கப்படுவதில்லை.",
      "உடல்நலக் கேள்வி பதில்கள் சேமிக்கப்படுவதில்லை.",
      "TEDUH மருத்துவக் கருவி அல்ல. அவசரத்திற்கு 999 அழைக்கவும்.",
    ],
    back: "முகப்புக்குத் திரும்பு",
  },
};

export default function PrivasiPage() {
  const [lang, setLang] = useState<PrefLang>("ms");
  const c = COPY[lang];
  return (
    <main className="mx-auto min-h-dvh w-full max-w-[480px] px-4 py-6">
      <div className="flex gap-1.5">
        {(["ms", "en", "zh", "ta"] as const).map((l) => (
          <button key={l} type="button" onClick={() => setLang(l)} className={`min-h-10 flex-1 rounded-[12px] border text-[13px] font-bold ${lang === l ? "border-teduh bg-teduh-soft text-teduh" : "border-line bg-surface"}`}>
            {l.toUpperCase()}
          </button>
        ))}
      </div>
      <div className="mt-4 rounded-[22px] bg-surface p-5">
        <h1 className="font-[family-name:var(--font-display)] text-[24px]">{c.title}</h1>
        <ul className="mt-4 list-disc space-y-2.5 pl-5 text-[15px] leading-snug text-ink">
          {c.points.map((p) => <li key={p}>{p}</li>)}
        </ul>
      </div>
      <Link href="/" className="mt-4 flex min-h-12 items-center justify-center rounded-[14px] bg-teduh font-bold text-white">{c.back}</Link>
    </main>
  );
}
