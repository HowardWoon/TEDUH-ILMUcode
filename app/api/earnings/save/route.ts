// GET/POST /api/earnings/save — stores hourly totals only (screenshots are never saved) and returns Gamma-Poisson posterior.
import { ensureDevice, verifyDevice } from "@/lib/auth";
import { hourlyTotals, posterior, validateOrders, type HourlyRow, type OrderRow } from "@/lib/earnings";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { mytClock } from "@/lib/today";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(req: Request) {
  const device = await verifyDevice(req);
  const db = getSupabaseAdmin();
  if (device.kind !== "device" || !db) {
    return Response.json({ posterior: posterior([]).hours, days: 0, meanFareRM: null, configured: Boolean(db) });
  }
  const { data } = await db
    .from("earnings_hourly")
    .select("day,hour,orders,rm")
    .eq("user_id", device.userId);
  const rows: HourlyRow[] = (data ?? []).map((r) => ({ date: r.day, hour: r.hour, orders: r.orders, rm: Number(r.rm) }));
  const p = posterior(rows);
  return Response.json({ posterior: p.hours, days: p.days, meanFareRM: p.meanFareRM, configured: true });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { date?: unknown; rows?: unknown } | null;
  if (!body || !Array.isArray(body.rows)) {
    return Response.json({ error: "bad_body" }, { status: 400 });
  }
  const date = typeof body.date === "string" && ISO_DATE.test(body.date) ? body.date : mytClock(new Date()).date;
  const rows: OrderRow[] = body.rows
    .filter((r): r is { time?: unknown; amountRM?: unknown } => Boolean(r && typeof r === "object"))
    .map((r) => ({ time: String(r.time ?? "").trim(), amountRM: Number(r.amountRM) }));

  const v = validateOrders(rows);
  if (rows.length === 0 || v.errors.length > 0) {
    return Response.json({ error: "invalid_rows", errors: v.errors }, { status: 400 });
  }

  const hourly = hourlyTotals(rows);
  const localHourly: HourlyRow[] = hourly.map((h) => ({ date, ...h }));
  const device = await ensureDevice(req);
  const db = getSupabaseAdmin();

  if (device.kind !== "device" || !db) {
    const p = posterior(localHourly);
    return Response.json({ saved: false, reason: "local_only", hourly: localHourly, posterior: p.hours, days: p.days, meanFareRM: p.meanFareRM });
  }

  try {
    const upserts = hourly.map((h) => ({ user_id: device.userId, day: date, hour: h.hour, orders: h.orders, rm: h.rm }));
    const { error } = await db.from("earnings_hourly").upsert(upserts, { onConflict: "user_id,day,hour" });
    if (error) return Response.json({ error: "db_error" }, { status: 502 });
    const { data } = await db.from("earnings_hourly").select("day,hour,orders,rm").eq("user_id", device.userId);
    const allRows: HourlyRow[] = (data ?? []).map((r) => ({ date: r.day, hour: r.hour, orders: r.orders, rm: Number(r.rm) }));
    const p = posterior(allRows);
    return Response.json({ saved: true, hourly: localHourly, posterior: p.hours, days: p.days, meanFareRM: p.meanFareRM });
  } catch {
    return Response.json({ error: "db_error" }, { status: 502 });
  }
}
