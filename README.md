# Cursed Battle Cards: Pojedynek Klątw

A tactical, turn-based duel set in the Jujutsu Kaisen universe. Read your rival's declared intent, manage cursed energy, land a Black Flash with a perfectly timed tap, and open your Domain before they open theirs. Then climb a ten-floor Tower to unseal the whole roster.

**Play:** https://konp969.github.io/cursed-battle-cards-jujutsu/ (mobile-first, Polish UI)

![React 18](https://img.shields.io/badge/React_18-TypeScript-blue) ![Vite 5](https://img.shields.io/badge/Vite-5-purple) ![Vitest](https://img.shields.io/badge/tests-Vitest-green)

---

## How it plays

Every turn your rival shows its **intent** (honest, as in Slay the Spire), then you answer. Both moves resolve together, in speed order.

| Move | Cost | What it does |
|---|---|---|
| **Cios** (strike) | free | Reliable damage. Tap when the ring meets the seal for a **Black Flash** (x2.5 damage, +20 energy). Interrupts a focusing rival |
| **Technika** | 35 energy | Signature technique with a status effect: bleed, burn, weaken, stun, or guard pierce |
| **Blok** (guard) | free | -70% damage, +15 energy. Against a technique it triggers a **Riposta** |
| **Skupienie** (focus) | free | +40 energy, but you take +25% damage this turn |
| **Domena** | 100 energy, once | Rozszerzenie Domeny: your attacks are sure-hit for 3 turns. Two domains **clash** |
| **Ultimate** | 80 energy, once | For fighters without a domain. Massive damage that ignores guard |

**Wieża** (Tower) is a roguelite run:
- 10 floors, with bosses on floors 5 and 10.
- HP carries over between floors.
- After every win you choose 1 of 3 **blessings**.
- Every rival you defeat is unsealed permanently.
- Your progress is saved in the browser.

**Szybki pojedynek** (quick duel): any unlocked fighter against any fighter.

Game feel:
- hit-stop, screen shake, floating damage numbers and an HP bar with a delayed "ghost";
- full-screen Domain and Black Flash cinematics;
- synthesized WebAudio sound effects (no audio files) and Android vibration, each with a toggle;
- `prefers-reduced-motion` support.

The art is original: every character is an SVG **ofuda talisman** with a clan colour, a kanji and a grade seal. There are no hotlinked images, and fonts are self-hosted.

---

## Development

```sh
npm install
npm run dev      # http://localhost:8080/cursed-battle-cards-jujutsu/
npm test         # Vitest: engine, AI, tower, save
npm run lint
npm run build    # type-check + production build into dist/
```

Every push to `main` deploys to GitHub Pages through `.github/workflows/pages.yml`.

## Architecture

```
src/
├── game/            # pure, seeded game logic (no React, no DOM)
│   ├── engine.ts    # createBattle, legalMoves, resolveTurn -> { state, events }
│   ├── ai.ts        # weighted intent policy, difficulty 0..1
│   ├── tower.ts     # floors, bosses, blessings, run lifecycle
│   ├── save.ts      # localStorage save with validation (corrupt data -> defaults)
│   ├── roster.ts    # 18 fighters + kits
│   └── rng.ts       # mulberry32
├── store/game.ts    # Zustand: screen state machine, bridges engine and UI
├── screens/         # Title, Select/Collection, Tower, Battle, Boon, Result
├── ui/              # Talisman (SVG art), bars, icons
└── fx/              # audio synth, haptics, reduced motion
```

The engine is deterministic: the same state, seed and moves always produce the same turn. The UI only replays the returned event list with timing and effects. Balance was tuned with 400 simulated Tower runs: a player who reads intents clears the Tower in about 24% of runs, and random play does not get past floor 1.

---

Fan project, not affiliated with Gege Akutami, Shueisha or MAPPA.
