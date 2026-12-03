// Deterministic keyword router & template replies for Mod Tunggu when ILMU is unavailable or guard rejects.
import { LEVEL_LABEL } from "@/lib/risk";
import type { TodayPayload } from "@/lib/today";
import type { ToolTraceItem } from "./tools";

export type FallbackLang = "ms" | "en" | "zh" | "ta";

const SYMPTOM_RE = /\b(pening|pitam|pengsan|muntah|sakit kepala|keliru|dizzy|faint|vomit|headache|confused|nausea)\b|头晕|恶心|想吐|晕倒|மயக்கம்|வாந்தி/i;

export function detectSymptom(text: string): boolean {
  return SYMPTOM_RE.test(text);
}

export type VoiceReply = {
  text: string;
  toolTrace: ToolTraceItem[];
  guard: "pass" | "fallback";
  openUnwell: boolean;
  logged?: "rest" | "water";
  source: "ilmu" | "template";
};

export function keywordFallback(transcript: string, today: TodayPayload, lang: FallbackLang = "ms"): VoiceReply {
  const en = lang === "en";
  const q = transcript.toLowerCase();
  const r = today.risk;
  const lvl = r.level ? LEVEL_LABEL[r.level][en ? "en" : "ms"] : en ? "unknown" : "tidak pasti";
  const hi = r.hiC !== null ? `${Math.round(r.hiC)}°C` : "";

  if (detectSymptom(transcript)) {
    return {
      text: en
        ? "I am opening the unwell screen now. Call 999 if you feel dizzy or faint, and move to shade."
        : "Saya buka skrin tak sihat sekarang. Hubungi 999 jika pening teruk atau nak pengsan, dan pindah ke teduh.",
      toolTrace: [{ tool: "open_unwell", ms: 1 }],
      guard: "pass",
      openUnwell: true,
      source: "template",
    };
  }

  if (/\b(minum|air|water|drink|dahaga|thirsty)\b|喝水/i.test(q)) {
    return {
      text: en ? "Water logged. Keep sipping water and rest in shade when needed." : "Air dicatat. Teruskan minum air dan cari teduh bila panas.",
      toolTrace: [{ tool: "log_event", args: { type: "water" }, ms: 1 }],
      guard: "pass",
      openUnwell: false,
      logged: "water",
      source: "template",
    };
  }

  if (/\b(dah rehat|sudah rehat|rested)\b/i.test(q)) {
    return {
      text: en ? "Rest logged. Drink water before riding again." : "Rehat dicatat. Minum air sebelum mula menunggang semula.",
      toolTrace: [{ tool: "log_event", args: { type: "rest" }, ms: 1 }],
      guard: "pass",
      openUnwell: false,
      logged: "rest",
      source: "template",
    };
  }

  if (/\b(teduh|spot|shade|mana|tempat|petronas|surau|7-eleven|shell)\b|哪里|阴凉/i.test(q)) {
    const s = today.spot;
    if (s) {
      return {
        text: en
          ? `Nearest spot is ${s.name}, ${s.distanceM} m away. Current level is ${lvl}${hi ? `, feels like ${hi}` : ""}.`
          : `Tempat teduh terdekat ialah ${s.name}, ${s.distanceM} m dari sini. Tahap sekarang ${lvl}${hi ? `, terasa ${hi}` : ""}.`,
        toolTrace: [{ tool: "find_spot", ms: 1 }],
        guard: "pass",
        openUnwell: false,
        source: "template",
      };
    }
    return {
      text: en
        ? `No verified shade spot nearby. Look for a petrol station or covered shop. Level is ${lvl}.`
        : `Tiada tempat teduh disahkan berdekatan. Cari stesen minyak atau kedai berbumbung. Tahap ${lvl}.`,
      toolTrace: [{ tool: "find_spot", ms: 1 }],
      guard: "pass",
      openUnwell: false,
      source: "template",
    };
  }

  const p = today.plan;
  if (/\b(rehat|bila|rest|when|rugi|loss|berapa)\b|休息/i.test(q)) {
    if (p) {
      const rmTxt = p.expectedLossRM !== null
        ? en
          ? `, about RM${p.expectedLossRM.toFixed(2)} loss.`
          : `, rugi lebih kurang RM${p.expectedLossRM.toFixed(2)}.`
        : ".";
      return {
        text: en
          ? `${lvl}${hi ? `, feels like ${hi}` : ""}. Rehat murah at ${p.restStart} (${p.minutesUntil} min left)${rmTxt}`
          : `${lvl}${hi ? `, terasa ${hi}` : ""}. Rehat murah ${p.restStart}, ${p.minutesUntil} minit lagi${rmTxt}`,
        toolTrace: [{ tool: "get_risk", ms: 1 }, { tool: "get_rehat_plan", ms: 1 }],
        guard: "pass",
        openUnwell: false,
        source: "template",
      };
    }
  }

  // Also handles "selamat ke?" / "safe?" — level + one action, never yes/no
  if (p) {
    return {
      text: en
        ? `${lvl}${hi ? `, feels like ${hi}` : ""}. Rehat murah at ${p.restStart}. Drink water regularly.`
        : `${lvl}${hi ? `, terasa ${hi}` : ""}. Rehat murah ${p.restStart}. Minum air kerap.`,
      toolTrace: [{ tool: "get_risk", ms: 1 }, { tool: "get_rehat_plan", ms: 1 }],
      guard: "pass",
      openUnwell: false,
      source: "template",
    };
  }

  return {
    text: en ? `Current heat level is ${lvl}${hi ? `, feels like ${hi}` : ""}. Drink water regularly.` : `Tahap sekarang ${lvl}${hi ? `, terasa ${hi}` : ""}. Minum air kerap.`,
    toolTrace: [{ tool: "get_risk", ms: 1 }],
    guard: "pass",
    openUnwell: false,
    source: "template",
  };
}
