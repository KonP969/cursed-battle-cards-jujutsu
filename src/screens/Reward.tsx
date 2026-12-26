import { useState } from "react";
import clsx from "clsx";
import { getArtifact } from "../game/artifacts";
import { runMaxHp } from "../game/tower";
import { useGame } from "../store/game";
import { play } from "../fx/audio";
import { HpBar } from "../ui/Bars";
import Card from "../ui/Card";

export default function Reward() {
  const run = useGame((s) => s.run);
  const pickCard = useGame((s) => s.pickCard);
  const pickArtifact = useGame((s) => s.pickArtifact);
  const [removing, setRemoving] = useState(false);
  if (!run || !run.reward) return null;
  const r = run.reward;

  if (r.cardDone && r.artifacts) {
    return (
      <Shell floor={run.floor} title="Wybierz artefakt" sub="Działa do końca wyprawy." hp={run.hp} max={runMaxHp(run)}>
        <ul className="mt-6 flex flex-col gap-3">
          {r.artifacts.map((id, i) => {
            const a = getArtifact(id);
            return (
              <li key={id} className="animate-slide-up" style={{ animationDelay: `${i * 80}ms` }}>
                <button
                  className="relative flex w-full items-center gap-4 overflow-hidden rounded-[4px] bg-paper p-4 text-left text-ink transition hover:-translate-y-0.5"
                  onClick={() => { play("boon"); pickArtifact(id); }}
                >
                  <span className="absolute inset-y-0 left-0 w-2 bg-seal" aria-hidden="true" />
                  <span className="ml-2 grid h-14 w-14 shrink-0 place-items-center rounded-[3px] border-2 border-seal font-brush text-4xl text-seal" aria-hidden="true">{a.kanji}</span>
                  <span>
                    <span className="block font-display text-2xl font-black uppercase leading-none">{a.name}</span>
                    <span className="mt-1 block text-[15px] leading-snug text-ink/75">{a.text}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <button className="btn-ghost mt-4 w-full" onClick={() => pickArtifact(null)}>Pomiń</button>
      </Shell>
    );
  }

  if (removing) {
    return (
      <Shell floor={run.floor} title="Usuń kartę" sub="Mniejsza talia to częściej twoje najlepsze karty." hp={run.hp} max={runMaxHp(run)}>
        <ul className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {run.deck.map((id, i) => (
            <li key={`${id}-${i}`}>
              <button className="w-full transition hover:-translate-y-1" onClick={() => { play("tap"); pickCard({ kind: "remove", index: i }); }} aria-label={`Usuń kartę`}>
                <Card id={id} />
              </button>
            </li>
          ))}
        </ul>
        <button className="btn-ghost mt-4 w-full" onClick={() => setRemoving(false)}>Wróć do nagród</button>
      </Shell>
    );
  }

  return (
    <Shell floor={run.floor} title="Nowa technika" sub="Wybierz kartę do talii. Każda wyprawa buduje inną talię." hp={run.hp} max={runMaxHp(run)}>
      <ul className="mt-6 flex justify-center gap-2">
        {r.cards.map((id, i) => (
          <li key={id} className="animate-slide-up" style={{ animationDelay: `${i * 90}ms` }}>
            <button className="block rounded-[6px] transition hover:-translate-y-1.5" onClick={() => { play("boon"); pickCard({ kind: "take", id }); }}>
              <Card id={id} size="mini" className="!w-[112px] !h-[158px]" />
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <button className={clsx("btn-ghost", run.deck.length <= 6 && "pointer-events-none opacity-40")} onClick={() => setRemoving(true)}>Usuń kartę</button>
        <button className="btn-ghost" onClick={() => pickCard({ kind: "skip" })}>Pomiń</button>
      </div>
      <p className="mt-3 text-center text-xs text-bone-mute">Talia: {run.deck.length} kart</p>
    </Shell>
  );
}

function Shell({ floor, title, sub, hp, max, children }: { floor: number; title: string; sub: string; hp: number; max: number; children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-[560px] flex-col px-4 pt-8" style={{ paddingBottom: "calc(16px + var(--safe-b))" }}>
      <div className="label text-gold">Piętro {floor} zdobyte</div>
      <h1 className="font-display text-[clamp(34px,10.5vw,56px)] font-black uppercase leading-[0.85]">{title}</h1>
      <p className="mt-2 text-sm text-bone-dim">{sub}</p>
      <div className="mt-4"><HpBar hp={hp} max={max} /></div>
      {children}
    </main>
  );
}
