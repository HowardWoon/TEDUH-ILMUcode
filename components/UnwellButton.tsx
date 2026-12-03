"use client";
import { useRef } from "react";
import { t } from "@/lib/i18n";
import { UnwellOverlay } from "./UnwellOverlay";

export function UnwellButton() {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} className="min-h-[52px] w-full rounded-[14px] bg-[#C21F1F] text-[17px] font-bold text-white shadow-sm">
        {t("unwell")}
      </button>
      <UnwellOverlay ref={ref} />
    </>
  );
}