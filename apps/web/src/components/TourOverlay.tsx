"use client";

import { useEffect, useState } from "react";
import { useApp } from "../lib/AppContext";
import type { Dict } from "../lib/i18n";

export interface TourStep {
  titleKey: keyof Dict;
  textKey: keyof Dict;
  highlightId?: string;
}

export function TourOverlay({
  steps,
  index,
  onNext,
  onSkip,
}: {
  steps: TourStep[];
  index: number;
  onNext: () => void;
  onSkip: () => void;
}) {
  const { t } = useApp();
  const [rect, setRect] = useState<DOMRect | null>(null);
  const step = steps[index];

  useEffect(() => {
    setRect(null);
    if (!step.highlightId) return;

    let frame: number;
    let attempts = 0;

    function locate() {
      const el = document.querySelector(`[data-tour-id="${step.highlightId}"]`);
      if (el) {
        setRect(el.getBoundingClientRect());
        el.scrollIntoView({ block: "center", behavior: "instant" as ScrollBehavior });
      } else if (attempts < 10) {
        attempts += 1;
        frame = requestAnimationFrame(locate);
      }
    }

    frame = requestAnimationFrame(locate);
    return () => cancelAnimationFrame(frame);
  }, [step.highlightId, index]);

  const isFirst = index === 0;
  const isLast = index === steps.length - 1;
  const pad = 8;

  return (
    <div className="fixed inset-0 z-50">
      {rect ? (
        <div
          className="fixed inset-0 transition-all duration-200"
          style={{
            boxShadow: "0 0 0 9999px rgba(0,0,0,0.65)",
            top: rect.top - pad,
            left: rect.left - pad,
            width: rect.width + pad * 2,
            height: rect.height + pad * 2,
            borderRadius: 16,
            border: "2px solid white",
            position: "fixed",
          }}
        />
      ) : (
        <div className="fixed inset-0 bg-black/65" />
      )}

      <div className="fixed inset-x-4 bottom-6 z-50 rounded-2xl bg-[var(--ora-card)] p-5 shadow-xl">
        <p className="mb-2 text-xs font-semibold text-[var(--ora-text-secondary)]">
          {index + 1} / {steps.length}
        </p>
        <h2 className="text-lg font-bold">{t(step.titleKey)}</h2>
        <p className="mt-1 text-sm text-[var(--ora-text-secondary)]">{t(step.textKey)}</p>

        <div className="mt-4 flex items-center justify-between gap-3">
          {isFirst ? (
            <button onClick={onSkip} className="text-sm text-[var(--ora-text-secondary)]">
              {t("tour_skip")}
            </button>
          ) : (
            <span />
          )}
          <button onClick={onNext} className="rounded-xl bg-[var(--ora-accent)] px-5 py-2.5 text-sm font-semibold text-white">
            {isFirst ? t("tour_start") : isLast ? t("tour_done") : t("tour_next")} →
          </button>
        </div>
      </div>
    </div>
  );
}
