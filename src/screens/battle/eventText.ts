import type { BattleState, TurnEvent } from "../../game/types";
import { STATUS_NAME } from "../../copy";

const SOURCE: Record<string, string> = {
  bleed: "krwawienie", burn: "ogień", domainTick: "Domena", riposte: "riposta", domain: "Domena",
};

export function eventText(s: BattleState, e: TurnEvent): string {
  const n = (side: 0 | 1) => s.fighters[side].def.name;
  switch (e.kind) {
    case "move": return `${n(e.side)}: ${e.label}`;
    case "damage": {
      const extra = [e.blackFlash && "BLACK FLASH", e.guarded && "blok", SOURCE[e.source]].filter(Boolean).join(", ");
      return `${n(e.target)} −${e.amount}${extra ? ` (${extra})` : ""}`;
    }
    case "dodge": return `${n(e.side)} unika!`;
    case "riposte": return `${n(e.side)} wyprowadza ripostę!`;
    case "focus": return `${n(e.side)} skupia energię +${e.gained}${e.interrupted ? " (przerwane)" : ""}`;
    case "status": return `${n(e.target)}: ${STATUS_NAME[e.status]}`;
    case "domainOpen": return `${n(e.side)} otwiera Domenę: ${e.name}`;
    case "domainClash": return `Starcie Domen! Górą ${n(e.winner)}`;
    case "domainEnd": return `Domena ${n(e.side)} gaśnie`;
    case "stunned": return `${n(e.side)} jest ogłuszony`;
    case "heal": return `${n(e.side)} +${e.amount} HP`;
    case "ko": return `${n(e.side)} pada`;
  }
}
