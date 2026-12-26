export interface ArtifactDef {
  id: string;
  name: string;
  kanji: string;
  text: string;
}

export const ARTIFACTS: readonly ArtifactDef[] = [
  { id: "pieczec", name: "Pieczęć Pośpiechu", kanji: "速", text: "Pierwsza karta w każdej turze kosztuje 1 mniej." },
  { id: "rezerwuar", name: "Rezerwuar", kanji: "蓄", text: "Zaczynasz każdą walkę z 40 energii." },
  { id: "bariera", name: "Kurtyna", kanji: "帳", text: "Zaczynasz każdą walkę z 12 bloku." },
  { id: "zeton", name: "Żeton Szkoły", kanji: "校", text: "+1 punkt akcji w pierwszej turze walki." },
  { id: "palec", name: "Palec Sukuny", kanji: "指", text: "Zaczynasz każdą walkę z +1 siły." },
  { id: "zwoj", name: "Zwój Technik", kanji: "巻", text: "Dobierasz 5 kart zamiast 4." },
  { id: "amulet", name: "Amulet Ochronny", kanji: "守", text: "+15 maks. HP." },
  { id: "umowa", name: "Krwawa Umowa", kanji: "契", text: "Po każdej wygranej walce leczysz 12 HP." },
  { id: "pierscien", name: "Pierścień Przepływu", kanji: "環", text: "+6 energii na początku każdej tury." },
];

const byId = new Map(ARTIFACTS.map((a) => [a.id, a]));
export const getArtifact = (id: string) => {
  const a = byId.get(id);
  if (!a) throw new Error(`Unknown artifact ${id}`);
  return a;
};
export const isArtifactId = (id: unknown): id is string => typeof id === "string" && byId.has(id);
