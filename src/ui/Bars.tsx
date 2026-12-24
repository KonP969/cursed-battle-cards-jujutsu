import { useEffect, useState } from "react";
import clsx from "clsx";
import { CE_MAX } from "../game/engine";

export function HpBar({ hp, max, align = "left" }: { hp: number; max: number; align?: "left" | "right" }) {
  const pct = Math.max(0, Math.min(100, (hp / max) * 100));
  const [ghost, setGhost] = useState(pct);
  useEffect(() => {
    if (pct >= ghost) { setGhost(pct); return; }
    const t = setTimeout(() => setGhost(pct), 420);
    return () => clearTimeout(t);
  }, [pct, ghost]);
  const low = pct < 30;
  return (
    <div className="w-full">
      <div className={clsx("mb-1 flex items-baseline gap-2", align === "right" && "flex-row-reverse")}>
        <span className="font-display text-2xl font-black leading-none tabular">{Math.max(0, Math.round(hp))}</span>
        <span className="text-xs text-bone-mute tabular">/ {max} HP</span>
      </div>
      <div
        className={clsx("relative h-3 overflow-hidden rounded-[2px] bg-ink-4", align === "right" && "[transform:scaleX(-1)]")}
        role="meter" aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.round(hp)} aria-label="Punkty życia"
      >
        <div className="absolute inset-y-0 left-0 bg-blood transition-[width] duration-700 ease-out" style={{ width: `${ghost}%` }} />
        <div
          className={clsx("absolute inset-y-0 left-0 transition-[width] duration-150", low ? "bg-blood animate-pulse" : "bg-bone")}
          style={{ width: `${pct}%` }}
        />
        <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0_9.6%,rgba(12,10,16,.55)_9.6%_10%)]" />
      </div>
    </div>
  );
}

export function CeBar({ ce, align = "left", cost }: { ce: number; align?: "left" | "right"; cost?: number }) {
  const pips = 10;
  const filled = ce / (CE_MAX / pips);
  const full = ce >= CE_MAX;
  return (
    <div className={clsx("flex items-center gap-2", align === "right" && "flex-row-reverse")}>
      <div className={clsx("flex gap-[3px]", align === "right" && "flex-row-reverse")} role="meter" aria-label="Przeklęta energia" aria-valuemin={0} aria-valuemax={CE_MAX} aria-valuenow={ce}>
        {Array.from({ length: pips }, (_, i) => {
          const amount = Math.max(0, Math.min(1, filled - i));
          const inCost = cost !== undefined && i >= Math.floor((ce - cost) / 10) && i < Math.ceil(filled);
          return (
            <span key={i} className={clsx("relative h-2.5 w-[14px] -skew-x-12 overflow-hidden rounded-[1px] bg-ink-4", full && "shadow-[0_0_10px_rgba(157,125,255,.7)]")}>
              <span className={clsx("absolute inset-y-0 left-0 transition-[width] duration-300", inCost ? "bg-curse-glow" : "bg-curse")} style={{ width: `${amount * 100}%` }} />
            </span>
          );
        })}
      </div>
      <span className={clsx("font-display text-sm font-bold tabular", full ? "text-curse-glow" : "text-bone-dim")}>{Math.round(ce)}</span>
      <span className="text-[11px] text-bone-mute">energia</span>
    </div>
  );
}
