"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { t } from "@/lib/i18n";
import type { TodayPayload } from "@/lib/today";
import { CACHE_KEY, cachedAgeMin, readCache, todayUrl, writeCache } from "@/lib/todayView";
import { AwningIcon, GearIcon } from "@/components/icons";
import { RestStrip, RiskCard, Stats, Tiles } from "@/components/TodayParts";

type Coords = { lat: number; lon: number } | null;
type View = { p: TodayPayload; ageMin: number | null; offline: boolean };

function getCoords(): Promise<Coords> {
  return new Promise((res) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return res(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => res({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => res(null),
      { timeout: 5000, maximumAge: 300000 },
    );
  });
}

function DataAgeChip({ ageMin, stale }: { ageMin: number | null; stale: boolean }) {
  const warn = stale || ageMin === null;
  const cls = `inline-flex min-h-8 items-center rounded-full px-3 text-[12px] font-semibold ${warn ? "bg-[#FDECEC] text-[#A51A1A]" : "bg-teduh-soft text-teduh"}`;
  if (ageMin === null) return <span className={cls}>{t("noData")}</span>;
  if (ageMin === 0 && !stale) return <span className={cls}>{t("updatedNow")}</span>;
  return (
    <span className={cls}>
      {stale && <span className="mr-1">{t("staleData")}:</span>}
      <span className="hidden min-[380px]:inline">{t("updatedAgo", { n: ageMin })}</span>
      <span className="min-[380px]:hidden">{t("updatedAgoShort", { n: ageMin })}</span>
    </span>
  );
}

export default function HariIni() {
  const [view, setView] = useState<View | null>(null);
  const [failed, setFailed] = useState(false);
  const [sim, setSim] = useState(false);
  const coords = useRef<Coords | undefined>(undefined);
  const settings = useRef<HTMLDialogElement>(null);

  const load = useCallback(async (simulate: boolean) => {
    setFailed(false);
    if (coords.current === undefined) coords.current = await getCoords();
    try {
      const res = await fetch(todayUrl({ coords: coords.current, simulate }), { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const p = (await res.json()) as TodayPayload;
      if (!p.simulated) {
        try { localStorage.setItem(CACHE_KEY, writeCache(p, new Date())); } catch { /* storage full or blocked */ }
      }
      setView({ p, ageMin: p.risk.dataAgeMin, offline: false });
    } catch {
      let raw: string | null = null;
      try { raw = localStorage.getItem(CACHE_KEY); } catch { /* blocked */ }
      const c = readCache(raw);
      if (c) setView({ p: c.payload, ageMin: cachedAgeMin(c.payload.risk.dataAgeMin, c.savedAt, new Date()), offline: true });
      else { setView(null); setFailed(true); }
    }
  }, []);

  useEffect(() => { void load(sim); }, [load, sim]);

  const p = view?.p;
  const label = p ? (p.location.label ?? (p.location.source === "default" ? t("defaultArea") : t("yourLocation"))) : "";
  const stale = p ? p.risk.stale || (view?.offline ?? false) : false;

  return (
    <main className="pb-2">
      <header className="flex items-center gap-2 px-3 py-1">
        <span className="flex items-center gap-1.5 text-teduh"><AwningIcon size={26} /><span className="font-[family-name:var(--font-display)] text-[20px]">{t("appName")}</span></span>
        <span className="ml-auto">{p && <DataAgeChip ageMin={view?.ageMin ?? null} stale={stale} />}</span>
        <button type="button" aria-label={t("settings")} onClick={() => settings.current?.showModal()} className="grid h-12 w-12 place-items-center rounded-[14px] text-ink2"><GearIcon /></button>
      </header>
      {p?.simulated && <p role="status" className="mx-3 mb-2 rounded-[14px] bg-[#FFF4CC] px-3 py-2 text-[13px] font-semibold text-ink">{t("simBanner")}</p>}
      {view?.offline && <p role="status" className="mx-3 mb-2 rounded-[14px] bg-line px-3 py-2 text-[13px] font-semibold">{t("offlineBanner")}</p>}
      {p ? (
        <>
          <div className="px-3"><RiskCard p={p} locationLabel={label} /></div>
          <RestStrip p={p} sim={sim} onSim={() => setSim((s) => !s)} />
          <Stats p={p} />
          <Tiles p={p} />
        </>
      ) : failed ? (
        <div className="mx-3 rounded-[18px] bg-surface p-4">
          <p className="text-[16px] font-semibold">{t("loadFailed")}</p>
          <button type="button" onClick={() => void load(sim)} className="mt-3 min-h-12 w-full rounded-[14px] bg-teduh font-bold text-white">{t("retry")}</button>
        </div>
      ) : (
        <div aria-busy="true" aria-label={t("loading")} className="space-y-2 px-3">
          <div className="skeleton h-[250px] rounded-[26px]" />
          <div className="skeleton h-[120px]" />
          <div className="skeleton h-[72px]" />
          <div className="skeleton h-[110px]" />
        </div>
      )}
      <dialog ref={settings} aria-label={t("settings")} className="mt-auto mb-0 mx-auto w-full max-w-[480px] rounded-t-[26px] bg-surface p-5 text-ink">
        <h2 className="text-[18px] font-bold">{t("settings")}</h2>
        <p className="mt-2 text-[15px]">{t("settingsTodo")}</p>
        <form method="dialog" className="mt-4"><button className="min-h-12 w-full rounded-[14px] border border-line font-semibold">{t("close")}</button></form>
      </dialog>
    </main>
  );
}