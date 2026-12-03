// Heat engine (pure). Spec: docs/01_TEDUH_Proposal.md §7.2, level names/colours: docs/02 §Design.

export const LEVELS = ["low", "caution", "high", "very_high"] as const;
export type Level = (typeof LEVELS)[number];

/** Display labels. The lowest level is "Rendah / Low"; no level is ever called safe. */
export const LEVEL_LABEL: Record<Level, { ms: string; en: string; both: string; color: string }> = {
  low: { ms: "Rendah", en: "Low", both: "Rendah / Low", color: "#16A34A" },
  caution: { ms: "Berhati-hati", en: "Caution", both: "Berhati-hati / Caution", color: "#EAB308" },
  high: { ms: "Bahaya", en: "Danger", both: "Bahaya / Danger", color: "#EA580C" },
  very_high: { ms: "Bahaya Ekstrem", en: "Extreme Danger", both: "Bahaya Ekstrem / Extreme Danger", color: "#DC2626" },
};

/** Lower edge of each band in °C (OSHA HI guide 91 / 103 / 115 °F). */
export const BAND_EDGE_C = { caution: 32.8, high: 39.4, very_high: 46.1 } as const;
export const STRONG_SUN_WM2 = 600;
export const NEAR_NEXT_BAND_C = 2.0;

const cToF = (c: number) => (c * 9) / 5 + 32;
const fToC = (f: number) => ((f - 32) * 5) / 9;

/** NOAA Rothfusz regression, °F, without NWS adjustments. */
export function rothfuszF(t: number, rh: number): number {
  return (
    -42.379 +
    2.04901523 * t +
    10.14333127 * rh -
    0.22475541 * t * rh -
    0.00683783 * t * t -
    0.05481717 * rh * rh +
    0.00122874 * t * t * rh +
    0.00085282 * t * rh * rh -
    0.00000199 * t * t * rh * rh
  );
}

/** NWS Heat Index in °F: simple formula below 80 °F, else Rothfusz with low/high-RH adjustments. */
export function heatIndexF(t: number, rh: number): number {
  const simple = 0.5 * (t + 61 + (t - 68) * 1.2 + rh * 0.094);
  if ((simple + t) / 2 < 80) return simple;
  let hi = rothfuszF(t, rh);
  if (rh < 13 && t >= 80 && t <= 112) hi -= ((13 - rh) / 4) * Math.sqrt((17 - Math.abs(t - 95)) / 17);
  else if (rh > 85 && t >= 80 && t <= 87) hi += ((rh - 85) / 10) * ((87 - t) / 5);
  return hi;
}

export function heatIndexC(tempC: number, rhPct: number): number {
  return fToC(heatIndexF(cToF(tempC), rhPct));
}

export function bandFor(hiC: number): Level {
  if (hiC >= BAND_EDGE_C.very_high) return "very_high";
  if (hiC >= BAND_EDGE_C.high) return "high";
  if (hiC >= BAND_EDGE_C.caution) return "caution";
  return "low";
}

export type EscalationReason = "strong_sun" | "new_worker" | "sun_and_new_worker";
export type Escalation = { level: Level; escalated: boolean; reason: EscalationReason | null };

/** At most one step up: strong sun near the next band, and/or a rider under 2 weeks on the job. */
export function escalate(band: Level, hiC: number, solarWm2: number, newWorker: boolean): Escalation {
  const i = LEVELS.indexOf(band);
  if (i === LEVELS.length - 1) return { level: band, escalated: false, reason: null };
  const nextEdge = BAND_EDGE_C[LEVELS[i + 1] as keyof typeof BAND_EDGE_C];
  const sun = solarWm2 >= STRONG_SUN_WM2 && nextEdge - hiC <= NEAR_NEXT_BAND_C + 1e-9;
  if (!sun && !newWorker) return { level: band, escalated: false, reason: null };
  const reason: EscalationReason = sun && newWorker ? "sun_and_new_worker" : sun ? "strong_sun" : "new_worker";
  return { level: LEVELS[i + 1], escalated: true, reason };
}

export type RiskInput = { tempC: number; rhPct: number; solarWm2: number; newWorker: boolean };
export type Risk = Escalation & { hiC: number; band: Level };

export function assessRisk({ tempC, rhPct, solarWm2, newWorker }: RiskInput): Risk {
  const hiC = heatIndexC(tempC, rhPct);
  const band = bandFor(hiC);
  return { hiC, band, ...escalate(band, hiC, solarWm2, newWorker) };
}
