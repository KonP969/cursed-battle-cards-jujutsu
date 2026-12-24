import type { FighterDef } from "../game/types";
import { EFFECT_NAME } from "../copy";
import Talisman from "./Talisman";

function StatRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-[72px] text-xs text-bone-dim">{label}</span>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-4">
        <div className="h-full bg-bone" style={{ width: `${value}%` }} />
      </div>
      <span className="w-7 text-right font-display text-sm font-bold tabular">{value}</span>
    </div>
  );
}

export default function FighterSheet({ f, locked = false }: { f: FighterDef; locked?: boolean }) {
  return (
    <div className="flex gap-4">
      <Talisman fighter={f} locked={locked} className="h-32 w-[77px] shrink-0 drop-shadow-[0_10px_18px_rgba(0,0,0,.6)]" />
      <div className="min-w-0 flex-1">
        <div className="label" style={{ color: locked ? undefined : f.kit.color }}>{locked ? "Zapieczętowany · pokonaj w Wieży" : f.epithet}</div>
        <h2 className="font-display text-[28px] font-black uppercase leading-[0.9]">{f.name}</h2>
        <div className="mt-0.5 text-xs text-bone-mute">{f.grade}</div>
        <div className="mt-2 space-y-1">
          <StatRow label="Siła" value={f.power} />
          <StatRow label="Obrona" value={f.defense} />
          <StatRow label="Szybkość" value={f.speed} />
        </div>
        <dl className="mt-2 space-y-0.5 text-[13px] leading-snug">
          <div><dt className="inline text-bone-dim">Technika: </dt><dd className="inline">{f.kit.technique} ({EFFECT_NAME[f.kit.effect].toLowerCase()})</dd></div>
          <div>
            <dt className="inline text-bone-dim">{f.kit.domain ? "Domena: " : "Ultimate: "}</dt>
            <dd className="inline">{f.kit.domain ?? f.kit.ultimate}</dd>
          </div>
          {f.kit.blackFlash && <div className="text-blood">Naturalny talent do Black Flash</div>}
        </dl>
      </div>
    </div>
  );
}
