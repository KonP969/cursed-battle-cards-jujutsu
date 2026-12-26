import { getCard } from "./cards";
import { canPlay, enemyIsSureHit, incomingPerHit } from "./combat";
import { Rng } from "./rng";
import type { Action, Combat } from "./types";

/**
 * Heuristic player used by tests and the balance simulation (not shipped as a hint).
 * "smart": blocks the telegraphed hit, plays specials and combos, then attacks.
 * "random": plays random affordable cards.
 */
export function botAction(c: Combat, style: "smart" | "random", rng: Rng): Action {
  const playable = c.player.hand.filter((h) => canPlay(c, h));
  if (playable.length === 0) return ["e"];
  if (style === "random") {
    if (rng.chance(0.15)) return ["e"];
    return ["p", rng.pick(playable).uid, rng.chance(0.3)];
  }
  const p = c.player;
  const e = c.enemy;
  const incoming = enemyIsSureHit(c) ? 0 : incomingPerHit(c) * Math.max(1, e.intent.hits);
  const score = (uid: number): number => {
    const id = p.hand.find((h) => h.uid === uid)!.id;
    const d = getCard(id);
    if (d.rarity === "special") return 100;
    if (id === "nieskonczonosc") return incomingPerHit(c) * e.intent.hits >= 12 && !p.infinity ? 90 : 1;
    if (id === "rezonans") return e.st.nails >= 3 ? 80 : 2;
    if (id === "psy" || id === "nue") return 55;
    if (id === "skupienie" || id === "kuznia") return p.specialGranted ? 5 : 30;
    if (d.type === "power") return 60;
    if (d.type === "skill" && /bloku/.test(d.text)) return p.block < incoming ? 70 : 8;
    if (id === "blekit" && p.marks.red) return 85;
    if (id === "czerwien" && p.marks.blue) return 85;
    if (d.type === "attack") return 40 + d.cost * 5;
    return 20;
  };
  const best = playable.map((h) => ({ h, s: score(h.uid) })).sort((a, b) => b.s - a.s)[0];
  if (best.s <= 5) return ["e"];
  return ["p", best.h.uid, rng.chance(0.45)];
}
