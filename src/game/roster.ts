import type { FighterDef } from "./types";

// Stats come from the v1 roster; kits are authored for the v2 duel rules.
export const ROSTER: readonly FighterDef[] = [
  {
    "id": "1",
    "portrait": "https://s4.anilist.co/file/anilistcdn/character/large/b127212-FVm2tD0erQ5B.png",
    "name": "Yuji Itadori",
    "epithet": "Tygrys Zachodu",
    "grade": "Specjalny",
    "tier": "mid",
    "power": 85,
    "defense": 75,
    "speed": 80,
    "bio": "Dobroduszny uczeń liceum, który staje się naczyniem dla Sukuny, potężnej klątwy. Dołączył do liceum Jujutsu, aby chronić innych i znaleźć wszystkie palce Sukuny.",
    "kit": {
      "technique": "Rozbieżna Pięść",
      "effect": "weaken",
      "domain": null,
      "ultimate": "Black Flash: Seria",
      "blackFlash": true,
      "kanji": "拳",
      "color": "#e2553a"
    }
  },
  {
    "id": "2",
    "portrait": "https://s4.anilist.co/file/anilistcdn/character/large/b126635-L0y3I92JSUkN.png",
    "name": "Megumi Fushiguro",
    "epithet": "Dziesięć Cieni",
    "grade": "Stopień 2",
    "tier": "mid",
    "power": 82,
    "defense": 78,
    "speed": 75,
    "bio": "Poważny i silny czarownik, który może przyzywać shikigami za pomocą techniki Dziesięciu Cieni. Jest synem Toji Fushiguro i został adoptowany przez klan Zenin.",
    "kit": {
      "technique": "Psy Wilcze",
      "effect": "bleed",
      "domain": "Ogród Cieni Chimery",
      "ultimate": null,
      "blackFlash": false,
      "kanji": "影",
      "color": "#5b6cff"
    }
  },
  {
    "id": "3",
    "portrait": "https://s4.anilist.co/file/anilistcdn/character/large/b133700-f6sOO3TcgLV6.png",
    "name": "Nobara Kugisaki",
    "epithet": "Młot i Gwoździe",
    "grade": "Stopień 3",
    "tier": "low",
    "power": 78,
    "defense": 65,
    "speed": 70,
    "bio": "Pewna siebie czarownica jujutsu pochodząca z prowincji. Używa techniki Słomianej Lalki, która pozwala jej atakować wrogów z dystansu za pomocą gwoździ i młotka.",
    "kit": {
      "technique": "Rezonans",
      "effect": "pierce",
      "domain": null,
      "ultimate": "Rezonans: Szpila",
      "blackFlash": false,
      "kanji": "釘",
      "color": "#e0466f"
    }
  },
  {
    "id": "4",
    "portrait": "https://s4.anilist.co/file/anilistcdn/character/large/b127691-9zqh1xpIubn7.png",
    "name": "Satoru Gojo",
    "epithet": "Najsilniejszy",
    "grade": "Specjalny",
    "tier": "high",
    "power": 100,
    "defense": 100,
    "speed": 100,
    "bio": "Najpotężniejszy żyjący czarownik jujutsu, Gojo posiada rzadkie połączenie techniki Bezgraniczności i Szóstego Oka. Uczy w Tokijskim Liceum Jujutsu.",
    "kit": {
      "technique": "Odwrócona Czerwień",
      "effect": "stun",
      "domain": "Nieskończona Pustka",
      "ultimate": null,
      "blackFlash": false,
      "kanji": "無",
      "color": "#5cc8ff"
    }
  },
  {
    "id": "5",
    "portrait": "https://s4.anilist.co/file/anilistcdn/character/large/b133701-rCQuDpHr3UZL.png",
    "name": "Sukuna",
    "epithet": "Król Klątw",
    "grade": "Specjalny",
    "tier": "high",
    "power": 98,
    "defense": 95,
    "speed": 95,
    "bio": "Legendarny przeklęty duch znany jako Król Klątw. Po śmierci jego palce stały się przeklętymi przedmiotami, a spożycie jednego z nich powoduje, że opętuje ciało Yujiego Itadoriego.",
    "kit": {
      "technique": "Rozcięcie",
      "effect": "bleed",
      "domain": "Złowroga Świątynia",
      "ultimate": null,
      "blackFlash": true,
      "kanji": "呪",
      "color": "#d1243a"
    }
  },
  {
    "id": "6",
    "portrait": "https://s4.anilist.co/file/anilistcdn/character/large/b134167-5TCytk45YByD.png",
    "name": "Maki Zenin",
    "epithet": "Niebiańskie Ograniczenie",
    "grade": "Stopień 3",
    "tier": "low",
    "power": 75,
    "defense": 82,
    "speed": 85,
    "bio": "Urodzona z Niebiańskim Ograniczeniem, które daje jej nadludzkie zdolności fizyczne w zamian za brak przeklętej energii. Jest ekspertką w walce przeklętymi broniami.",
    "kit": {
      "technique": "Mistrzostwo Broni",
      "effect": "pierce",
      "domain": null,
      "ultimate": "Smoczy Kieł",
      "blackFlash": false,
      "kanji": "武",
      "color": "#58b368"
    }
  },
  {
    "id": "7",
    "portrait": "https://s4.anilist.co/file/anilistcdn/character/large/b157115-kdhRYQdVhH95.png",
    "name": "Toge Inumaki",
    "epithet": "Mowa Przeklęta",
    "grade": "Stopień 3",
    "tier": "low",
    "power": 70,
    "defense": 65,
    "speed": 75,
    "bio": "Czarownik jujutsu, który rzadko mówi, ponieważ jego słowa są przepełnione przeklętą energią. Używa fraz związanych z składnikami żywności, aby rzucać swoje techniki.",
    "kit": {
      "technique": "„Nie ruszaj się”",
      "effect": "stun",
      "domain": null,
      "ultimate": "„Rozpadnij się”",
      "blackFlash": false,
      "kanji": "言",
      "color": "#3fb8a8"
    }
  },
  {
    "id": "8",
    "portrait": "https://s4.anilist.co/file/anilistcdn/character/large/b137974-9qnK3DPrvLKh.jpg",
    "name": "Panda",
    "epithet": "Rdzeń Goryla",
    "grade": "Stopień 3",
    "tier": "low",
    "power": 79,
    "defense": 85,
    "speed": 70,
    "bio": "Nie jest prawdziwą pandą, ale Nagle Zmutowanym Przeklętym Ciałem stworzonym przez Dyrektora Yagę. Posiada trzy rdzenie, które pozwalają mu przełączać się między różnymi formami.",
    "kit": {
      "technique": "Tryb Goryla",
      "effect": "weaken",
      "domain": null,
      "ultimate": "Wibrujący Cios",
      "blackFlash": false,
      "kanji": "熊",
      "color": "#c9c2b4"
    }
  },
  {
    "id": "9",
    "portrait": "https://s4.anilist.co/file/anilistcdn/character/large/b162722-btzdghBizxKS.jpg",
    "name": "Toji Fushiguro",
    "epithet": "Zabójca Czarowników",
    "grade": "Poza skalą",
    "tier": "high",
    "power": 95,
    "defense": 80,
    "speed": 97,
    "bio": "Ojciec Megumiego, znany jako Zabójca Czarowników. Urodził się z Niebiańskim Ograniczeniem, które całkowicie pozbawiło go przeklętej energii, ale dało mu nadludzkie zdolności fizyczne.",
    "kit": {
      "technique": "Odwrócona Włócznia Nieba",
      "effect": "pierce",
      "domain": null,
      "ultimate": "Łańcuch Tysiąca Mil",
      "blackFlash": false,
      "kanji": "天",
      "color": "#8f9a5b"
    }
  },
  {
    "id": "10",
    "portrait": "https://s4.anilist.co/file/anilistcdn/character/large/b129571-GHJk7gviHOOw.jpg",
    "name": "Yuta Okkotsu",
    "epithet": "Uczeń Specjalny",
    "grade": "Specjalny",
    "tier": "high",
    "power": 96,
    "defense": 88,
    "speed": 85,
    "bio": "Czarownik specjalnego stopnia, który posiada ogromne ilości przeklętej energii. Był związany z przeklętym duchem Riką, a teraz jest jednym z najpotężniejszych czarowników jujutsu.",
    "kit": {
      "technique": "Uścisk Riki",
      "effect": "weaken",
      "domain": "Autentyczna Wzajemna Miłość",
      "ultimate": null,
      "blackFlash": false,
      "kanji": "愛",
      "color": "#f2a7c3"
    }
  },
  {
    "id": "11",
    "portrait": "https://s4.anilist.co/file/anilistcdn/character/large/b133704-8wLTGjc234q2.png",
    "name": "Kento Nanami",
    "epithet": "Stosunek 7:3",
    "grade": "Stopień 1",
    "tier": "mid",
    "power": 80,
    "defense": 78,
    "speed": 72,
    "bio": "Były pracownik biurowy, który wrócił do pracy jako czarownik jujutsu. Jego technika Proporcji pozwala mu tworzyć słabe punkty w celu, dzieląc go w stosunku 7:3.",
    "kit": {
      "technique": "Technika Proporcji",
      "effect": "pierce",
      "domain": null,
      "ultimate": "Nadgodziny: Kolaps",
      "blackFlash": true,
      "kanji": "七",
      "color": "#d6b25e"
    }
  },
  {
    "id": "12",
    "portrait": "https://s4.anilist.co/file/anilistcdn/character/large/b133702-Y7JRG5vAvjIL.png",
    "name": "Mahito",
    "epithet": "Kształt Duszy",
    "grade": "Specjalny",
    "tier": "mid",
    "power": 88,
    "defense": 75,
    "speed": 82,
    "bio": "Przeklęty duch zrodzony z ludzkiej nienawiści do innych ludzi. Jego technika Bezczynnej Transfiguracji pozwala mu manipulować kształtem dusz, co czyni go niezwykle niebezpiecznym.",
    "kit": {
      "technique": "Bezczynna Transfiguracja",
      "effect": "weaken",
      "domain": "Samowcielenie Doskonałości",
      "ultimate": null,
      "blackFlash": false,
      "kanji": "魂",
      "color": "#7f8fb8"
    }
  },
  {
    "id": "13",
    "portrait": "https://s4.anilist.co/file/anilistcdn/character/large/b156991-niYjdp9CxO4w.png",
    "name": "Jogo",
    "epithet": "Klątwa Ziemi",
    "grade": "Specjalny",
    "tier": "high",
    "power": 90,
    "defense": 82,
    "speed": 78,
    "bio": "Przeklęty duch zrodzony z ludzkiego strachu przed wulkanami i katastrofami naturalnymi. Posiada niezwykłą moc ognia i jest jednym z najpotężniejszych przeklętych duchów.",
    "kit": {
      "technique": "Płomienie Katastrofy",
      "effect": "burn",
      "domain": "Trumna Żelaznej Góry",
      "ultimate": null,
      "blackFlash": false,
      "kanji": "火",
      "color": "#ff7a2e"
    }
  },
  {
    "id": "14",
    "portrait": "https://s4.anilist.co/file/anilistcdn/character/large/b157116-2jYQf3y8NeTZ.png",
    "name": "Choso",
    "epithet": "Śmierć Płodu",
    "grade": "Stopień 1",
    "tier": "mid",
    "power": 82,
    "defense": 76,
    "speed": 80,
    "bio": "Najstarszy z Obrazów Śmierci — hybryd człowieka i przeklętego ducha. Posiada technikę Manipulacji Krwią i jest niezwykle oddanym bratem.",
    "kit": {
      "technique": "Przeszywająca Krew",
      "effect": "bleed",
      "domain": null,
      "ultimate": "Supernowa",
      "blackFlash": false,
      "kanji": "血",
      "color": "#a3243f"
    }
  },
  {
    "id": "15",
    "portrait": "https://s4.anilist.co/file/anilistcdn/character/large/b137975-6TH7PiLWJaqy.png",
    "name": "Aoi Todo",
    "epithet": "Brat z Kiotu",
    "grade": "Stopień 1",
    "tier": "mid",
    "power": 88,
    "defense": 80,
    "speed": 83,
    "bio": "Ekscentryczny czarownik jujutsu z Kyoto, który uwielbia walkę. Jego technika Boogie Woogie pozwala mu zamieniać miejscami obiekty zawierające przeklętą energię klaśnięciem.",
    "kit": {
      "technique": "Boogie Woogie",
      "effect": "stun",
      "domain": null,
      "ultimate": "Black Flash: Klaśnięcie",
      "blackFlash": true,
      "kanji": "拍",
      "color": "#c58a4a"
    }
  },
  {
    "id": "16",
    "portrait": "https://s4.anilist.co/file/anilistcdn/character/large/b133699-FCnXaISgazAi.png",
    "name": "Suguru Geto",
    "epithet": "Mistrz Klątw",
    "grade": "Specjalny",
    "tier": "high",
    "power": 92,
    "defense": 85,
    "speed": 80,
    "bio": "Były najlepszy przyjaciel Gojo, który stał się zbrodniarzem jujutsu. Jego technika Manipulacji Przeklętymi Duchami pozwala mu pochłaniać i kontrolować przeklęte duchy.",
    "kit": {
      "technique": "Manipulacja Klątwami",
      "effect": "burn",
      "domain": null,
      "ultimate": "Maksimum: Uzumaki",
      "blackFlash": false,
      "kanji": "渦",
      "color": "#9b6bff"
    }
  },
  {
    "id": "17",
    "portrait": "https://s4.anilist.co/file/anilistcdn/character/large/b156848-Rf0tuoQCNyZV.png",
    "name": "Kasumi Miwa",
    "epithet": "Nowy Cień",
    "grade": "Stopień 3",
    "tier": "low",
    "power": 55,
    "defense": 58,
    "speed": 65,
    "bio": "Czarowniczka jujutsu z Kyoto, która jest skromna i pracowita. Mimo że uważa się za słabą, posiada umiejętność Prostej Domeny z Nowego Stylu Cienia.",
    "kit": {
      "technique": "Batto: Szybkie Cięcie",
      "effect": "bleed",
      "domain": null,
      "ultimate": "Prosta Domena: Iai",
      "blackFlash": false,
      "kanji": "刀",
      "color": "#4f8fe0"
    }
  },
  {
    "id": "18",
    "portrait": "https://s4.anilist.co/file/anilistcdn/character/large/b157866-UWDtYBoG71PD.png",
    "name": "Noritoshi Kamo",
    "epithet": "Dziedzic Kamo",
    "grade": "Stopień 2",
    "tier": "low",
    "power": 72,
    "defense": 70,
    "speed": 74,
    "bio": "Dziedzic klanu Kamo z Kyoto. Używa dziedzicznej techniki Manipulacji Krwią i jest poważnym, odpowiedzialnym czarownikiem, który szanuje tradycje swojego klanu.",
    "kit": {
      "technique": "Cięcie Krwi",
      "effect": "bleed",
      "domain": null,
      "ultimate": "Konwergencja",
      "blackFlash": false,
      "kanji": "弓",
      "color": "#c2413b"
    }
  }
];

export const STARTER_IDS: readonly string[] = ["1", "2", "3", "6"];

const byId = new Map(ROSTER.map((f) => [f.id, f]));

export function getFighter(id: string): FighterDef {
  const f = byId.get(id);
  if (!f) throw new Error(`Unknown fighter id: ${id}`);
  return f;
}

export const isFighterId = (id: unknown): id is string => typeof id === "string" && byId.has(id);
