import { t } from "@/lib/i18n";

export default function Page() {
  return (
    <main className="px-4 pt-6">
      <h1 className="font-[family-name:var(--font-display)] text-[28px] text-ink">{t("tabEarnings")}</h1>
      <p className="mt-2 text-[16px] font-semibold text-teduh">{t("comingSoon")}</p>
      <p className="mt-2 text-[15px] text-ink2">{t("earningsSoon")}</p>
    </main>
  );
}