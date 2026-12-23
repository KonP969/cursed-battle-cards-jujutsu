import { useGame } from "../store/game";
import { getFighter } from "../game/roster";
import { FLOORS } from "../game/tower";
import Talisman from "../ui/Talisman";

export default function Result() {
  const o = useGame((s) => s.outcome);
  const go = useGame((s) => s.go);
  const rematch = useGame((s) => s.rematch);
  const openTower = useGame((s) => s.openTower);
  if (!o) return null;
  const win = o.winner === 0;
  const me = getFighter(o.playerId);
  const foe = getFighter(o.enemyId);
  const runWon = o.runStatus === "won";

  const headline = runWon ? "Wieża zdobyta" : win ? "Zwycięstwo" : o.mode === "tower" ? "Koniec wyprawy" : "Porażka";
  const sub = runWon
    ? `${me.name} pokonał(a) wszystkie ${FLOORS} pięter.`
    : win
      ? o.mode === "tower" ? `Piętro ${o.floor} zdobyte.` : `${foe.name} pada.`
      : o.mode === "tower" ? `Polegasz na piętrze ${o.floor}. Odpieczętowane postacie zostają z tobą.` : `${foe.name} był(a) dziś silniejszy(a).`;

  return (
    <main className="relative mx-auto flex min-h-[100dvh] max-w-[560px] flex-col overflow-hidden px-5 pt-8" style={{ paddingBottom: "calc(16px + var(--safe-b))" }}>
      <div className={`pointer-events-none absolute -right-10 top-2 select-none font-brush text-[300px] leading-none ${win ? "text-gold/15" : "text-blood/15"}`} aria-hidden="true">
        {win ? "勝" : "敗"}
      </div>
      <h1 className={`relative font-display text-[64px] font-black uppercase leading-[0.82] ${win ? "text-bone" : "text-blood"}`}>{headline}</h1>
      <p className="relative mt-3 max-w-[34ch] text-[17px] leading-snug text-bone-dim">{sub}</p>

      <div className="relative mt-8 flex items-end justify-center gap-6">
        <Talisman fighter={me} charge={win ? 1 : 0.1} className={`h-48 aspect-[3/5] -rotate-3 ${win ? "" : "opacity-50 grayscale"}`} />
        <Talisman fighter={foe} charge={win ? 0.1 : 1} className={`h-40 aspect-[3/5] rotate-6 ${win ? "opacity-50 grayscale" : ""}`} />
      </div>

      {o.newlyUnlocked.length > 0 && (
        <div className="relative mt-6 rounded-[4px] border border-gold/50 bg-gold/10 px-4 py-3 animate-slide-up">
          <div className="label text-gold">Pieczęć zdjęta</div>
          <p className="font-display text-2xl font-black uppercase">{o.newlyUnlocked.map((id) => getFighter(id).name).join(", ")} w twojej kolekcji</p>
        </div>
      )}

      <dl className="relative mt-6 grid grid-cols-4 gap-2 border-y border-bone/10 py-4 text-center">
        <Stat label="Tury" value={o.turns} />
        <Stat label="Obrażenia" value={o.stats.damageDealt[0]} />
        <Stat label="Max cios" value={o.stats.maxHit[0]} />
        <Stat label="Black Flash" value={o.stats.blackFlashes[0]} />
      </dl>

      <div className="relative mt-auto grid gap-3 pt-6">
        {o.mode === "tower" && o.runStatus === "choosingBoon" && <button className="btn-primary h-16 text-2xl" onClick={() => go("boon")}>Wybierz błogosławieństwo</button>}
        {o.mode === "tower" && o.runStatus !== "choosingBoon" && <button className="btn-primary h-16 text-2xl" onClick={openTower}>Nowa wyprawa</button>}
        {o.mode === "duel" && <button className="btn-primary h-16 text-2xl" onClick={rematch}>Rewanż</button>}
        <button className="btn-ghost" onClick={() => go("title")}>Menu główne</button>
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-bone-mute">{label}</dt>
      <dd className="font-display text-2xl font-black tabular">{value}</dd>
    </div>
  );
}
