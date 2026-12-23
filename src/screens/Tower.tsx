import clsx from "clsx";
import { ArrowLeft, Skull } from "lucide-react";
import { useGame } from "../store/game";
import { BOONS, FLOORS, isBossFloor, playerMaxHp } from "../game/tower";
import { getFighter } from "../game/roster";
import Talisman from "../ui/Talisman";
import { HpBar } from "../ui/Bars";

export default function Tower() {
  const run = useGame((s) => s.run);
  const enterFloor = useGame((s) => s.enterFloor);
  const go = useGame((s) => s.go);
  if (!run) return null;
  const me = getFighter(run.playerId);
  const foe = getFighter(run.enemyId);
  const max = playerMaxHp(run);
  const boss = isBossFloor(run.floor);

  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-[560px] flex-col px-4 pt-3" style={{ paddingBottom: "calc(16px + var(--safe-b))" }}>
      <header className="flex items-center gap-2">
        <button className="grid h-11 w-11 place-items-center text-bone-dim hover:text-bone" onClick={() => go("title")} aria-label="Menu główne">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="font-display text-3xl font-black uppercase leading-none">Wieża</h1>
        <span className="ml-auto label">Wyprawa zapisuje się sama</span>
      </header>

      <div className="mt-4 flex gap-4">
        {/* floor ladder */}
        <ol className="flex flex-col-reverse gap-1.5 pt-1" aria-label="Piętra Wieży">
          {Array.from({ length: FLOORS }, (_, i) => i + 1).map((n) => (
            <li
              key={n}
              aria-current={n === run.floor ? "step" : undefined}
              className={clsx(
                "grid h-9 w-12 place-items-center rounded-[3px] font-display text-lg font-black tabular",
                n < run.floor && "bg-bone/10 text-bone-mute line-through",
                n === run.floor && "bg-bone text-ink shadow-[0_0_20px_rgba(239,231,216,.35)]",
                n > run.floor && "border border-bone/15 text-bone-dim",
                isBossFloor(n) && n >= run.floor && n !== run.floor && "border-blood/60 text-blood",
              )}
            >
              {isBossFloor(n) && n !== run.floor ? <Skull className="h-4 w-4" aria-label={`Piętro ${n}, boss`} /> : n}
            </li>
          ))}
        </ol>

        {/* next opponent */}
        <section className="flex min-w-0 flex-1 flex-col">
          <div className={clsx("label", boss && "text-blood")}>{boss ? `Piętro ${run.floor}: boss` : `Piętro ${run.floor}`}</div>
          <h2 className="font-display text-4xl font-black uppercase leading-[0.9]">{foe.name}</h2>
          <p className="text-sm text-bone-dim">{foe.epithet} · {foe.grade}</p>
          <div className="relative mt-3 flex flex-1 items-center justify-center">
            <Talisman fighter={foe} charge={0.8} className="h-[min(38vh,280px)] aspect-[3/5] rotate-3 drop-shadow-[0_20px_30px_rgba(0,0,0,.7)]" />
            <span className="absolute -bottom-2 left-0 font-brush text-6xl text-bone/10" aria-hidden="true">対</span>
          </div>
          <p className="mt-3 text-[13px] leading-snug text-bone-dim">
            {foe.kit.domain ? <>Uważaj na Domenę: <span className="text-bone">{foe.kit.domain}</span>.</> : <>Ultimate: <span className="text-bone">{foe.kit.ultimate}</span>.</>}
            {" "}Wygrana odpieczętuje {foe.name.split(" ")[0]} na stałe.
          </p>
        </section>
      </div>

      <section className="panel mt-5 p-4" aria-label="Twój wojownik">
        <div className="flex items-center gap-3">
          <Talisman fighter={me} className="h-16 w-[38px] shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="font-display text-xl font-black uppercase leading-none">{me.name}</div>
            <div className="mt-1.5"><HpBar hp={run.hp} max={max} /></div>
          </div>
        </div>
        {run.boons.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Błogosławieństwa">
            {run.boons.map((id, i) => {
              const b = BOONS.find((x) => x.id === id)!;
              return <li key={`${id}-${i}`} className="rounded-[3px] border border-gold/40 px-2 py-0.5 text-xs text-gold" title={b.desc}>{b.name}</li>;
            })}
          </ul>
        )}
      </section>

      <button className="btn-primary mt-4 h-16 w-full text-2xl" onClick={enterFloor}>{run.battleLog.length > 0 ? "Wróć do walki" : `Walcz: piętro ${run.floor}`}</button>
    </main>
  );
}
