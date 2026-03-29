
import { BattleCalculation, Character, HpSnapshot } from "../types";

export const calculateBattleResult = (
  charA: Character,
  charB: Character
): BattleCalculation => {
  const randomFactorA = 0.85 + Math.random() * 0.3;
  const randomFactorB = 0.85 + Math.random() * 0.3;

  const scoreA = (charA.power * 1.2 + charA.defense + charA.speed * 0.8) * randomFactorA;
  const scoreB = (charB.power * 1.2 + charB.defense + charB.speed * 0.8) * randomFactorB;

  const winner = scoreA > scoreB ? charA : charB;
  const loser  = scoreA > scoreB ? charB : charA;
  const { log, hpSnapshots } = generateBattleLog(charA, charB, scoreA, scoreB);

  return { scoreA, scoreB, winner, loser, log, hpSnapshots };
};

// ---------- helpers ----------

const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const getRandom = <T>(arr: T[]): T | undefined =>
  arr && arr.length ? pick(arr) : undefined;

export const getRandomCharacter = (characters: Character[]): Character =>
  pick(characters);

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
): { log: string[]; hpSnapshots: HpSnapshot[] } => {
  const log: string[] = [];
  const hpSnapshots: HpSnapshot[] = [];
  const winner = scoreA > scoreB ? charA : charB;
  const loser  = scoreA > scoreB ? charB : charA;

  // HP
  let hpA = 100;
  let hpB = 100;

  const snap = () => hpSnapshots.push({ hpA, hpB });

  const getHp   = (c: Character) => c.id === charA.id ? hpA : hpB;
  const applyDmg = (target: Character, dmg: number, keepAlive = false) => {
    const floor = keepAlive ? 1 : 0;
    if (target.id === charA.id) hpA = Math.max(floor, hpA - dmg);
    else                        hpB = Math.max(floor, hpB - dmg);
  };

  // Intro
  log.push(`⚔️ Pojedynek rozpoczyna się pomiędzy ${charA.name} a ${charB.name}!`);
  snap();
  log.push(`❤️  ${charA.name}: 100 HP  |  ${charB.name}: 100 HP`);
  snap();

  // Kolejność ataków wg szybkości
  const fighters = [
    { char: charA, isWinner: charA.id === winner.id },
    { char: charB, isWinner: charB.id === winner.id },
  ].sort((a, b) => b.char.speed - a.char.speed);

  const exchanges = 4 + Math.floor(Math.random() * 3); // 4–6 wymian

  // Budżet obrażeń: przegrywający traci 100 HP, wygrywający 55–80 HP
  const loserTotalDmg  = 100;
  const winnerTotalDmg = 55 + Math.floor(Math.random() * 26);

  const mainExchanges   = exchanges - 1;
  const winnerDmgPerHit = Math.max(6, Math.floor((loserTotalDmg  * 0.78) / mainExchanges));
  const loserDmgPerHit  = Math.max(4, Math.floor((winnerTotalDmg * 0.78) / mainExchanges));

  // Główne wymiany ciosów
  for (let i = 0; i < mainExchanges; i++) {
    for (const fighter of fighters) {
      const opponent = fighter.char.id === charA.id ? charB : charA;
      const ability   = getRandom(fighter.char.abilities) ?? "Przeklęte Uderzenie";
      const eff       = Math.random();
      const effect    = getTechniqueEffect(eff);
      const baseDmg   = fighter.isWinner ? winnerDmgPerHit : loserDmgPerHit;
      const damage    = Math.max(3, baseDmg + Math.floor(Math.random() * 7) - 3);

      applyDmg(opponent, damage, !fighter.isWinner);
      const opHp = getHp(opponent);

      const emoji = fighter.isWinner ? "⚡" : "💢";
      log.push(
        `${emoji} ${fighter.char.name} używa ${ability} — ${effect}! ` +
        `${opponent.name} otrzymuje ${damage} obrażeń. [${opponent.name}: ${opHp} HP]`
      );
      snap();
    }
  }

  // Desperacki ostatni atak przegrywającego
  const loserAbility = getRandom(loser.abilities) ?? "Ostatni Atak";
  const desperateDmg = Math.max(4, loserDmgPerHit + Math.floor(Math.random() * 9) - 3);
  applyDmg(winner, desperateDmg, true);
  const winnerHpAfterLast = getHp(winner);
  log.push(
    `💥 ${loser.name} — z krwią w oczach — szarżuje z ${loserAbility}! ` +
    `${winner.name} otrzymuje ${desperateDmg} obrażeń. [${winner.name}: ${winnerHpAfterLast} HP]`
  );
  snap();

  // Skupienie przed ostatecznym ciosem
  const finalAbility     = getRandom(winner.abilities) ?? "Ostateczna Technika";
  const remainingLoserHp = getHp(loser);
  log.push(`🌑 ${winner.name} skupia resztki przeklętej energii... Atmosfera gęstnieje.`);
  snap();

  // Ostateczny cios
  applyDmg(loser, remainingLoserHp);
  const winnerFinalHp = getHp(winner);
  log.push(generateFinalBlow(winner, loser, finalAbility, remainingLoserHp));
  snap();

  log.push(`💀 ${loser.name} pada! 0 HP. ${winner.name} kończy walkę z ${winnerFinalHp} HP.`);
  snap();

  log.push(generatePostBattleScene(winner, loser));
  snap();

  return { log, hpSnapshots };
};
