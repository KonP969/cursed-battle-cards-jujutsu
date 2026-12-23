import { useState } from "react";
import clsx from "clsx";
import { ArrowLeft, Lock } from "lucide-react";
import { ROSTER, getFighter } from "../game/roster";
import { useGame } from "../store/game";
import Talisman from "../ui/Talisman";
import FighterSheet from "../ui/FighterSheet";
import { play } from "../fx/audio";

/** Roster picker for Tower start, duel (player then rival), and the Collection view. */
export default function Select({ view = false }: { view?: boolean }) {
  const save = useGame((s) => s.save);
  const mode = useGame((s) => s.mode);
  const step = useGame((s) => s.pickStep);
  const duelPlayer = useGame((s) => s.duelPlayer);
  const pickPlayer = useGame((s) => s.pickPlayer);
  const pickEnemy = useGame((s) => s.pickEnemy);
  const back = useGame((s) => s.backFromSelect);
  const go = useGame((s) => s.go);

  const choosingRival = !view && mode === "duel" && step === "enemy";
  const isLocked = (id: string) => !save.unlocked.includes(id);
  const selectable = (id: string) => (choosingRival ? id !== duelPlayer : !isLocked(id));
  const first = ROSTER.find((f) => selectable(f.id) && f.id !== duelPlayer) ?? ROSTER[0];
  const [sel, setSel] = useState<string>(first.id);
  const selected = getFighter(sel);
  const selLocked = isLocked(sel);

  const title = view ? "Kolekcja" : choosingRival ? "Wybierz rywala" : mode === "tower" ? "Kto wchodzi do Wieży?" : "Wybierz wojownika";
  const sub = view
    ? `${save.unlocked.length} z ${ROSTER.length} odpieczętowanych. Pokonaj rywala w Wieży, aby zdjąć pieczęć.`
    : choosingRival ? "W pojedynku możesz zmierzyć się z każdym, także z zapieczętowanymi." : "Nowe postacie odpieczętowujesz, pokonując je w Wieży.";

  const confirm = () => {
    if (!selectable(sel)) return;
    play("tap");
    if (choosingRival) pickEnemy(sel);
    else pickPlayer(sel);
  };

  return (
    <main className="mx-auto flex h-[100dvh] max-w-[560px] flex-col">
      <header className="flex items-start gap-2 px-3 pt-3">
        <button className="grid h-11 w-11 shrink-0 place-items-center text-bone-dim hover:text-bone" onClick={() => (view ? go("title") : back())} aria-label="Wstecz">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="pt-1">
          <h1 className="font-display text-3xl font-black uppercase leading-none">{title}</h1>
          <p className="mt-1 max-w-[42ch] text-sm leading-snug text-bone-dim">{sub}</p>
        </div>
      </header>

      <ul className="grid flex-1 grid-cols-3 content-start gap-x-3 gap-y-4 overflow-y-auto px-4 pb-6 pt-4 sm:grid-cols-4" aria-label="Postacie">
        {ROSTER.map((f) => {
          const locked = isLocked(f.id);
          const showLocked = locked && !choosingRival;
          const disabled = !view && !selectable(f.id);
          return (
            <li key={f.id}>
              <button
                type="button"
                onClick={() => { setSel(f.id); play("tap"); }}
                aria-pressed={sel === f.id}
                aria-label={`${f.name}${locked ? ", zapieczętowany" : ""}`}
                className={clsx(
                  "group flex w-full flex-col items-center gap-1.5 rounded p-1 transition",
                  sel === f.id ? "bg-bone/10" : "hover:bg-bone/5",
                  disabled && f.id === duelPlayer && "opacity-30",
                )}
              >
                <div className={clsx("relative w-full transition-transform duration-200", sel === f.id ? "-translate-y-1 rotate-0" : "rotate-[-1.5deg]")}>
                  <Talisman fighter={f} locked={showLocked} charge={sel === f.id ? 0.9 : 0.25} className="aspect-[3/5] w-full drop-shadow-[0_10px_14px_rgba(0,0,0,.55)]" />
                  {showLocked && <Lock className="absolute bottom-2 right-2 h-4 w-4 text-bone-mute" aria-hidden="true" />}
                </div>
                <span className={clsx("line-clamp-1 text-center font-display text-[15px] font-bold uppercase leading-tight", showLocked ? "text-bone-mute" : "text-bone")}>
                  {showLocked ? "???" : f.name}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="border-t border-bone/10 bg-ink-2/95 px-4 pt-4 backdrop-blur" style={{ paddingBottom: "calc(16px + var(--safe-b))" }}>
        {view && selLocked ? (
          <div className="flex items-center gap-4">
            <Talisman fighter={selected} locked className="h-28 w-[67px] shrink-0" />
            <div>
              <h2 className="font-display text-2xl font-black uppercase">Zapieczętowany</h2>
              <p className="text-sm text-bone-dim">Spotkasz tę postać w Wieży. Pokonaj ją, by zdjąć pieczęć i zobaczyć kartę.</p>
            </div>
          </div>
        ) : (
          <FighterSheet f={selected} />
        )}
        {view ? (
          !selLocked && <p className="mt-3 text-[13px] leading-snug text-bone-dim">{selected.bio}</p>
        ) : (
          <button className="btn-primary mt-4 w-full" disabled={!selectable(sel)} onClick={confirm}>
            {selectable(sel)
              ? choosingRival ? `Walcz z: ${selected.name}` : mode === "tower" ? `Wejdź do Wieży jako ${selected.name.split(" ")[0]}` : `Wybierz: ${selected.name}`
              : sel === duelPlayer ? "To twój wojownik" : "Zapieczętowany. Pokonaj go w Wieży"}
          </button>
        )}
      </div>
    </main>
  );
}
