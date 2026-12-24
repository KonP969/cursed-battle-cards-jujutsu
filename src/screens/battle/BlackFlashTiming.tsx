import { useEffect, useRef, useState } from "react";
import clsx from "clsx";

export const BF_TARGET_MS = 650;
export const BF_TOTAL_MS = 1000;
export const BF_BASE_HALF_WINDOW = 90;

/** Contracting ring; tap when it meets the seal. Calls onDone(success) once. */
export default function BlackFlashTiming({ extraWindow, onDone }: { extraWindow: number; onDone: (hit: boolean) => void }) {
  const start = useRef<number>(0);
  const done = useRef(false);
  const [result, setResult] = useState<null | boolean>(null);
  const half = BF_BASE_HALF_WINDOW + extraWindow / 2;

  // The ring is a CSS animation (keeps running even when rAF is throttled); judging uses wall-clock time.
  useEffect(() => {
    start.current = performance.now();
    const timeout = setTimeout(() => finish(false), BF_TOTAL_MS);
    const key = (e: KeyboardEvent) => { if (e.code === "Space" || e.key === "Enter") { e.preventDefault(); tap(); } };
    window.addEventListener("keydown", key);
    return () => { clearTimeout(timeout); window.removeEventListener("keydown", key); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function finish(hit: boolean) {
    if (done.current) return;
    done.current = true;
    setResult(hit);
    setTimeout(() => onDone(hit), hit ? 380 : 260);
  }

  function tap() {
    const t = performance.now() - start.current;
    finish(Math.abs(t - BF_TARGET_MS) <= half);
  }

  return (
    <button
      type="button"
      className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-ink/70 backdrop-blur-[2px]"
      onPointerDown={(e) => { e.preventDefault(); tap(); }}
      aria-label="Tapnij, gdy pierścień spotka pieczęć, by wyzwolić Black Flash"
    >
      <div className="relative flex h-40 w-40 items-center justify-center">
        <div className={clsx("absolute inset-0 rounded-full border-2", result === true ? "border-blood bg-blood/20" : "border-bone/70")} />
        <span className="font-brush text-6xl text-bone" aria-hidden="true">黒閃</span>
        {result === null && (
          <div
            className="absolute inset-0 rounded-full border-[3px] border-curse-glow shadow-[0_0_24px_rgba(195,173,255,.6)]"
            style={{ animation: `bf-ring ${BF_TOTAL_MS}ms linear forwards` }}
            data-testid="bf-ring"
          />
        )}
      </div>
      <p className={clsx("mt-8 font-display text-3xl font-black uppercase tracking-wider",
        result === true ? "text-blood" : result === false ? "text-bone-mute" : "text-bone")}>
        {result === true ? "Black Flash!" : result === false ? "Zwykły cios" : "Tapnij w rytm"}
      </p>
      <p className="mt-2 text-sm text-bone-dim">Tapnij w dowolnym miejscu, gdy fioletowy pierścień dotknie białego okręgu.</p>
    </button>
  );
}
