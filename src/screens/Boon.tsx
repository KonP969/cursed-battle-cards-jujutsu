import { useGame } from "../store/game";
import { BOONS, playerMaxHp } from "../game/tower";
import { play } from "../fx/audio";
import { HpBar } from "../ui/Bars";

const GLYPH: Record<string, string> = {
  "iron-body": "鉄", "heavy-fist": "拳", refined: "術", flow: "流", reservoir: "蓄", regen: "環",
  counter: "返", "bf-sense": "閃", devour: "喰", rct: "反", "second-wind": "息",
};

export default function Boon() {
  const run = useGame((s) => s.run);
  const pickBoon = useGame((s) => s.pickBoon);
  if (!run || !run.boonOffer) return null;
  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-[560px] flex-col px-4 pt-8" style={{ paddingBottom: "calc(16px + var(--safe-b))" }}>
      <div className="label text-gold">Piętro {run.floor} zdobyte</div>
      <h1 className="font-display text-[clamp(34px,10.5vw,56px)] font-black uppercase leading-[0.85]">Wybierz<br />błogosławieństwo</h1>
      <p className="mt-2 text-sm text-bone-dim">Zostaje z tobą do końca wyprawy.</p>
      <div className="mt-4"><HpBar hp={run.hp} max={playerMaxHp(run)} /></div>

      <ul className="mt-6 flex flex-col gap-3">
        {run.boonOffer.map((id, i) => {
          const b = BOONS.find((x) => x.id === id)!;
          return (
            <li key={id} className="animate-slide-up" style={{ animationDelay: `${i * 90}ms` }}>
              <button
                className="group relative flex w-full items-center gap-4 overflow-hidden rounded-[4px] bg-paper p-4 text-left text-ink transition hover:-translate-y-0.5 hover:shadow-[0_16px_30px_-12px_rgba(232,195,106,.5)]"
                onClick={() => { play("boon"); pickBoon(id); }}
              >
                <span className="absolute inset-y-0 left-0 w-2 bg-seal" aria-hidden="true" />
                <span className="ml-2 grid h-14 w-14 shrink-0 place-items-center rounded-[3px] border-2 border-seal font-brush text-4xl text-seal" aria-hidden="true">{GLYPH[id] ?? "福"}</span>
                <span>
                  <span className="block font-display text-2xl font-black uppercase leading-none">{b.name}</span>
                  <span className="mt-1 block text-[15px] leading-snug text-ink/75">{b.desc}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
