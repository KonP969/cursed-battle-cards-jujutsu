import { MoveIcon } from "../../ui/icons";
import type { MoveId } from "../../game/types";

const RULES: { move: MoveId; title: string; text: string }[] = [
  { move: "technique", title: "1. Spójrz na zamiar rywala", text: "Fioletowy pasek u góry mówi, co rywal zrobi w tej turze. Nigdy nie kłamie." },
  { move: "guard", title: "2. Stuknij przycisk w złotej ramce", text: "„Polecane” to najlepsza odpowiedź na ten zamiar. Na początek po prostu za nim idź." },
  { move: "strike", title: "3. Cios: tapnij w rytm", text: "Po Ciosie pojawi się kurczący się pierścień. Tapnij, gdy dotknie okręgu: to Black Flash, x2,5 obrażeń." },
  { move: "domain", title: "4. Zbieraj energię", text: "Fioletowe kreski pod HP to energia. Skupienie daje +40. Przy 100 otwierasz Domenę, która trafia na pewno." },
];

export default function HowTo({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/80 p-3 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="howto-title">
      <div className="panel w-full max-w-md p-5 animate-slide-up">
        <h2 id="howto-title" className="font-display text-3xl font-black uppercase leading-none">Jak grać</h2>
        <ul className="mt-4 space-y-3">
          {RULES.map((r) => (
            <li key={r.title} className="flex gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-curse/15 text-curse-glow"><MoveIcon move={r.move} /></span>
              <div>
                <h3 className="font-display text-lg font-bold uppercase leading-tight">{r.title}</h3>
                <p className="text-sm leading-snug text-bone-dim">{r.text}</p>
              </div>
            </li>
          ))}
        </ul>
        <button className="btn-primary mt-5 w-full" onClick={onClose} autoFocus>Rozumiem, walczę</button>
      </div>
    </div>
  );
}
