
import { BattleCalculation, BattleEvent, BattleEventType, BattleStats, Character, HpSnapshot } from "../types";

// ---------- helpers ----------

const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const getRandom = <T>(arr: T[]): T | undefined =>
  arr && arr.length ? pick(arr) : undefined;

export const getRandomCharacter = (characters: Character[]): Character =>
  pick(characters);

// ---------- round state & event type rolling ----------

interface RoundState {
  attackerHp: number;
  defenderHp: number;
  attackerUsedDomain: boolean;
  defenderUsedDomain: boolean;
  nextAttackMultiplier: number;
}

const rollEventType = (
  attacker: Character,
  state: RoundState
): BattleEventType => {
  // Domain Expansion: once per fight, HP < 40%, attacker has Domain
  if (
    !state.attackerUsedDomain &&
    attacker.hasDomainExpansion &&
    state.attackerHp < 40
  ) {
    return 'domain_expansion';
  }

  const roll = Math.random();
  if (roll < 0.15) return 'cursed_technique';
  if (roll < 0.35) return 'counter_attack';
  if (roll < 0.65) return 'special_attack';
  return 'normal_attack';
};

// ---------- event text generation ----------

const generateEventText = (
  type: BattleEventType,
  attacker: Character,
  defender: Character,
  damage: number,
  defenderHpAfter: number,
  techniqueName?: string
): string => {
  const technique = techniqueName ?? getRandom(attacker.abilities) ?? "Przeklęte Uderzenie";
  const eff = Math.random();
  const effect = getTechniqueEffect(eff);

  switch (type) {
    case 'normal_attack':
      return `${attacker.name} używa ${technique} — ${effect}! ${defender.name} otrzymuje ${damage} obrażeń. [${defender.name}: ${defenderHpAfter} HP]`;

    case 'special_attack':
      return `${attacker.name} kanalizuje energię przekleństwa — ${technique}! ${effect}! ${defender.name} otrzymuje ${damage} obrażeń. [${defender.name}: ${defenderHpAfter} HP]`;

    case 'counter_attack':
      return `${defender.name} atakuje, ale ${attacker.name} wyczuwa ruch i kontratakuje ${technique}! ${effect}! ${defender.name} otrzymuje ${damage} obrażeń. [${defender.name}: ${defenderHpAfter} HP]`;

    case 'cursed_technique':
      return `${attacker.name} skupia przeklętą energię — ${technique} wzmacnia kolejny cios. Moc przekleństwa gęstnieje wokół ciała.`;

    case 'domain_expansion':
      return `${attacker.name} otwiera ${attacker.domainName ?? "Domenę"}. Przestrzeń zmienia się. ${defender.name} nie jest w stanie uciec — traci ${damage} obrażeń. [${defender.name}: ${defenderHpAfter} HP]`;
  }
};

// ---------- opisowe efekty technik ----------

const getTechniqueEffect = (effectiveness: number): string => {
  const high = [
    "technika trafia w sam rdzeń przeklętej energii",
    "cios przebija osłonę jak igła przez papier",
    "fala zniszczenia rozbija gardę na strzępy",
    "precyzja mistrzowska — idealne trafienie",
    "eksplozja przeklętej energii przepala tarczę",
  ];
  const mid = [
    "siła uderzenia odrzuca przeciwnika w tył",
    "cios przebija się przez częściową obronę",
    "energia przenika powłokę ochronną",
    "atak trafia pod nieodpowiednim kątem, lecz boli",
    "technika łamie część defensywy",
  ];
  const low = [
    "grazing hit — ogon energii dosięga celu",
    "technika ledwo sięga, lecz zostawia ślad",
    "niepełne wykonanie — mimo to zadaje ból",
    "cios omija główną obronę, trafia w bok",
    "osłabiona wersja techniki przebija się przez szczelinę",
  ];

  if (effectiveness > 0.72) return pick(high);
  if (effectiveness > 0.38) return pick(mid);
  return pick(low);
};

// ---------- opis końcowego ciosu ----------

const generateFinalBlow = (
  winner: Character,
  loser: Character,
  ability: string,
  damage: number
): string => {
  const templates = [
    `☄️ ${winner.name} wyzwala ${ability} z całą mocą swojej przeklętej energii! Cios o sile ${damage} punktów rozrywa przestrzeń wokół ${loser.name} — fala uderzeniowa odrzuca go dziesiątki metrów!`,
    `🌀 ${winner.name} skupia gniew i rozpacz w jednym ruchu — ${ability}! Wiązka czystego zniszczenia o mocy ${damage} przeszywa ciało ${loser.name} na wylot!`,
    `⚡ ${winner.name} krzyczy nazwę techniki: "${ability}"! Niebo drżeje. ${damage} punktów przeklętej mocy wybucha prosto w ${loser.name} — koniec walki.`,
    `🔥 Ostatni ruch. ${winner.name} wykonuje ${ability} w pełnej formie — czegoś takiego ${loser.name} jeszcze nie widział. ${damage} obrażeń. Niemożliwe do uniknięcia.`,
    `🌑 ${winner.name} otwiera oczy — w nich pali się zimny ogień. ${ability}. Cisza. Potem huk, jakby piorun uderzył tuż obok. ${damage} obrażeń. ${loser.name} nie może tego zatrzymać.`,
  ];
  return pick(templates);
};

// ---------- scena po walce ----------

const generatePostBattleScene = (winner: Character, loser: Character): string => {
  const scenes = [
    `🌫️ Gdy kurz opada, ${loser.name} leży nieruchomo na ziemi. ${winner.name} stoi z ciężkim oddechem, przeklęta energia wciąż migocze wokół sylwetki — blada, wyczerpana, lecz żywa.`,
    `🌙 Cisza po walce jest ogłuszająca. ${winner.name} powoli odwraca się od pokonanego ${loser.name}. W powietrzu czuć zapach spalonej przeklętej energii i krwi.`,
    `⚔️ ${loser.name} pada na kolana. ${winner.name} opuszcza rękę — przeklęta energia gaśnie jak płomień świecy. Wokół nich — tylko gruzy i cisza.`,
    `🌑 ${winner.name} oddycha ciężko, rany zaczynają boleć z opóźnieniem. Spogląda na ${loser.name} — leży nieruchomo, ale żyje. Tym razem miał szczęście.`,
    `✨ Przeklęta energia rozprasza się powoli w powietrzu. ${winner.name} mruczy cicho: "To był dobry pojedynek." ${loser.name} nie odpowiada. Bitwa dobiegła końca.`,
    `🩸 Ziemia jest nasiąknięta przeklętą energią. ${loser.name} nie wstaje. ${winner.name} odwraca wzrok i idzie przed siebie — zwycięstwo tym razem nie smakuje słodko.`,
    `💨 Wicher przenosi echo walki przez miasto. ${winner.name} klęka na jedno kolano — też oberwał, i to solidnie. ${loser.name} leży kilkanaście metrów dalej, nieprzytomny. Koniec.`,
  ];
  return pick(scenes);
};

// ---------- główna funkcja generowania logu ----------

export const generateBattleLog = (
  charA: Character,
  charB: Character,
  scoreA: number,
  scoreB: number
): { log: BattleEvent[]; hpSnapshots: HpSnapshot[]; stats: BattleStats } => {
  const log: BattleEvent[] = [];
  const hpSnapshots: HpSnapshot[] = [];
  const winner = scoreA > scoreB ? charA : charB;
  const loser = scoreA > scoreB ? charB : charA;

  let hpA = 100;
  let hpB = 100;

  const snap = () => hpSnapshots.push({ hpA, hpB });

  const getHp = (c: Character) => c.id === charA.id ? hpA : hpB;
  const setHp = (c: Character, val: number) => {
    if (c.id === charA.id) hpA = val;
    else hpB = val;
  };
  const applyDmg = (target: Character, dmg: number, keepAlive = false) => {
    const floor = keepAlive ? 1 : 0;
    const current = getHp(target);
    setHp(target, Math.max(floor, current - dmg));
  };

  // Stats tracking
  let maxDamage = 0;
  let specialAttacksTotal = 0;
  const domainUsed: Record<string, boolean> = {};
  let domainClash = false;

  const multipliers: Record<string, number> = { [charA.id]: 1, [charB.id]: 1 };
  const usedDomain: Record<string, boolean> = { [charA.id]: false, [charB.id]: false };

  // Intro events
  log.push({
    type: 'normal_attack',
    attackerId: charA.id,
    defenderId: charB.id,
    damage: 0,
    attackerHpAfter: 100,
    defenderHpAfter: 100,
    text: `⚔️ Pojedynek rozpoczyna się pomiędzy ${charA.name} a ${charB.name}!`,
  });
  snap();

  log.push({
    type: 'normal_attack',
    attackerId: charA.id,
    defenderId: charB.id,
    damage: 0,
    attackerHpAfter: 100,
    defenderHpAfter: 100,
    text: `❤️  ${charA.name}: 100 HP  |  ${charB.name}: 100 HP`,
  });
  snap();

  // Fighter order by speed
  const fighters = [
    { char: charA, isWinner: charA.id === winner.id },
    { char: charB, isWinner: charB.id === winner.id },
  ].sort((a, b) => b.char.speed - a.char.speed);

  const exchanges = 4 + Math.floor(Math.random() * 3); // 4–6
  const mainExchanges = exchanges - 1;

  const loserTotalDmg = 100;
  const winnerTotalDmg = 55 + Math.floor(Math.random() * 26);
  const winnerDmgPerHit = Math.max(6, Math.floor((loserTotalDmg * 0.78) / mainExchanges));
  const loserDmgPerHit = Math.max(4, Math.floor((winnerTotalDmg * 0.78) / mainExchanges));

  for (let i = 0; i < mainExchanges; i++) {
    for (const fighter of fighters) {
      const opponent = fighter.char.id === charA.id ? charB : charA;
      const baseDmg = fighter.isWinner ? winnerDmgPerHit : loserDmgPerHit;

      const state: RoundState = {
        attackerHp: getHp(fighter.char),
        defenderHp: getHp(opponent),
        attackerUsedDomain: usedDomain[fighter.char.id],
        defenderUsedDomain: usedDomain[opponent.id],
        nextAttackMultiplier: multipliers[fighter.char.id],
      };

      const eventType = rollEventType(fighter.char, state);

      if (eventType === 'cursed_technique') {
        multipliers[fighter.char.id] = 1.5;
        const technique = getRandom(fighter.char.specialTechniques) ?? getRandom(fighter.char.abilities) ?? "Przeklęta Technika";
        log.push({
          type: 'cursed_technique',
          attackerId: fighter.char.id,
          defenderId: opponent.id,
          damage: 0,
          attackerHpAfter: getHp(fighter.char),
          defenderHpAfter: getHp(opponent),
          techniqueName: technique,
          text: generateEventText('cursed_technique', fighter.char, opponent, 0, getHp(opponent), technique),
        });
        snap();
        continue;
      }

      let damage = Math.max(3, baseDmg + Math.floor(Math.random() * 7) - 3);
      damage = Math.round(damage * multipliers[fighter.char.id]);
      multipliers[fighter.char.id] = 1;

      if (eventType === 'domain_expansion') {
        damage = Math.round(baseDmg * 2.0);
        usedDomain[fighter.char.id] = true;
        domainUsed[fighter.char.id] = true;
        if (usedDomain[opponent.id]) {
          domainClash = true;
        }
      }

      if (eventType === 'special_attack') {
        specialAttacksTotal++;
      }

      if (damage > maxDamage) maxDamage = damage;

      applyDmg(opponent, damage, !fighter.isWinner);
      const defHpAfter = getHp(opponent);

      const technique = eventType === 'domain_expansion'
        ? fighter.char.domainName ?? "Domena"
        : eventType === 'special_attack'
          ? getRandom(fighter.char.specialTechniques) ?? getRandom(fighter.char.abilities) ?? "Specjalna Technika"
          : getRandom(fighter.char.abilities) ?? "Przeklęte Uderzenie";

      log.push({
        type: eventType,
        attackerId: fighter.char.id,
        defenderId: opponent.id,
        damage,
        attackerHpAfter: getHp(fighter.char),
        defenderHpAfter: defHpAfter,
        techniqueName: technique,
        text: generateEventText(eventType, fighter.char, opponent, damage, defHpAfter, technique),
      });
      snap();
    }
  }

  // Desperate last attack from loser
  const loserAbility = getRandom(loser.abilities) ?? "Ostatni Atak";
  const desperateDmg = Math.max(4, loserDmgPerHit + Math.floor(Math.random() * 9) - 3);
  applyDmg(winner, desperateDmg, true);
  if (desperateDmg > maxDamage) maxDamage = desperateDmg;
  log.push({
    type: 'special_attack',
    attackerId: loser.id,
    defenderId: winner.id,
    damage: desperateDmg,
    attackerHpAfter: getHp(loser),
    defenderHpAfter: getHp(winner),
    techniqueName: loserAbility,
    text: `💥 ${loser.name} — z krwią w oczach — szarżuje z ${loserAbility}! ${winner.name} otrzymuje ${desperateDmg} obrażeń. [${winner.name}: ${getHp(winner)} HP]`,
  });
  snap();
  specialAttacksTotal++;

  // Focus before final blow
  log.push({
    type: 'normal_attack',
    attackerId: winner.id,
    defenderId: loser.id,
    damage: 0,
    attackerHpAfter: getHp(winner),
    defenderHpAfter: getHp(loser),
    text: `🌑 ${winner.name} skupia resztki przeklętej energii... Atmosfera gęstnieje.`,
  });
  snap();

  // Final blow
  const finalAbility = getRandom(winner.abilities) ?? "Ostateczna Technika";
  const remainingLoserHp = getHp(loser);
  applyDmg(loser, remainingLoserHp);
  if (remainingLoserHp > maxDamage) maxDamage = remainingLoserHp;
  log.push({
    type: 'special_attack',
    attackerId: winner.id,
    defenderId: loser.id,
    damage: remainingLoserHp,
    attackerHpAfter: getHp(winner),
    defenderHpAfter: 0,
    techniqueName: finalAbility,
    text: generateFinalBlow(winner, loser, finalAbility, remainingLoserHp),
  });
  snap();
  specialAttacksTotal++;

  log.push({
    type: 'normal_attack',
    attackerId: winner.id,
    defenderId: loser.id,
    damage: 0,
    attackerHpAfter: getHp(winner),
    defenderHpAfter: 0,
    text: `💀 ${loser.name} pada! 0 HP. ${winner.name} kończy walkę z ${getHp(winner)} HP.`,
  });
  snap();

  log.push({
    type: 'normal_attack',
    attackerId: winner.id,
    defenderId: loser.id,
    damage: 0,
    attackerHpAfter: getHp(winner),
    defenderHpAfter: 0,
    text: generatePostBattleScene(winner, loser),
  });
  snap();

  const stats: BattleStats = {
    rounds: exchanges,
    domainClash,
    maxDamage,
    specialAttacksTotal,
    domainExpansionUsed: domainUsed,
  };

  return { log, hpSnapshots, stats };
};

export const calculateBattleResult = (
  charA: Character,
  charB: Character
): BattleCalculation => {
  const randomFactorA = 0.85 + Math.random() * 0.3;
  const randomFactorB = 0.85 + Math.random() * 0.3;

  const scoreA = (charA.power * 1.2 + charA.defense + charA.speed * 0.8) * randomFactorA;
  const scoreB = (charB.power * 1.2 + charB.defense + charB.speed * 0.8) * randomFactorB;

  const winner = scoreA > scoreB ? charA : charB;
  const loser = scoreA > scoreB ? charB : charA;
  const { log, hpSnapshots, stats } = generateBattleLog(charA, charB, scoreA, scoreB);

  return { scoreA, scoreB, winner, loser, log, hpSnapshots, stats };
};
