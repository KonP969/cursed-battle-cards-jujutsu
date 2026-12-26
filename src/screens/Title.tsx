import { Swords, Library, Volume2, VolumeX, Vibrate, VibrateOff } from "lucide-react";
import { useGame } from "../store/game";
import { FLOORS } from "../game/tower";
import { ROSTER } from "../game/roster";
import { getFighter } from "../game/roster";

export default function Title() {
  const save = useGame((s) => s.save);
  const run = useGame((s) => s.run);
  const openTower = useGame((s) => s.openTower);
  const openDuel = useGame((s) => s.openDuel);
  const go = useGame((s) => s.go);
  const toggle = useGame((s) => s.toggleSetting);
  const activeRun = run && (run.status === "fighting" || run.status === "reward") ? run : null;

  return (
    <main className="relative mx-auto flex min-h-[100dvh] max-w-[560px] flex-col overflow-hidden px-5 pb-8 pt-6">
      <div className="pointer-events-none absolute -right-24 top-6 select-none font-brush text-[420px] leading-none text-curse/10" aria-hidden="true">呪</div>

      <div className="flex justify-end gap-1">
        <button className="grid h-11 w-11 place-items-center text-bone-dim hover:text-bone" onClick={() => toggle("sound")} aria-label={save.settings.sound ? "Wycisz dźwięk" : "Włącz dźwięk"}>
          {save.settings.sound ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
        </button>
        <button className="grid h-11 w-11 place-items-center text-bone-dim hover:text-bone" onClick={() => toggle("haptics")} aria-label={save.settings.haptics ? "Wyłącz wibracje" : "Włącz wibracje"}>
          {save.settings.haptics ? <Vibrate className="h-5 w-5" /> : <VibrateOff className="h-5 w-5" />}
        </button>
      </div>

      <header className="relative mt-[8vh]">
        <div className="font-brush text-[120px] leading-[0.8] text-bone [text-shadow:0_0_50px_rgba(157,125,255,.55)]" aria-hidden="true">呪術</div>
        <h1 className="mt-4 font-display text-[64px] font-black uppercase leading-[0.82] tracking-[-0.01em]">
          Cursed<br />Battle<br /><span className="text-curse-glow">Cards</span>
        </h1>
        <p className="mt-4 max-w-[30ch] text-[17px] leading-snug text-bone-dim">
          Buduj talię technik, czytaj zamiary rywala i składaj combo postaci. Otwórz Domenę, zanim zrobi to on.
        </p>
      </header>

      <nav className="relative mt-auto flex flex-col gap-3 pt-10" aria-label="Menu główne">
        {activeRun ? (
          <button className="btn-primary h-16 text-2xl" onClick={openTower}>
            Wróć do Wieży
            <span className="font-body text-sm font-semibold normal-case tracking-normal text-ink/70">
              {getFighter(activeRun.playerId).name} · piętro {activeRun.floor}
            </span>
          </button>
        ) : (
          <button className="btn-primary h-16 text-2xl" onClick={openTower}>Wspinaczka na Wieżę</button>
        )}
        <div className="grid grid-cols-2 gap-3">
          <button className="btn-ghost" onClick={openDuel}><Swords className="h-5 w-5" /> Pojedynek</button>
          <button className="btn-ghost" onClick={() => go("collection")}><Library className="h-5 w-5" /> Kolekcja</button>
        </div>
        <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-bone/10 pt-4 text-center">
          <Stat label="Rekord" value={`${save.bestFloor}/${FLOORS}`} />
          <Stat label="Postacie" value={`${save.unlocked.length}/${ROSTER.length}`} />
          <Stat label="Black Flash" value={String(save.blackFlashes)} />
        </dl>
      </nav>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="label">{label}</dt>
      <dd className="font-display text-2xl font-black tabular">{value}</dd>
    </div>
  );
}
