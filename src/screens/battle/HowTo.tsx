import { COMBO_TIP } from "../../game/cards";
import type { FighterDef } from "../../game/types";

const RULES: { n: string; title: string; text: string }[] = [
  { n: "1", title: "Patrz na zamiar rywala", text: "Dymek przy rywalu mówi, co zrobi na koniec tury i ile zada obrażeń. Nigdy nie kłamie." },
  { n: "2", title: "Masz 3 punkty akcji", text: "Stuknij kartę, żeby ją zagrać. Liczba w kółku to koszt. Co turę dobierasz 4 nowe karty." },
  { n: "3", title: "Blok chroni tylko w tej turze", text: "Zablokuj tyle, ile nadchodzi, albo zaryzykuj i bij. Potem stuknij „Zakończ turę”." },
  { n: "4", title: "Energia daje Domenę", text: "Każda karta ładuje energię. Przy 100 dostajesz kartę Domeny albo ultimate." },
];

export default function HowTo({ fighter, onClose }: { fighter: FighterDef; onClose: () => void }) {
  const tip = COMBO_TIP[fighter.id];
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/80 p-3 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="howto-title">
      <div className="panel max-h-[92dvh] w-full max-w-md overflow-y-auto p-5 animate-slide-up">
        <h2 id="howto-title" className="font-display text-3xl font-black uppercase leading-none">Jak grać</h2>
        <ul className="mt-4 space-y-3">
          {RULES.map((r) => (
            <li key={r.n} className="flex gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-curse/20 font-display text-xl font-black text-curse-glow">{r.n}</span>
              <div>
                <h3 className="font-display text-lg font-bold uppercase leading-tight">{r.title}</h3>
                <p className="text-sm leading-snug text-bone-dim">{r.text}</p>
              </div>
            </li>
          ))}
        </ul>
        {tip && (
          <div className="mt-4 rounded border border-gold/40 bg-gold/10 p-3">
            <div className="label text-gold">Combo: {fighter.name}</div>
            <p className="mt-0.5 text-sm leading-snug">{tip}</p>
          </div>
        )}
        <button className="btn-primary mt-5 w-full" onClick={onClose} autoFocus>Do walki</button>
      </div>
    </div>
  );
}
