import { getFighter, ROSTER } from "./roster";
import type { CardDef, FighterDef } from "./types";

// Damage numbers in card text are base values; strength, weak, vulnerable and Domain modify them.

const SHARED: CardDef[] = [
  // starter
  { id: "cios", name: "Cios", cost: 1, type: "attack", rarity: "starter", text: "6 obrażeń.", play: (c) => { c.attack(6); } },
  { id: "blok", name: "Blok", cost: 1, type: "skill", rarity: "starter", text: "6 bloku.", play: (c) => c.block(6) },
  { id: "skupienie", name: "Skupienie", cost: 1, type: "skill", rarity: "starter", text: "+25 energii. Dobierz 1.", play: (c) => { c.ce(25); c.draw(1); } },
  // common reward pool
  { id: "seria", name: "Seria", cost: 1, type: "attack", rarity: "common", text: "3 obrażenia ×3.", play: (c) => { c.attack(3, { hits: 3 }); } },
  { id: "miazdzacy", name: "Miażdżący Cios", cost: 2, type: "attack", rarity: "common", text: "13 obrażeń. Odsłonięcie 2.", play: (c) => { c.attack(13); c.debuff("vulnerable", 2); } },
  { id: "zaslona", name: "Zasłona", cost: 2, type: "skill", rarity: "common", text: "15 bloku.", play: (c) => c.block(15) },
  { id: "kontra", name: "Kontra", cost: 1, type: "attack", rarity: "common", text: "5 obrażeń i 5 bloku.", play: (c) => { c.attack(5); c.block(5); } },
  { id: "przeplyw", name: "Przepływ", cost: 0, type: "skill", rarity: "common", exhaust: true, text: "Dobierz 2.", play: (c) => c.draw(2) },
  { id: "odwrocona", name: "Odwrócona Technika", cost: 1, type: "skill", rarity: "common", exhaust: true, text: "Ulecz 10 HP.", play: (c) => c.heal(10) },
  { id: "wzmocnienie", name: "Wzmocnienie", cost: 1, type: "power", rarity: "common", exhaust: true, text: "+2 siły do końca walki.", play: (c) => c.buff("strength", 2) },
  { id: "ciecie", name: "Szybkie Cięcie", cost: 0, type: "attack", rarity: "common", text: "4 obrażenia.", play: (c) => { c.attack(4); } },
  { id: "kuznia", name: "Kuźnia Energii", cost: 1, type: "skill", rarity: "common", exhaust: true, text: "+45 energii.", play: (c) => c.ce(45) },
  { id: "oslabiajacy", name: "Osłabiający Cios", cost: 1, type: "attack", rarity: "common", text: "5 obrażeń. Osłabienie 2.", play: (c) => { c.attack(5); c.debuff("weak", 2); } },
  { id: "lamanie", name: "Łamanie Gardy", cost: 1, type: "attack", rarity: "common", text: "Zdejmij blok rywala. 5 obrażeń.", play: (c) => { c.stripBlock(); c.attack(5); } },
  { id: "czujnosc", name: "Czujność", cost: 1, type: "skill", rarity: "common", text: "8 bloku. Dobierz 1.", play: (c) => { c.block(8); c.draw(1); } },
  // specials, granted at 100 energy
  { id: "domena", name: "Rozszerzenie Domeny", cost: 1, type: "special", rarity: "special", exhaust: true, text: "10 obrażeń. Przez 3 tury twoje ataki +50% i ignorują blok; rywal traci 8 HP co turę.", play: (c) => c.openDomain() },
];

const HEADLINERS: CardDef[] = [
  // Gojo
  { id: "blekit", owner: "4", name: "Błękit", cost: 1, type: "attack", rarity: "signature", text: "6 obrażeń. Błękit i Czerwień w jednej turze dają Purpurę.", play: (c) => { c.attack(6); c.mark("blue"); } },
  { id: "czerwien", owner: "4", name: "Czerwień", cost: 1, type: "attack", rarity: "signature", text: "Zdejmij blok rywala. 6 obrażeń. Łączy się z Błękitem.", play: (c) => { c.stripBlock(); c.attack(6); c.mark("red"); } },
  { id: "nieskonczonosc", owner: "4", name: "Nieskończoność", cost: 2, type: "skill", rarity: "signature", text: "Następny ruch rywala nie zada ci obrażeń.", play: (c) => c.infinity() },
  { id: "purpura", owner: "4", name: "Pustka: Purpura", cost: 1, type: "special", rarity: "special", exhaust: true, text: "30 obrażeń. Ignoruje blok.", play: (c) => { c.attack(30, { pierce: true }); } },
  // Nobara
  { id: "gwozdzie", owner: "3", name: "Gwoździe", cost: 1, type: "attack", rarity: "signature", text: "4 obrażenia. Wbij 3 gwoździe.", play: (c) => { c.attack(4); c.debuff("nails", 3); } },
  { id: "mlotek", owner: "3", name: "Młotek", cost: 1, type: "attack", rarity: "signature", text: "6 obrażeń. Wbij 1 gwóźdź.", play: (c) => { c.attack(6); c.debuff("nails", 1); } },
  {
    id: "rezonans", owner: "3", name: "Rezonans", cost: 1, type: "attack", rarity: "signature", text: "5 obrażeń za każdy gwóźdź (ignoruje blok). Zdejmuje gwoździe.",
    play: (c) => { const n = c.combat.enemy.st.nails; c.debuff("nails", -n); if (n > 0) c.attack(5 * n, { pierce: true }); },
  },
  // Yuji
  { id: "piesc", owner: "1", name: "Rozbieżna Pięść", cost: 1, type: "attack", rarity: "signature", blackFlash: true, text: "7 obrażeń. Tapnij w rytm: Black Flash ×2,5.", play: (c) => { c.attack(7); } },
  { id: "naczynie", owner: "1", name: "Ciało Naczynia", cost: 1, type: "skill", rarity: "signature", text: "6 bloku. +1 siły do końca walki.", play: (c) => { c.block(6); c.buff("strength", 1); } },
  // Megumi
  { id: "psy", owner: "2", name: "Psy Wilcze", cost: 1, type: "skill", rarity: "signature", text: "Przywołaj Psy: 4 obrażenia co turę przez 3 tury.", play: (c) => c.summon("Psy Wilcze", 4, 3) },
  { id: "nue", owner: "2", name: "Nue", cost: 2, type: "skill", rarity: "signature", text: "Przywołaj Nue: 8 obrażeń co turę przez 2 tury. Osłabienie 1.", play: (c) => { c.summon("Nue", 8, 2); c.debuff("weak", 1); } },
  { id: "cien", owner: "2", name: "Kryjówka w Cieniu", cost: 1, type: "skill", rarity: "signature", text: "7 bloku. Dobierz 1.", play: (c) => { c.block(7); c.draw(1); } },
  // Sukuna
  {
    id: "rozciecie", owner: "5", name: "Rozcięcie", cost: 1, type: "attack", rarity: "signature", text: "5 obrażeń, +1 za każde 5% HP, które stracił rywal.",
    play: (c) => { const e = c.combat.enemy; c.attack(5 + Math.floor((1 - e.hp / e.maxHp) * 20)); },
  },
  { id: "pociecie", owner: "5", name: "Pocięcie", cost: 2, type: "attack", rarity: "signature", text: "11 obrażeń. Krwawienie 4.", play: (c) => { c.attack(11); c.debuff("bleed", 4); } },
  { id: "fuga", owner: "5", name: "Ogień: Fuga", cost: 2, type: "attack", rarity: "signature", exhaust: true, text: "18 obrażeń. Podpalenie 3.", play: (c) => { c.attack(18); c.debuff("burn", 3); } },
];

const HEADLINER_SIGS: Record<string, string[]> = {
  "4": ["blekit", "czerwien", "nieskonczonosc"],
  "3": ["gwozdzie", "gwozdzie", "mlotek", "rezonans"],
  "1": ["piesc", "piesc", "naczynie"],
  "2": ["psy", "nue", "cien"],
  "5": ["rozciecie", "pociecie", "fuga"],
};

/** Signature technique + a stat-flavoured second card for every other fighter. */
function genericSignatures(f: FighterDef): CardDef[] {
  const k = f.kit;
  const dmg = 10 + Math.round(f.power * 0.04);
  const tech: CardDef = (() => {
    const base = { id: `tech-${f.id}`, owner: f.id, name: k.technique, type: "attack" as const, rarity: "signature" as const };
    switch (k.effect) {
      case "bleed": return { ...base, cost: 2, text: `${dmg} obrażeń. Krwawienie 4.`, play: (c) => { c.attack(dmg); c.debuff("bleed", 4); } };
      case "burn": return { ...base, cost: 2, text: `${dmg} obrażeń. Podpalenie 3.`, play: (c) => { c.attack(dmg); c.debuff("burn", 3); } };
      case "weaken": return { ...base, cost: 2, text: `${dmg} obrażeń. Osłabienie 2.`, play: (c) => { c.attack(dmg); c.debuff("weak", 2); } };
      case "pierce": return { ...base, cost: 2, text: `${dmg + 2} obrażeń. Ignoruje blok.`, play: (c) => { c.attack(dmg + 2, { pierce: true }); } };
      case "stun": return { ...base, cost: 2, exhaust: true, text: "5 obrażeń. Ogłusza: rywal traci swój ruch.", play: (c) => { c.attack(5); c.stun(); } };
    }
  })();
  const second: CardDef = k.blackFlash
    ? { id: `sig2-${f.id}`, owner: f.id, name: "Czarny Błysk", cost: 1, type: "attack", rarity: "signature", blackFlash: true, text: "7 obrażeń. Tapnij w rytm: Black Flash ×2,5.", play: (c) => { c.attack(7); } }
    : f.speed >= 85
    ? { id: `sig2-${f.id}`, owner: f.id, name: "Zryw", cost: 0, type: "attack", rarity: "signature", text: "4 obrażenia. Dobierz 1.", play: (c) => { c.attack(4); c.draw(1); } }
    : f.defense >= 82
      ? { id: `sig2-${f.id}`, owner: f.id, name: "Twarda Postawa", cost: 1, type: "skill", rarity: "signature", text: "10 bloku.", play: (c) => c.block(10) }
      : { id: `sig2-${f.id}`, owner: f.id, name: "Skupiony Cios", cost: 1, type: "attack", rarity: "signature", text: "8 obrażeń. +10 energii.", play: (c) => { c.attack(8); c.ce(10); } };
  return [tech, second];
}

const ULTIMATES: CardDef[] = ROSTER.filter((f) => !f.kit.domain).map((f) => ({
  id: `ult-${f.id}`, owner: f.id, name: f.kit.ultimate ?? "Ultimate", cost: 1, type: "special", rarity: "special", exhaust: true,
  text: "28 obrażeń. Ignoruje blok.", play: (c) => { c.attack(28, { pierce: true }); },
}));

const GENERIC = ROSTER.filter((f) => !HEADLINER_SIGS[f.id]).flatMap(genericSignatures);

export const CARDS: ReadonlyMap<string, CardDef> = new Map([...SHARED, ...HEADLINERS, ...GENERIC, ...ULTIMATES].map((c) => [c.id, c]));

export function getCard(id: string): CardDef {
  const c = CARDS.get(id);
  if (!c) throw new Error(`Unknown card: ${id}`);
  return c;
}
export const isCardId = (id: unknown): id is string => typeof id === "string" && CARDS.has(id);

export function signatureIds(fighterId: string): string[] {
  return HEADLINER_SIGS[fighterId] ?? [`tech-${fighterId}`, `sig2-${fighterId}`];
}

export function starterDeck(fighterId: string): string[] {
  getFighter(fighterId);
  return ["cios", "cios", "cios", "cios", "blok", "blok", "blok", "blok", "skupienie", ...signatureIds(fighterId)];
}

/** The card granted when cursed energy reaches 100. */
export const specialCardFor = (f: FighterDef) => (f.kit.domain ? "domena" : `ult-${f.id}`);

/** Strike-type cards that use the Black Flash timing ring for this fighter. */
export function usesBlackFlash(_f: FighterDef, cardId: string): boolean {
  return !!getCard(cardId).blackFlash;
}

/** Reward pool: this fighter's signatures (no specials) plus every common card. */
export function rewardPool(fighterId: string): string[] {
  const sigs = Array.from(new Set(signatureIds(fighterId)));
  const commons = SHARED.filter((c) => c.rarity === "common").map((c) => c.id);
  return [...sigs, ...sigs, ...commons];
}

/** One-line combo hint per fighter, for the rules sheet. */
export const COMBO_TIP: Record<string, string> = {
  "4": "Zagraj Błękit i Czerwień w jednej turze, a dostaniesz Purpurę: 30 obrażeń. Nieskończoność zatrzymuje cały atak rywala.",
  "3": "Gwoździe i Młotek wbijają gwoździe w rywala. Rezonans detonuje je wszystkie naraz: 5 za każdy.",
  "1": "Rozbieżna Pięść: tapnij w rytm. Każdy Black Flash z rzędu daje +2 do wszystkich ataków.",
  "2": "Shikigami zostają na polu i atakują same na koniec każdej twojej tury.",
  "5": "Rozcięcie bije tym mocniej, im więcej HP stracił rywal: dobijaj nim.",
};
