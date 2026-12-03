"use client";
import { forwardRef } from "react";
import { t } from "@/lib/i18n";
import { PhoneIcon } from "./icons";

/** Stub of the "Saya rasa tak sihat" overlay. The 999 link is always the first element. No AI here. */
export const UnwellOverlay = forwardRef<HTMLDialogElement>(function UnwellOverlay(_props, ref) {
  return (
    <dialog ref={ref} aria-label={t("unwell")} className="m-auto w-[min(92vw,440px)] rounded-[26px] bg-surface p-5 text-ink">
      <a href="tel:999" className="flex min-h-[72px] items-center gap-4 rounded-[18px] bg-[#A51A1A] px-5 py-4 text-white">
        <PhoneIcon size={32} />
        <span>
          <span className="block font-[family-name:var(--font-display)] text-[26px] leading-tight">999</span>
          <span className="block text-[16px] font-semibold">Tekan untuk hubungi kecemasan</span>
          <span className="block text-[13px]">{t("call999Sub")}</span>
        </span>
      </a>
      <p className="mt-4 text-[15px] leading-snug">{t("unwellTodo")}</p>
      <form method="dialog" className="mt-4">
        <button className="min-h-12 w-full rounded-[14px] border border-line text-[16px] font-semibold">{t("close")}</button>
      </form>
    </dialog>
  );
});