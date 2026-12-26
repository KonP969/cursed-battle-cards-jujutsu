import Card from "./Card";
import type { FighterDef } from "../game/types";
import { COMBO_TIP, signatureIds } from "../game/cards";
import { playerMaxHp } from "../game/combat";
import Talisman from "./Talisman";

export default function FighterSheet({ f, locked = false }: { f: FighterDef; locked?: boolean }) {
  const sigs = Array.from(new Set(signatureIds(f.id)));
  return (
    <div>
      <div className="flex items-start gap-3">
        <Talisman fighter={f} locked={locked} className="h-24 w-[58px] shrink-0 drop-shadow-[0_10px_18px_rgba(0,0,0,.6)]" />
        <div className="min-w-0 flex-1">
          <div className="label" style={{ color: locked ? undefined : f.kit.color }}>{locked ? "Zapieczętowany · pokonaj w Wieży" : f.epithet}</div>
          <h2 className="font-display text-[26px] font-black uppercase leading-[0.9]">{f.name}</h2>
          <div className="mt-0.5 text-xs text-bone-mute">{f.grade} · {playerMaxHp(f.id)} HP · {f.kit.domain ? `Domena: ${f.kit.domain}` : `Ultimate: ${f.kit.ultimate}`}</div>
          {COMBO_TIP[f.id] && <p className="mt-1 text-[12px] leading-snug text-bone-dim">{COMBO_TIP[f.id]}</p>}
        </div>
      </div>
      <ul className="mt-2 flex gap-1.5 overflow-x-auto pb-1" aria-label="Karty postaci">
        {sigs.map((id) => <li key={id} className="shrink-0"><Card id={id} size="mini" className="!w-[106px] !h-[150px]" /></li>)}
      </ul>
    </div>
  );
}
