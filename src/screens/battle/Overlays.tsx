import type { FighterDef } from "../../game/types";

export type OverlayState =
  | { kind: "domain"; fighter: FighterDef; name: string; fromBottom: boolean }
  | { kind: "clash"; winner: FighterDef; loser: FighterDef }
  | { kind: "blackFlash" };

export default function Overlay({ o }: { o: OverlayState }) {
  if (o.kind === "blackFlash") {
    return (
      <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center bg-black/85" aria-live="assertive">
        <svg viewBox="0 0 400 400" className="absolute h-[120vmin] w-[120vmin]" aria-hidden="true">
          <path d="M40 210 L150 180 L130 230 L250 160 L230 215 L360 170" fill="none" stroke="#ef4d55" strokeWidth="7" strokeLinejoin="bevel" />
          <path d="M70 250 L170 215 L160 250 L280 205" fill="none" stroke="#efe7d8" strokeWidth="2.5" />
          <path d="M120 140 L200 170 L185 140 L300 120" fill="none" stroke="#ef4d55" strokeWidth="3" opacity=".7" />
        </svg>
        <div className="relative text-center">
          <div className="font-brush text-[28vmin] leading-none text-bone [text-shadow:0_0_40px_rgba(239,77,85,.9)]">黒閃</div>
          <div className="font-display text-4xl font-black uppercase tracking-[0.2em] text-blood">Black Flash</div>
        </div>
      </div>
    );
  }
  if (o.kind === "clash") {
    return (
      <div className="pointer-events-none fixed inset-0 z-30 grid grid-rows-2" aria-live="assertive">
        <div className="flex items-end justify-center pb-6" style={{ background: `linear-gradient(180deg, #0c0a10, ${o.winner.kit.color}aa)` }}>
          <span className="font-brush text-[30vmin] leading-none text-bone/90">{o.winner.kit.kanji}</span>
        </div>
        <div className="flex items-start justify-center pt-6" style={{ background: `linear-gradient(0deg, #0c0a10, ${o.loser.kit.color}55)` }}>
          <span className="font-brush text-[30vmin] leading-none text-bone/25 line-through decoration-blood">{o.loser.kit.kanji}</span>
        </div>
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 bg-ink py-3 text-center">
          <div className="font-display text-4xl font-black uppercase tracking-[0.18em] text-bone">Starcie Domen</div>
          <div className="text-sm text-bone-dim">Górą {o.winner.name}. Domena {o.loser.name} pęka.</div>
        </div>
      </div>
    );
  }
  const { fighter, name, fromBottom } = o;
  return (
    <div
      className="pointer-events-none fixed inset-0 z-30 flex animate-ink-in flex-col items-center justify-center overflow-hidden"
      style={{ ["--oy" as string]: fromBottom ? "78%" : "22%", background: `radial-gradient(circle at 50% 50%, ${fighter.kit.color}66, transparent 70%), #07060a` }}
      aria-live="assertive"
    >
      <div className="absolute inset-0 opacity-30" style={{ background: `repeating-radial-gradient(circle at 50% 50%, transparent 0 22px, ${fighter.kit.color}33 22px 23px)` }} />
      <span className="relative font-brush text-[52vmin] leading-none text-bone" style={{ textShadow: `0 0 70px ${fighter.kit.color}` }}>{fighter.kit.kanji}</span>
      <div className="relative -mt-4 text-center">
        <div className="font-brush text-2xl tracking-[0.4em] text-bone-dim">領域展開</div>
        <div className="font-display text-sm font-bold uppercase tracking-[0.3em] text-bone-dim">Rozszerzenie Domeny</div>
        <div className="mt-2 font-display text-4xl font-black uppercase leading-none text-bone sm:text-5xl">{name}</div>
      </div>
    </div>
  );
}
