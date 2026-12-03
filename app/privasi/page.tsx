"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { PrefLang } from "@/lib/prefs";
import { usePrefs } from "@/lib/usePrefs";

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
    title: "隐私与使用限制",
    points: [
      "不收集姓名、电话号码、身份证号码或银行账户资料。",
      "收入截图仅在内存中识别，绝不保存到硬盘或数据库。",
      "健康检查清单作答仅留在本机内存中，从不上传或存储。",
      "GPS 位置仅按约 1 公里范围取整（0.01 度），用于查询天气与附近遮荫点。",
      "活动记录会在 30 天后自动清除，您也可随时在设置中点击「删除我的数据」立即清除。",
      "TEDUH 不是医疗设备。如感不适请立即拨打 999。",
    ],
    back: "返回今日",
  },
  ta: {
    title: "தனியுரிமை & வரம்புகள்",
    points: [
      "பெயர், தொலைபேசி எண், அடையாள அட்டை அல்லது வங்கி கணக்கு விவரம் சேகரிக்கப்படாது.",
      "வருமானப் படங்கள் நினைவகத்தில் மட்டுமே படிக்கப்படும்; சேமிக்கப்படாது.",
      "உடல்நலக் கேள்வி பதில்கள் நினைவகத்தில் மட்டுமே இருக்கும்; சேமிக்கப்படாது.",
      "வானிலை மற்றும் நிழல் இடங்களை அறிய இடம் ~1 கிமீ அளவிற்கு மட்டும் எடுக்கப்படும்.",
      "பதிவுகள் 30 நாட்களில் தானாக அழியும், அல்லது அமைப்புகள் → என் தரவை அழி மூலம் உடனே நீக்கலாம்.",
      "TEDUH மருத்துவக் கருவி அல்ல. உடல்நிலை சரியில்லையெனில் உடனே 999 அழைக்கவும்.",
    ],
    back: "இன்று பக்கத்திற்குத் திரும்பு",
  },
};

export default function PrivasiPage() {
  const { prefs } = usePrefs();
  const [lang, setLang] = useState<PrefLang>("ms");
  useEffect(() => {
    setLang(prefs.lang);
  }, [prefs.lang]);
  const c = COPY[lang];
  return (
    <main className="mx-auto min-h-dvh w-full max-w-[480px] px-4 py-6">
      <div className="flex gap-1.5">
        {(["ms", "en", "zh", "ta"] as const).map((l) => (
          <button key={l} type="button" onClick={() => setLang(l)} className={`min-h-12 flex-1 rounded-[12px] border text-[13px] font-bold ${lang === l ? "border-teduh bg-teduh-soft text-teduh" : "border-line bg-surface"}`}>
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
