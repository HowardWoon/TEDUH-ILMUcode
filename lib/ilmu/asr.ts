// ILMU ASR wrapper. Server-only. Accepts webm (Android) and mp4/m4a/mp3/wav (iOS).
import { toFile } from "openai";
import { callIlmu, M } from "@/lib/ilmu/client";

export type AsrLang = "ms" | "en" | "zh";

const RIDER_PROMPT = "rehat, panas, order, Petronas, 7-Eleven, Foodpanda, Grab, minum, pening, teduh";

export function asrLangFor(lang: string): AsrLang {
  if (lang === "en") return "en";
  if (lang === "zh") return "zh";
  return "ms";
}

export async function transcribeAudio(
  buf: Buffer,
  filename: string,
  lang: AsrLang,
  audioSec?: number,
): Promise<{ ok: true; text: string; latencyMs: number } | { ok: false; reason: string }> {
  const res = await callIlmu(
    "asr",
    M.asr,
    async (c) => {
      const file = await toFile(buf, filename);
      return c.audio.transcriptions.create({
        model: M.asr,
        file,
        language: lang,
        prompt: RIDER_PROMPT,
        response_format: "json",
      });
    },
    { lang, audio_sec: audioSec ?? null },
  );
  if (!res.ok) return { ok: false, reason: res.reason };
  return { ok: true, text: res.value.text?.trim() ?? "", latencyMs: res.latency_ms };
}
