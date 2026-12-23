import { MoveIcon } from "../../ui/icons";
import type { MoveId } from "../../game/types";

const RULES: { move: MoveId; title: string; text: string }[] = [
  { move: "technique", title: "Czytaj zamiar", text: "Rywal zawsze pokazuje, co zrobi. Zamiar jest uczciwy: odpowiedz na niego." },
  { move: "guard", title: "Blok kontruje technikę", text: "Blok tnie obrażenia o 70%, a na technikę odpowiada ripostą." },
  { move: "strike", title: "Cios przerywa skupienie", text: "Tapnij w rytm pierścienia, by wyzwolić Black Flash: x2,5 obrażeń." },
  { move: "domain", title: "Energia to wszystko", text: "Skupienie ładuje energię. Przy 100 otwierasz Domenę, która trafia na pewno." },
];

export default function HowTo({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/80 p-3 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="howto-title">
      <div className="panel w-full max-w-md p-5 animate-slide-up">
        <h2 id="howto-title" className="font-display text-3xl font-black uppercase leading-none">Zasady walki</h2>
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
        <button className="btn-primary mt-5 w-full" onClick={onClose} autoFocus>Do walki</button>
      </div>
    </div>
  );
}
