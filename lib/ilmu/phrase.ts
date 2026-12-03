// Alert line + "Kenapa?" phrasing. Server-only. Spec: docs/03 §9 (alert/explain prompts), §10 (templates).
// Code decides every number; ILMU (mini model) only rephrases. Every output passes guard(); otherwise the template is used.
import { callIlmu, logIlmu, M } from "@/lib/ilmu/client";
import { guard } from "@/lib/ilmu/guard";
import { LEVEL_LABEL, type EscalationReason, type Level } from "@/lib/risk";

export type Lang = "ms" | "en";
export type Phrased = { text: string; source: "ilmu" | "template" };

/** Everything a phrase may mention. Numbers outside these values are rejected by the guard. */
export type PhraseFacts = {
  level: Level | null; // null = cannot confirm current risk (data too old or missing)
  hiC: number | null;
  tempC: number | null;
  rhPct: number | null;
  escalationReason: EscalationReason | null;
  restStart: string | null; // "HH:MM"
  restEnd: string | null;
  lossRM: number | null; // expected earnings lost in the rest block; null without earnings data
  spotName: string | null;
};

export const ALERT_MAX_CHARS = 140;

const rm = (x: number) => `RM${x.toFixed(2)}`;
const r = (x: number) => String(Math.round(x));

export function alertTemplate(f: PhraseFacts, lang: Lang): string {
  const ms = lang === "ms";
  switch (f.level) {
    case null:
      return ms
        ? "Tidak dapat sahkan risiko haba semasa. Data cuaca tiada atau terlalu lama."
        : "Cannot confirm current heat risk. Weather data is missing or too old.";
    case "low":
      return ms ? "Risiko haba rendah. Minum air setiap jam." : "Heat risk low. Sip water every hour.";
    case "caution":
      return ms
        ? "Panas meningkat. Minum air kerap, rehat di teduh antara order."
        : "Heat building. Drink often; shade between orders.";
    case "very_high":
      return ms
        ? "BAHAYA EKSTREM. Berhenti kerja luar jika boleh. Cari teduh sekarang."
        : "VERY HIGH. Stop outdoor work if you can. Get to shade now.";
    case "high": {
      if (!f.restStart) return ms ? "BAHAYA. Cari teduh dan minum air sekarang." : "HIGH RISK. Get to shade and drink now.";
      const spot = f.spotName ?? (ms ? "tempat teduh" : "a shady spot");
      const head = ms ? `BAHAYA. Rehat ${f.restStart} di ${spot}.` : `HIGH RISK. Rest at ${f.restStart} at ${spot}.`;
      if (f.lossRM === null) return `${head} ${ms ? "Minum air sekarang." : "Drink now."}`;
      return `${head} ${ms ? `Rugi lebih kurang ${rm(f.lossRM)} sahaja.` : `You lose about ${rm(f.lossRM)} only.`}`;
    }
  }
}

const ESCALATION: Record<EscalationReason, Record<Lang, string>> = {
  strong_sun: { ms: "Matahari terik menaikkan tahap satu langkah.", en: "Strong sun raises the level one step." },
  new_worker: { ms: "Anda baru bekerja, jadi tahap dinaikkan satu langkah.", en: "You are new on the job, so the level is one step higher." },
  sun_and_new_worker: {
    ms: "Matahari terik dan anda baru bekerja, jadi tahap dinaikkan satu langkah.",
    en: "Strong sun and being new on the job raise the level one step.",
  },
};

export function explainTemplate(f: PhraseFacts, lang: Lang): string {
  const ms = lang === "ms";
  if (f.level === null) {
    return ms
      ? "Data cuaca tiada atau terlalu lama, jadi TEDUH tidak dapat sahkan tahap risiko sekarang. Rehat di teduh dan minum air jika rasa panas."
      : "Weather data is missing or too old, so TEDUH cannot confirm the risk level now. Rest in shade and drink water if you feel hot.";
  }
  const label = LEVEL_LABEL[f.level][lang];
  const parts: string[] = [];
  if (f.tempC !== null && f.rhPct !== null && f.hiC !== null) {
    parts.push(
      ms
        ? `Suhu ${r(f.tempC)}°C dengan kelembapan ${r(f.rhPct)}% terasa seperti ${r(f.hiC)}°C, tahap ${label}.`
        : `${r(f.tempC)}°C with ${r(f.rhPct)}% humidity feels like ${r(f.hiC)}°C, level ${label}.`,
    );
  } else parts.push(ms ? `Tahap ${label}.` : `Level ${label}.`);
  if (f.escalationReason) parts.push(ESCALATION[f.escalationReason][lang]);
  if (f.restStart && f.restEnd) {
    const slot = `${f.restStart}–${f.restEnd}`;
    if (f.lossRM !== null) {
      parts.push(
        ms
          ? `Rehat ${slot} dipilih kerana jualan anda paling rendah dalam waktu panas itu, rugi lebih kurang ${rm(f.lossRM)}.`
          : `Rest ${slot} was chosen because your sales are lowest in that hot window, a loss of about ${rm(f.lossRM)}.`,
      );
    } else {
      parts.push(
        ms
          ? `Rehat ${slot} dipilih pada waktu paling panas kerana belum ada data pendapatan.`
          : `Rest ${slot} was chosen at the hottest time because there is no earnings data yet.`,
      );
    }
  }
  return parts.join(" ");
}

/** Last resort if a template ever failed the guard: the level label alone has no numbers. */
function guarded(text: string, f: PhraseFacts, lang: Lang): string {
  if (guard(text, f).ok) return text;
  return f.level ? LEVEL_LABEL[f.level][lang] : lang === "ms" ? "Tidak dapat sahkan risiko." : "Cannot confirm risk.";
}

const LANG_NAME: Record<Lang, string> = { ms: "Bahasa Melayu (casual rider tone)", en: "simple English" };
const RULES =
  "Input is JSON. Use ONLY numbers that appear in the input; never add, round differently or invent any number. " +
  'Write money as "lebih kurang RMx.xx" in Malay or "about RMx.xx" in English. ' +
  'Never say the rider is safe, "selamat", "no risk" or "tiada risiko". No medical advice. Reply with the text only.';
const PROMPT = {
  alert: (lang: Lang) =>
    `You write one heat alert line for a Malaysian delivery rider in ${LANG_NAME[lang]}, at most ${ALERT_MAX_CHARS} characters. ${RULES}`,
  explain: (lang: Lang) =>
    `You explain in ${LANG_NAME[lang]}, in 2-3 short sentences, why this heat level and this rest time were chosen. ${RULES}`,
} as const;

async function phrase(kind: "alert" | "explain", f: PhraseFacts, lang: Lang, template: string): Promise<Phrased> {
  const fallback: Phrased = { text: guarded(template, f, lang), source: "template" };
  if (f.level === null) return fallback; // nothing for ILMU to phrase when the risk cannot be confirmed
  const feature = `phrase_${kind}`;
  const res = await callIlmu(feature, M.mini, (c) =>
    c.chat.completions.create({
      model: M.mini,
      temperature: 0.3,
      max_tokens: kind === "alert" ? 80 : 160,
      messages: [
        { role: "system", content: PROMPT[kind](lang) },
        { role: "user", content: JSON.stringify(f) },
      ],
    }),
  );
  if (!res.ok) return fallback;
  const text = res.value.choices[0]?.message?.content?.trim() ?? "";
  const g = guard(text, f);
  const tooLong = kind === "alert" && text.length > ALERT_MAX_CHARS;
  if (!g.ok || tooLong) {
    await logIlmu({ feature, model: M.mini, latency_ms: res.latency_ms, fallback: true, guard_reason: g.ok ? "too_long" : g.reason, lang });
    return fallback;
  }
  return { text, source: "ilmu" };
}

export function phraseAlert(f: PhraseFacts, lang: Lang): Promise<Phrased> {
  return phrase("alert", f, lang, alertTemplate(f, lang));
}

export function phraseExplain(f: PhraseFacts, lang: Lang): Promise<Phrased> {
  return phrase("explain", f, lang, explainTemplate(f, lang));
}
