# Cursed Battle Cards — Jujutsu Kaisen

A cinematic card battle simulator set in the Jujutsu Kaisen universe. Pick two cursed sorcerers, watch the fight unfold round by round, and witness Domain Expansions tear through the battlefield.

![Tech Stack](https://img.shields.io/badge/React_18-TypeScript-blue) ![Vite](https://img.shields.io/badge/Vite-5-purple) ![Tailwind](https://img.shields.io/badge/Tailwind_CSS-3-cyan)

---

## Features

- **18 characters** from the JJK universe, each with unique stats and techniques
- **Structured battle events** — every round is one of 5 typed events rendered differently in the log:
  - `normal_attack` — standard hit
  - `special_attack` — character-specific technique (⚡)
  - `counter_attack` — reversal blow (↩)
  - `cursed_technique` — buff that amplifies the next attack (✦)
  - `domain_expansion` — fullscreen cinematic overlay, triggers once per fight when HP drops below 40%
- **Domain Expansion overlay** — darkened fullscreen takeover with character names, HP bars, and a screen-shake effect
- **Results screen** — winner card with gold glow, loser in grayscale, battle stats (rounds, max damage, special attacks, domain clash)
- **Web Share API** — share the battle result directly from the results screen (falls back to clipboard copy)
- Round-by-round animated log playback with 800ms delay per event

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 |
| Language | TypeScript |
| Build tool | Vite 5 (SWC) |
| Styling | Tailwind CSS 3 |
| UI components | shadcn/ui |
| State management | Zustand |

---

## Getting Started

```sh
# Clone the repo
git clone https://github.com/your-username/cursed-battle-cards-jujutsu.git
cd cursed-battle-cards-jujutsu

# Install dependencies
npm install

# Start dev server (http://localhost:8080)
npm run dev
```

```sh
# Production build
npm run build
```

---

## Project Structure

```
src/
├── components/
│   ├── Battle.tsx               # Main battle screen + log playback
│   ├── BattleLogEntry.tsx       # Per-event log entry with type-specific styling
│   ├── BattleResults.tsx        # Results screen with stats and share button
│   ├── CharacterCard.tsx        # Character selection card
│   ├── DomainExpansionOverlay.tsx  # Fullscreen Domain Expansion cinematic
│   └── ...
├── data/
│   └── characters.json          # 18 characters with stats, techniques, domain info
├── store/
│   └── battleStore.ts           # Zustand store for battle state
├── types/
│   └── index.ts                 # BattleEvent, BattleEventType, BattleStats, Character
├── utils/
│   └── battleUtils.ts           # Battle log generator (rollEventType, domain logic)
└── translations/
    └── pl.ts                    # Polish UI strings
```

---

## Battle Mechanics

Event probabilities per round (checked in priority order):

| Event | Chance | Condition |
|---|---|---|
| `domain_expansion` | 1× per fight | HP < 40% + `hasDomainExpansion: true` |
| `counter_attack` | ~20% | — |
| `special_attack` | ~30% | — |
| `cursed_technique` | ~15% | sets `nextAttackMultiplier = 1.5` |
| `normal_attack` | fallback | always available |

**Domain Expansion damage:** base × 2.0  
**Cursed Technique:** no immediate damage — next attack deals ×1.5

---

## License

MIT
