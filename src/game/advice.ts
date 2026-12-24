import { legalMoves } from "./engine";
import type { BattleState, MoveId } from "./types";

/**
 * The counter to the rival's declared intent, for the "Polecane" highlight.
 * A teaching aid, not an optimal solver: it encodes the rock-paper-scissors core.
 */
export function recommendMove(s: BattleState): MoveId {
  const legal = legalMoves(s, 0);
  if (legal.length === 1) return legal[0];
  const has = (m: MoveId) => legal.includes(m);
  const signature: MoveId | null = has("domain") ? "domain" : has("ultimate") ? "ultimate" : null;
  const damage: MoveId = has("technique") ? "technique" : "strike";

  switch (s.intent) {
    case "technique":
      return "guard"; // riposte
    case "strike":
      return signature ?? "guard";
    case "focus":
      return signature ?? damage; // they take +25%, a hit interrupts
    case "guard":
      return signature ?? (s.fighters[0].ce < 100 ? "focus" : "strike");
    case "domain":
      return signature ?? damage; // guard does not stop sure-hit attacks
    case "ultimate":
      return signature ?? damage; // ultimate ignores guard: trade damage
    case "stunned":
      return signature ?? damage;
    default:
      return "strike";
  }
}

export const RECOMMEND_REASON: Record<MoveId, string> = {
  guard: "Zablokuj: zetniesz obrażenia, a na technikę oddasz ripostę.",
  strike: "Uderz: rywal jest odsłonięty.",
  technique: "Technika: rywal jest odsłonięty, wbij mocny cios.",
  focus: "Rywal się broni. Zbierz energię bez ryzyka.",
  domain: "Masz 100 energii: otwórz Domenę!",
  ultimate: "Twój ultimate jest gotowy: użyj go!",
  stunned: "Jesteś ogłuszony.",
};
