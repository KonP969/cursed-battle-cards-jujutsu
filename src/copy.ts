import { DOMAIN_COST, techCost, ULT_COST } from "./game/engine";
import type { FighterState, MoveId, StatusKind, TechniqueEffect } from "./game/types";

export const EFFECT_NAME: Record<TechniqueEffect, string> = {
  bleed: "Krwawienie",
  burn: "Podpalenie",
  weaken: "Osłabienie",
  stun: "Ogłuszenie (40%)",
  pierce: "Przebija blok",
};

export const STATUS_NAME: Record<StatusKind | "stun", string> = {
  bleed: "Krwawienie", burn: "Podpalenie", weaken: "Osłabienie", stun: "Ogłuszenie",
};

export function moveTitle(move: MoveId): string {
  return {
    strike: "Cios", technique: "Technika", guard: "Blok", focus: "Skupienie",
    domain: "Domena", ultimate: "Ultimate", stunned: "Ogłuszony",
  }[move];
}

export function moveDetail(f: FighterState, move: MoveId): string {
  switch (move) {
    case "strike": return "Tapnij w rytm: Black Flash x2,5";
    case "technique": return `${f.def.kit.technique} · ${EFFECT_NAME[f.def.kit.effect]}`;
    case "guard": return "−70% obrażeń · riposta na technikę";
    case "focus": return "+40 energii · ale +25% obrażeń";
    case "domain": return `${f.def.kit.domain} · trafia na pewno`;
    case "ultimate": return `${f.def.kit.ultimate} · przebija blok`;
    case "stunned": return "Tracisz turę";
  }
}

export function moveCost(f: FighterState, move: MoveId): number {
  if (move === "technique") return techCost(f);
  if (move === "domain") return DOMAIN_COST;
  if (move === "ultimate") return ULT_COST;
  return 0;
}

/** What the honest intent means for the player: the counterplay hint. */
export const INTENT_HINT: Record<MoveId, string> = {
  strike: "Blok zetnie obrażenia. Skupienie zostanie przerwane.",
  technique: "Zablokuj, a wyprowadzisz Ripostę.",
  guard: "Idealny moment na Skupienie.",
  focus: "Uderz Ciosem: przerwiesz i zadasz +25%.",
  domain: "Trafia na pewno przez 3 tury. Odpowiedz własną Domeną.",
  ultimate: "Przebija blok. Zadaj obrażenia, póki możesz.",
  stunned: "Ogłuszony. Darmowa tura!",
};

export const GRADE_SHORT = (grade: string) => grade.replace("Stopień ", "St. ");
