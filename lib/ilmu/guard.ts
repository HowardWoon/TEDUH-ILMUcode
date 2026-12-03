// Hallucination guard for every ILMU-phrased line. Spec: docs/03 §8 (guard.ts); CLAUDE.md product rules 1–3.

export type GuardResult = { ok: true } | { ok: false; reason: string; fallback?: string };

const BANNED: RegExp[] = [
  /selamat untuk (bekerja|kerja|menunggang)/i,
  /safe to (work|ride)/i,
  /tiada risiko/i,
  /no risk/i,
  /\bbagus\b/i,
  /\bsafe\b/i,
  // "selamat" as a verdict; greetings ("Selamat pagi") are fine.
  /\bselamat\b(?!\s+(pagi|tengah\s*hari|petang|malam|datang|jalan|sejahtera)\b)/i,
];

/** Numbers allowed without appearing in the facts: the emergency line only. */
const ALLOWED = new Set([999]);
const NUM = /\d+(?:\.\d+)?/g;
const TOLERANCE = 0.5;

/** Numbers in fact values (keys are ignored); strings such as "14:15" contribute 14 and 15. */
function factNumbers(x: unknown, out: number[] = []): number[] {
  if (typeof x === "number" && Number.isFinite(x)) out.push(x);
  else if (typeof x === "string") out.push(...(x.match(NUM) ?? []).map(Number));
  else if (Array.isArray(x)) x.forEach((v) => factNumbers(v, out));
  else if (x && typeof x === "object") Object.values(x).forEach((v) => factNumbers(v, out));
  return out;
}

export function guard(text: string, facts: unknown, fallback?: string): GuardResult {
  const fail = (reason: string): GuardResult => (fallback === undefined ? { ok: false, reason } : { ok: false, reason, fallback });
  if (!text.trim()) return fail("empty");
  for (const b of BANNED) if (b.test(text)) return fail(`banned:${b.source}`);
  const known = factNumbers(facts);
  for (const n of (text.match(NUM) ?? []).map(Number)) {
    if (ALLOWED.has(n)) continue;
    if (!known.some((k) => Math.abs(k - n) <= TOLERANCE)) return fail(`invented_number:${n}`);
  }
  return { ok: true };
}
