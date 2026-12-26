import clsx from "clsx";
import { Flame, Shield, Sparkles, Swords } from "lucide-react";
import { getCard } from "../game/cards";
import { getFighter } from "../game/roster";
import type { CardType } from "../game/types";

const TYPE: Record<CardType, { label: string; band: string; Icon: typeof Swords }> = {
  attack: { label: "Atak", band: "bg-blood", Icon: Swords },
  skill: { label: "Umiejętność", band: "bg-energy-deep", Icon: Shield },
  power: { label: "Moc", band: "bg-gold", Icon: Flame },
  special: { label: "Specjalna", band: "bg-curse", Icon: Sparkles },
};

interface Props {
  id: string;
  /** Effective cost (may be reduced by artifacts). */
  cost?: number;
  playable?: boolean;
  size?: "hand" | "reward" | "mini";
  className?: string;
}

/** A technique card: cost seal, art band (owner portrait for signatures), name and rules text. */
export default function Card({ id, cost, playable = true, size = "hand", className }: Props) {
  const c = getCard(id);
  const t = TYPE[c.type];
  const owner = c.owner ? getFighter(c.owner) : null;
  const shownCost = cost ?? c.cost;
  const big = size === "reward";
  const mini = size === "mini";
  return (
    <div
      className={clsx(
        "relative flex select-none flex-col overflow-hidden rounded-[6px] border text-left text-ink shadow-[0_10px_20px_-8px_rgba(0,0,0,.8)]",
        c.rarity === "special" ? "border-curse-glow bg-[#efe3ff]" : c.rarity === "signature" ? "border-gold bg-paper" : "border-paper-shade bg-paper",
        big ? "w-[150px] h-[214px]" : mini ? "w-[92px] h-[130px]" : "w-full aspect-[5/7]",
        !playable && "opacity-50 saturate-50",
        className,
      )}
    >
      <div className={clsx("relative shrink-0 overflow-hidden", big ? "h-[78px]" : "h-[30%]", t.band)}>
        {owner ? (
          <img src={owner.portrait} alt="" referrerPolicy="no-referrer" loading="lazy" className="h-full w-full object-cover object-[50%_15%] opacity-90" />
        ) : (
          <div className="grid h-full place-items-center text-paper/90"><t.Icon className={big ? "h-9 w-9" : "h-6 w-6"} strokeWidth={1.6} /></div>
        )}
        {c.rarity === "special" && <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(195,173,255,.0),rgba(74,42,156,.55))]" />}
      </div>
      <span
        className={clsx(
          "absolute left-1 top-1 grid place-items-center rounded-full border-2 border-paper font-display font-black text-paper shadow",
          big ? "h-9 w-9 text-xl" : "h-6 w-6 text-sm",
          shownCost < c.cost ? "bg-[#2f8f5b]" : "bg-ink",
        )}
        aria-label={`Koszt ${shownCost}`}
      >
        {shownCost}
      </span>
      <div className={clsx("flex min-h-0 flex-1 flex-col", big ? "px-2.5 pb-2 pt-1.5" : "px-1.5 pb-1 pt-1")}>
        <div className={clsx("font-display font-black uppercase leading-[0.95]", big ? "text-[19px]" : "text-[13px]")}>{c.name}</div>
        <p className={clsx("mt-0.5 leading-[1.15] text-ink/85", big ? "text-[13px]" : "text-[10px]")}>{c.text}</p>
        <div className={clsx("mt-auto flex items-center justify-between gap-1 font-semibold uppercase tracking-wide text-ink/50", big ? "text-[10px]" : "text-[8px]")}>
          <span className={clsx(!big && !mini && "sr-only")}>{t.label}</span>
          {c.exhaust && <span>Jednorazowa</span>}
          {c.blackFlash && <span className="text-blood">黒閃</span>}
        </div>
      </div>
    </div>
  );
}
