import { getCard, specialCardFor, usesBlackFlash } from "./cards";
import { Rng } from "./rng";
import { getFighter } from "./roster";
import type {
  CardCtx, CardInst, Combat, CombatEvent, EnemyState, Intent, IntentKind, PlayerState, Side, Statuses, StatusKey, StepResult,
} from "./types";

// ---------- tuning ----------

export const AP_PER_TURN = 3;
export const HAND_SIZE = 4;
export const HAND_LIMIT = 10;
export const CE_MAX = 100;
export const CE_PER_CARD = 5;
export const BLACK_FLASH_MULT = 2.5;
export const BF_STREAK_BONUS = 2;
export const DOMAIN_TURNS = 3;
export const DOMAIN_TICK = 8;
export const DOMAIN_OPEN_HIT = 10;
export const TURN_CAP = 40;

const noStatus = (): Statuses => ({ vulnerable: 0, weak: 0, bleed: 0, burn: 0, nails: 0, strength: 0 });

export const playerMaxHp = (fighterId: string, artifacts: readonly string[] = []) =>
  80 + Math.round(getFighter(fighterId).defense / 2) + (artifacts.includes("amulet") ? 15 : 0);

export const enemyBaseDamage = (e: Pick<EnemyState, "power" | "boss">) => Math.round((3 + e.power * 0.08) * (e.boss ? 1.15 : 1));

// ---------- setup ----------

export interface CreateCombatOptions {
  playerId: string;
  enemyId: string;
  seed: number;
  deck: readonly string[];
  artifacts?: readonly string[];
  playerHp?: number;
  enemyScale?: number;
  boss?: boolean;
}

export function createCombat(o: CreateCombatOptions): Combat {
  const def = getFighter(o.playerId);
  const edef = getFighter(o.enemyId);
  const artifacts = [...(o.artifacts ?? [])];
  const scale = o.enemyScale ?? 1;
  const boss = !!o.boss;
  const maxHp = playerMaxHp(o.playerId, artifacts);
  const emax = Math.round((70 + edef.defense * 0.5) * scale * (boss ? 1.4 : 1));
  const deck: CardInst[] = o.deck.map((id, i) => ({ uid: i + 1, id }));
  o.deck.forEach((id) => getCard(id));

  const player: PlayerState = {
    def, hp: o.playerHp === undefined ? maxHp : Math.max(1, Math.min(maxHp, Math.round(o.playerHp))), maxHp,
    block: 0, st: noStatus(), ap: 0, apMax: AP_PER_TURN, ce: artifacts.includes("rezerwuar") ? 40 : 0,
    hand: [], draw: [], discard: [], exhausted: [], summons: [], domainTurns: 0, specialGranted: false,
    marks: { blue: false, red: false }, bfStreak: 0, infinity: false, stunned: false, artifacts, cardsThisTurn: 0,
    handSize: HAND_SIZE + (artifacts.includes("zwoj") ? 1 : 0),
  };
  if (artifacts.includes("palec")) player.st.strength = 1;
  const enemy: EnemyState = {
    def: edef, power: Math.round(edef.power * scale), defense: Math.round(edef.defense * scale), speed: edef.speed,
    hp: emax, maxHp: emax, block: 0, st: noStatus(), intent: stunnedIntent(), domainTurns: 0, domainUsed: false,
    stunImmune: false, actions: 0, lastKind: null, boss,
  };
  const c: Combat = {
    seed: o.seed | 0, turn: 1, uid: deck.length + 1, player, enemy, winner: null,
    stats: { damageDealt: 0, damageTaken: 0, maxHit: 0, blackFlashes: 0, cardsPlayed: 0, domainClash: false },
  };
  const sim = new Sim(c);
  player.draw = sim.rng.shuffle(deck);
  enemy.intent = sim.planIntent();
  sim.startPlayerTurn(true);
  return sim.finish().state;
}

// ---------- queries ----------

export function cardCost(c: Combat, inst: CardInst): number {
  const base = getCard(inst.id).cost;
  const p = c.player;
  return p.artifacts.includes("pieczec") && p.cardsThisTurn === 0 ? Math.max(0, base - 1) : base;
}

export const canPlay = (c: Combat, inst: CardInst) => c.winner === null && cardCost(c, inst) <= c.player.ap;

/** Damage the declared intent would deal to the player per hit, before block. */
export function incomingPerHit(c: Combat): number {
  const i = c.enemy.intent;
  if (i.damage <= 0) return 0;
  return scaleToPlayer(c, i.damage);
}

function scaleToPlayer(c: Combat, base: number): number {
  const e = c.enemy;
  const p = c.player;
  let d = base + e.st.strength;
  if (e.st.weak > 0) d *= 0.75;
  if (p.st.vulnerable > 0) d *= 1.5;
  if (e.domainTurns > 0) d *= 1.3;
  return Math.max(0, Math.round(d));
}

export const enemyIsSureHit = (c: Combat) => c.enemy.domainTurns > 0 || c.enemy.intent.kind === "domain" || c.enemy.intent.pierce;

function stunnedIntent(): Intent {
  return { kind: "stunned", label: "Ogłuszony", damage: 0, hits: 0, block: 0, strength: 0, apply: [], pierce: false, stunPlayer: false };
}

// ---------- actions ----------

export interface PlayOptions {
  /** The player hit the Black Flash timing window. */
  blackFlash?: boolean;
}

export function playCard(input: Combat, uid: number, opts: PlayOptions = {}): StepResult {
  if (input.winner !== null) throw new Error("Combat is over");
  const idx = input.player.hand.findIndex((h) => h.uid === uid);
  if (idx < 0) throw new Error(`Card ${uid} is not in hand`);
  const inst = input.player.hand[idx];
  const cost = cardCost(input, inst);
  if (cost > input.player.ap) throw new Error(`Not enough AP for ${inst.id}`);

  const sim = new Sim(structuredClone(input));
  const p = sim.p;
  const def = getCard(inst.id);
  p.hand.splice(idx, 1);
  p.ap -= cost;
  p.cardsThisTurn += 1;
  sim.c.stats.cardsPlayed += 1;

  const bfCard = usesBlackFlash(p.def, inst.id);
  const bf = bfCard && !!opts.blackFlash;
  sim.ev.push({ kind: "card", id: inst.id, name: def.name, ...(bf ? { blackFlash: true } : {}) });
  if (bfCard) {
    if (bf) { sim.c.stats.blackFlashes += 1; } else { p.bfStreak = 0; }
  }
  sim.pendingBlackFlash = bf;
  def.play(sim.ctx());
  sim.pendingBlackFlash = false;
  if (bf) { p.bfStreak += 1; sim.gainCe(15); }
  if (sim.c.winner === null) sim.gainCe(CE_PER_CARD);

  if (def.exhaust || def.rarity === "special") p.exhausted.push(inst);
  else p.discard.push(inst);
  return sim.finish();
}

export function endTurn(input: Combat): StepResult {
  if (input.winner !== null) throw new Error("Combat is over");
  const sim = new Sim(structuredClone(input));
  const { p, e } = sim;

  // discard the hand
  p.discard.push(...p.hand);
  p.hand = [];

  // summons strike
  for (const s of p.summons) {
    if (sim.over()) break;
    sim.hitEnemy(s.dmg, { source: s.name });
    s.turns -= 1;
  }
  p.summons = p.summons.filter((s) => s.turns > 0);

  // player domain pressure
  if (!sim.over() && p.domainTurns > 0) {
    sim.damage(1, DOMAIN_TICK, 0, "Domena");
    p.domainTurns -= 1;
    if (p.domainTurns === 0) sim.ev.push({ kind: "domainEnd", side: 0 });
  }

  if (!sim.over()) sim.enemyAct();

  // round end: damage over time, then debuff decay
  for (const side of [1, 0] as Side[]) {
    if (sim.over()) break;
    const u = side === 0 ? p : e;
    if (u.st.bleed > 0) { sim.damage(side, u.st.bleed, 0, "Krwawienie"); u.st.bleed -= 1; }
    if (!sim.over() && u.st.burn > 0) { sim.damage(side, 4, 0, "Podpalenie"); u.st.burn -= 1; }
  }
  for (const u of [p, e]) {
    u.st.weak = Math.max(0, u.st.weak - 1);
    u.st.vulnerable = Math.max(0, u.st.vulnerable - 1);
  }

  if (!sim.over() && sim.c.turn >= TURN_CAP) {
    sim.c.winner = p.hp / p.maxHp >= e.hp / e.maxHp ? 0 : 1;
    sim.ev.push({ kind: "ko", side: sim.c.winner === 0 ? 1 : 0 });
  }
  if (!sim.over()) {
    e.intent = sim.planIntent();
    sim.c.turn += 1;
    sim.ev.push({ kind: "turn", turn: sim.c.turn });
    sim.startPlayerTurn(false);
  }
  return sim.finish();
}

// ---------- simulation core ----------

class Sim {
  c: Combat;
  rng: Rng;
  ev: CombatEvent[] = [];
  pendingBlackFlash = false;

  constructor(c: Combat) {
    this.c = c;
    this.rng = new Rng(c.seed);
  }
  get p() { return this.c.player; }
  get e() { return this.c.enemy; }
  over() { return this.c.winner !== null; }

  finish(): StepResult {
    this.c.seed = this.rng.seed;
    return { state: this.c, events: this.ev };
  }

  damage(target: Side, amount: number, blocked: number, source: string, blackFlash = false) {
    const u = target === 0 ? this.p : this.e;
    const dealt = Math.max(0, Math.min(u.hp, amount));
    u.hp -= dealt;
    this.ev.push({ kind: "damage", target, amount, blocked, source, ...(blackFlash ? { blackFlash: true } : {}) });
    if (target === 1) {
      this.c.stats.damageDealt += dealt;
      this.c.stats.maxHit = Math.max(this.c.stats.maxHit, amount);
    } else {
      this.c.stats.damageTaken += dealt;
    }
    if (u.hp <= 0 && this.c.winner === null) {
      this.c.winner = target === 0 ? 1 : 0;
      this.ev.push({ kind: "ko", side: target });
    }
  }

  hitEnemy(base: number, o: { pierce?: boolean; source: string; blackFlash?: boolean }): number {
    if (this.over()) return 0;
    const { p, e } = this;
    let d = base + p.st.strength + p.bfStreak * BF_STREAK_BONUS;
    if (p.st.weak > 0) d *= 0.75;
    if (e.st.vulnerable > 0) d *= 1.5;
    const domain = p.domainTurns > 0;
    if (domain) d *= 1.5;
    if (o.blackFlash) d *= BLACK_FLASH_MULT;
    let amount = Math.max(0, Math.round(d));
    let blocked = 0;
    if (!o.pierce && !domain && e.block > 0) {
      blocked = Math.min(e.block, amount);
      e.block -= blocked;
      amount -= blocked;
    }
    this.damage(1, amount, blocked, o.source, o.blackFlash);
    return amount;
  }

  hitPlayer(base: number, o: { pierce?: boolean; source: string }): number {
    if (this.over()) return 0;
    const { p, e } = this;
    if (p.infinity) {
      this.ev.push({ kind: "nullified" });
      return 0;
    }
    let amount = scaleToPlayer(this.c, base);
    let blocked = 0;
    const sure = o.pierce || e.domainTurns > 0;
    if (!sure && p.block > 0) {
      blocked = Math.min(p.block, amount);
      p.block -= blocked;
      amount -= blocked;
    }
    this.damage(0, amount, blocked, o.source);
    return amount;
  }

  gainCe(n: number) {
    const p = this.p;
    const before = p.ce;
    p.ce = Math.max(0, Math.min(CE_MAX, p.ce + n));
    if (p.ce !== before) this.ev.push({ kind: "energy", amount: p.ce - before });
    if (p.ce >= CE_MAX && !p.specialGranted) {
      p.specialGranted = true;
      this.addCard(specialCardFor(p.def));
    }
  }

  addCard(id: string) {
    const p = this.p;
    const inst = { uid: this.c.uid++, id };
    if (p.hand.length < HAND_LIMIT) p.hand.push(inst);
    else p.discard.push(inst);
    this.ev.push({ kind: "addCard", id, name: getCard(id).name });
  }

  drawCards(n: number) {
    const p = this.p;
    let drawn = 0;
    for (let i = 0; i < n; i++) {
      if (p.draw.length === 0) {
        if (p.discard.length === 0) break;
        p.draw = this.rng.shuffle(p.discard);
        p.discard = [];
      }
      if (p.hand.length >= HAND_LIMIT) break;
      p.hand.push(p.draw.pop()!);
      drawn += 1;
    }
    if (drawn > 0) this.ev.push({ kind: "draw", n: drawn });
  }

  startPlayerTurn(first: boolean) {
    const p = this.p;
    p.block = first && p.artifacts.includes("bariera") ? 12 : 0;
    p.ap = p.apMax + (first && p.artifacts.includes("zeton") ? 1 : 0) - (p.stunned ? 1 : 0);
    p.stunned = false;
    p.marks = { blue: false, red: false };
    p.cardsThisTurn = 0;
    if (!first && p.artifacts.includes("pierscien")) this.gainCe(6);
    this.drawCards(p.handSize);
  }

  openPlayerDomain() {
    const { p, e } = this;
    const name = p.def.kit.domain ?? "Domena";
    if (e.domainTurns > 0) {
      const winner = this.clashWinner();
      this.c.stats.domainClash = true;
      this.ev.push({ kind: "domainClash", winner });
      if (winner === 1) return; // your domain shatters
      e.domainTurns = 0;
      this.ev.push({ kind: "domainEnd", side: 1 });
    }
    p.domainTurns = DOMAIN_TURNS;
    this.ev.push({ kind: "domainOpen", side: 0, name });
    this.hitEnemy(DOMAIN_OPEN_HIT, { source: "Domena", pierce: true });
  }

  clashWinner(): Side {
    const { p, e } = this;
    const sp = p.def.power + (p.hp / p.maxHp) * 100 + this.rng.next() * 12;
    const se = e.power + (e.hp / e.maxHp) * 100 + this.rng.next() * 12;
    return sp >= se ? 0 : 1;
  }

  enemyAct() {
    const { p, e } = this;
    const i = e.intent;
    e.block = 0;
    this.ev.push({ kind: "enemyAct", intent: i.kind, label: i.label });
    switch (i.kind) {
      case "stunned":
        e.stunImmune = true;
        break;
      case "attack":
      case "heavy":
      case "debuff":
        for (let h = 0; h < i.hits; h++) this.hitPlayer(i.damage, { pierce: i.pierce, source: i.label });
        break;
      case "defend":
        e.block = i.block;
        this.ev.push({ kind: "block", side: 1, amount: i.block });
        break;
      case "domain": {
        e.domainUsed = true;
        let opened = true;
        if (p.domainTurns > 0) {
          const winner = this.clashWinner();
          this.c.stats.domainClash = true;
          this.ev.push({ kind: "domainClash", winner });
          if (winner === 0) opened = false;
          else { p.domainTurns = 0; this.ev.push({ kind: "domainEnd", side: 0 }); }
        }
        if (opened) {
          e.domainTurns = DOMAIN_TURNS + 1; // the opening action counts as the first
          this.ev.push({ kind: "domainOpen", side: 1, name: e.def.kit.domain ?? "Domena" });
          this.hitPlayer(i.damage, { pierce: true, source: "Domena" });
        }
        break;
      }
    }
    if (i.strength) e.st.strength += i.strength;
    if (!this.over()) {
      for (const a of i.apply) {
        p.st[a.key] += a.n;
        this.ev.push({ kind: "status", target: 0, key: a.key, n: a.n });
      }
      if (i.stunPlayer) {
        p.stunned = true;
        this.ev.push({ kind: "status", target: 0, key: "stun", n: 1 });
      }
    }
    if (i.kind !== "stunned") e.stunImmune = false;
    if (e.domainTurns > 0) {
      e.domainTurns -= 1;
      if (e.domainTurns === 0) this.ev.push({ kind: "domainEnd", side: 1 });
    }
    p.infinity = false;
    e.actions += 1;
    e.lastKind = i.kind;
  }

  planIntent(): Intent {
    const e = this.e;
    const base = enemyBaseDamage(e);
    const k = e.def.kit;
    const weights: [IntentKind, number][] = [
      ["attack", 40],
      ["heavy", e.actions >= 1 && e.lastKind !== "heavy" ? 26 : 0],
      ["defend", e.lastKind !== "defend" ? 16 : 0],
      ["debuff", e.actions >= 1 && e.lastKind !== "debuff" ? 10 : 0],
      ["domain", k.domain && !e.domainUsed && e.actions >= 3 && e.domainTurns === 0 ? (e.boss ? 70 : 40) : 0],
    ];
    const total = weights.reduce((t, [, w]) => t + w, 0);
    let roll = this.rng.next() * total;
    let kind: IntentKind = "attack";
    for (const [kk, w] of weights) {
      roll -= w;
      if (w > 0 && roll <= 0) { kind = kk; break; }
    }
    const blank: Intent = { kind, label: "", damage: 0, hits: 1, block: 0, strength: 0, apply: [], pierce: false, stunPlayer: false };
    switch (kind) {
      case "attack":
        if (e.speed >= 85) return { ...blank, label: "Atak", damage: Math.round(base * 0.6), hits: 2 };
        return { ...blank, label: "Atak", damage: base };
      case "heavy": {
        const out: Intent = { ...blank, label: k.technique, damage: Math.round(base * 1.5) };
        if (k.effect === "bleed") out.apply = [{ key: "bleed", n: 4 }];
        if (k.effect === "burn") out.apply = [{ key: "burn", n: 3 }];
        if (k.effect === "weaken") out.apply = [{ key: "weak", n: 2 }];
        if (k.effect === "pierce") out.pierce = true;
        if (k.effect === "stun") out.stunPlayer = true;
        return out;
      }
      case "defend":
        return { ...blank, label: "Obrona", hits: 0, block: Math.round(6 + e.defense * 0.08), strength: e.boss ? 3 : 2 };
      case "debuff":
        return { ...blank, label: "Klątwa", damage: Math.round(base * 0.5), apply: [{ key: "vulnerable", n: 2 }, { key: "weak", n: 2 }] };
      case "domain":
        return { ...blank, label: k.domain ?? "Domena", damage: Math.round(base * 1.3), pierce: true };
      default:
        return stunnedIntent();
    }
  }

  ctx(): CardCtx {
    // eslint-disable-next-line @typescript-eslint/no-this-alias -- the ctx object closes over the simulation
    const self = this;
    return {
      get combat() { return self.c; },
      attack(base, o = {}) {
        let total = 0;
        const hits = o.hits ?? 1;
        for (let h = 0; h < hits; h++) {
          const bf = self.pendingBlackFlash && h === 0;
          total += self.hitEnemy(base, { pierce: o.pierce, source: "card", blackFlash: bf });
        }
        self.pendingBlackFlash = false;
        return total;
      },
      block(n) {
        if (self.over()) return;
        self.p.block += n;
        self.ev.push({ kind: "block", side: 0, amount: n });
      },
      ce(n) { if (!self.over()) self.gainCe(n); },
      draw(n) { if (!self.over()) self.drawCards(n); },
      debuff(key: StatusKey, n) {
        if (self.over()) return;
        self.e.st[key] = Math.max(0, self.e.st[key] + n);
        if (n > 0) self.ev.push({ kind: "status", target: 1, key, n });
      },
      buff(key: StatusKey, n) {
        if (self.over()) return;
        self.p.st[key] += n;
        self.ev.push({ kind: "status", target: 0, key, n });
      },
      stun() {
        const e = self.e;
        if (self.over() || e.stunImmune || e.intent.kind === "stunned") return;
        e.intent = stunnedIntent();
        self.ev.push({ kind: "status", target: 1, key: "stun", n: 1 });
      },
      summon(name, dmg, turns) {
        if (self.over()) return;
        self.p.summons.push({ name, dmg, turns });
        self.ev.push({ kind: "summon", name });
      },
      addCard(id) { if (!self.over()) self.addCard(id); },
      heal(n) {
        const p = self.p;
        const amount = Math.min(p.maxHp - p.hp, n);
        if (amount > 0) { p.hp += amount; self.ev.push({ kind: "heal", side: 0, amount }); }
      },
      openDomain() { if (!self.over()) self.openPlayerDomain(); },
      infinity() {
        self.p.infinity = true;
        self.ev.push({ kind: "status", target: 0, key: "infinity", n: 1 });
      },
      mark(color) {
        const p = self.p;
        p.marks[color] = true;
        if (p.marks.blue && p.marks.red) {
          p.marks = { blue: false, red: false };
          self.addCard("purpura");
        }
      },
      stripBlock() { self.e.block = 0; },
    };
  }
}

// ---------- replay ----------

export function applyAction(c: Combat, a: import("./types").Action): StepResult {
  return a[0] === "e" ? endTurn(c) : playCard(c, a[1], { blackFlash: a[2] });
}

/** Replays recorded actions; stops at the first action that is no longer valid. */
export function replay(c: Combat, actions: readonly import("./types").Action[]): Combat {
  let s = c;
  for (const a of actions) {
    if (s.winner !== null) break;
    try { s = applyAction(s, a).state; } catch { break; }
  }
  return s;
}
