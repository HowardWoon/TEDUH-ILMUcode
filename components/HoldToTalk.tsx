"use client";
import { useEffect, useRef, useState } from "react";
import { t, type UiLang } from "@/lib/i18n";
import { MicIcon } from "./icons";

const MAX_RECORD_MS = 15_000;

function pickMime(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  for (const m of ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"]) {
    if (MediaRecorder.isTypeSupported(m)) return m;
  }
  return undefined;
}

export function HoldToTalk({
  disabled,
  lang,
  onFirstInteract,
  onRecorded,
  onError,
}: {
  disabled: boolean;
  lang: UiLang;
  onFirstInteract: () => void;
  onRecorded: (blob: Blob) => void;
  onError: (msg: string) => void;
}) {
  const [recording, setRecording] = useState(false);
  const recRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
    };
  }, []);

  async function start() {
    if (disabled || recording) return;
    onFirstInteract();
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      onError("Mikrofon tidak disokong pada pelayar ini. Guna kotak teks di bawah.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = pickMime();
      const rec = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        streamRef.current = null;
        if (timerRef.current) clearTimeout(timerRef.current);
        const type = rec.mimeType || mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type });
        if (blob.size > 0) onRecorded(blob);
      };
      recRef.current = rec;
      rec.start();
      setRecording(true);
      timerRef.current = setTimeout(() => stop(), MAX_RECORD_MS);
    } catch {
      onError("Kebenaran mikrofon ditolak. Anda masih boleh taip soalan di bawah.");
    }
  }

  function stop() {
    if (!recording) return;
    setRecording(false);
    if (recRef.current && recRef.current.state !== "inactive") {
      recRef.current.stop();
    }
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={() => void start()}
      onPointerUp={stop}
      onPointerCancel={stop}
      onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") void start(); }}
      onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") stop(); }}
      className={`flex min-h-[168px] w-full select-none flex-col items-center justify-center gap-2 rounded-[26px] border-2 px-4 text-center transition-colors ${
        recording
          ? "border-[#E9B10A] bg-[#E2580B] text-white"
          : "border-white/25 bg-[#0E6B4E] text-white active:bg-[#148663]"
      } disabled:opacity-50`}
    >
      <MicIcon size={44} />
      <span className="font-[family-name:var(--font-display)] text-[22px]">
        {recording ? t("releaseToSend", undefined, lang) : t("holdToTalk", undefined, lang)}
      </span>
      <span className="text-[13px] text-white/85">
        {recording ? t("listening", undefined, lang) : "≤ 15 s · BM / EN / 中文"}
      </span>
    </button>
  );
}
