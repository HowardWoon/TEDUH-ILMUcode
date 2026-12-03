"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { authHeaders } from "@/lib/deviceToken";
import { posterior, type HourlyRow } from "@/lib/earnings";
import type { TodayPayload } from "@/lib/today";
import { EarningsCurve } from "@/components/EarningsCurve";
import { RestStrip, RiskCard, Stats, Tiles } from "@/components/TodayParts";

const SYNTHETIC_EARNINGS: HourlyRow[] = [
  { date: "2026-12-01", hour: 11, orders: 2, rm: 13.4 },
  { date: "2026-12-01", hour: 12, orders: 3, rm: 21.0 },
  { date: "2026-12-01", hour: 13, orders: 3, rm: 19.5 },
  { date: "2026-12-01", hour: 14, orders: 1, rm: 5.2 },
  { date: "2026-12-01", hour: 18, orders: 3, rm: 22.8 },
];

export default function DemoPage() {
  const [payload, setPayload] = useState<TodayPayload | null>(null);
  const [pushPreview, setPushPreview] = useState(false);
  const [voiceOut, setVoiceOut] = useState<{ transcript: string; replyText: string; source: string; toolTrace: { tool: string }[] } | null>(null);
  const [ocrOut, setOcrOut] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    void fetch("/api/today?simulate=noon&start=10:00&end=21:00&rest=30&lang=ms", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: TodayPayload | null) => {
        if (d) setPayload(d);
      })
      .catch(() => null);
  }, []);

  async function runSampleVoice() {
    setBusy("voice");
    try {
      const res = await fetch("/api/voice/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ text: "bro panas gila, bila boleh rehat?", lang: "ms", mute: true }),
      });
      const d = await res.json().catch(() => null);
      if (d) setVoiceOut(d);
    } finally {
      setBusy(null);
    }
  }

  async function runSampleScreenshot() {
    setBusy("ocr");
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 640;
      canvas.height = 420;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, 640, 420);
        ctx.fillStyle = "#111111";
        ctx.font = "bold 24px sans-serif";
        ctx.fillText("Foodpanda Earnings · SIMULASI", 32, 48);
        ctx.font = "20px monospace";
        ctx.fillText("12:05   RM 6.20", 32, 110);
        ctx.fillText("12:31   RM 5.40", 32, 150);
        ctx.fillText("14:10   RM 4.80", 32, 190);
        ctx.fillText("Total   RM 16.40", 32, 250);
      }
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.85));
      if (!blob) return;
      const fd = new FormData();
      fd.append("image", blob, "simulasi.jpg");
      const res = await fetch("/api/earnings/scan", { method: "POST", headers: authHeaders(), body: fd });
      const d = await res.json().catch(() => null);
      if (res.ok && d) {
        setOcrOut(`ILMU Vision (${d.model}): ${d.rows?.length ?? 0} baris dibaca · Jumlah RM${d.sumRM?.toFixed?.(2) ?? d.sumRM} · sumMatches=${String(d.sumMatches)}`);
      } else {
        setOcrOut(`Fallback tanpa kunci AI (${d?.error ?? "offline"}): Contoh sintetik 12:05 RM6.20, 12:31 RM5.40, 14:10 RM4.80 (Jumlah RM16.40).`);
      }
    } finally {
      setBusy(null);
    }
  }

  const curve = posterior(SYNTHETIC_EARNINGS);

  return (
    <main className="space-y-3 px-3 pt-4 pb-8">
      <p role="status" className="rounded-[14px] bg-[#FFF4CC] px-3 py-2 text-[14px] font-bold text-[#0F2A23]">
        SIMULASI — BUKAN DATA SEBENAR (34°C, 60% RH, 750 W/m² → HI ≈ 42.2°C)
      </p>

      <div className="flex items-center justify-between">
        <h1 className="font-[family-name:var(--font-display)] text-[24px]">Mod Demo Hakim</h1>
        <Link href="/" className="text-[14px] font-bold text-teduh underline">Hari Ini</Link>
      </div>

      {payload && (
        <>
          <RiskCard p={payload} locationLabel="SIMULASI · Petaling Jaya" lang="ms" />
          <RestStrip p={payload} sim={true} onSim={() => undefined} lang="ms" />
          <Stats p={payload} lang="ms" />
          <Tiles p={payload} lang="ms" />
        </>
      )}

      <section className="space-y-2 rounded-[18px] bg-surface p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] font-bold">Lengkung Pendapatan Sintetik</h2>
          <span className="rounded-full bg-[#FFF4CC] px-2.5 py-0.5 text-[11px] font-bold">SIMULATED</span>
        </div>
        <EarningsCurve hours={curve.hours} days={curve.days} shiftStart="10:00" shiftEnd="21:00" lang="ms" />
      </section>

      <section className="space-y-2 rounded-[18px] bg-surface p-4">
        <h2 className="text-[16px] font-bold">Ujian Langsung</h2>
        <div className="grid grid-cols-1 gap-2">
          <button type="button" disabled={busy !== null} onClick={() => void runSampleVoice()} className="min-h-12 rounded-[14px] bg-teduh px-3 font-bold text-white">
            {busy === "voice" ? "Memproses..." : "Main suara contoh (bila boleh rehat?)"}
          </button>
          <button type="button" disabled={busy !== null} onClick={() => void runSampleScreenshot()} className="min-h-12 rounded-[14px] border border-teduh bg-bg px-3 font-bold text-teduh">
            {busy === "ocr" ? "Mengimbas..." : "Imbas contoh screenshot"}
          </button>
          <button type="button" onClick={() => setPushPreview((v) => !v)} className="min-h-12 rounded-[14px] border border-line bg-bg px-3 font-semibold">
            Pratonton notifikasi push (SIMULATED)
          </button>
        </div>

        {pushPreview && (
          <div className="rounded-[14px] border border-[#E2580B] bg-[#FFF4CC] p-3 text-[14px]">
            <b>Notifikasi Push (SIMULASI):</b> TEDUH · Bahaya 42°C — Rehat 14:15 di tempat teduh, rugi lebih kurang RM3.
          </div>
        )}

        {voiceOut && (
          <div className="rounded-[14px] bg-bg p-3 text-[14px]">
            <p><b>Soalan:</b> {voiceOut.transcript}</p>
            <p className="mt-1"><b>Jawapan ({voiceOut.source}):</b> {voiceOut.replyText}</p>
            <p className="mt-1 text-[12px] text-ink2">Tools: {voiceOut.toolTrace.map((x) => x.tool).join(", ") || "none"}</p>
          </div>
        )}

        {ocrOut && <p className="rounded-[14px] bg-bg p-3 text-[14px]">{ocrOut}</p>}
      </section>

      <div className="flex justify-between text-[14px] font-semibold text-teduh">
        <Link href="/ai" className="underline">Halaman Ketelusan AI (/ai)</Link>
        <Link href="/privasi" className="underline">Privasi</Link>
      </div>
    </main>
  );
}
