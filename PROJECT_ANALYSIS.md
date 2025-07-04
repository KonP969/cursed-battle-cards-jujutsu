# Project Analysis: Przeklęte Karty do Pojedynków (Jujutsu Kaisen Battle Cards)

## Project Overview

This is a **fan-made Jujutsu Kaisen battle card game** web application built with modern React technologies. The project allows users to select characters from the Jujutsu Kaisen anime/manga series and engage them in simulated battles.

## Tech Stack

### Core Technologies
- **React 18.3.1** - Main UI framework
- **TypeScript** - Type safety and development experience
- **Vite** - Fast build tool and development server
- **Tailwind CSS 3.4.11** - Utility-first CSS framework
- **React Router DOM 6.26.2** - Client-side routing

### State Management & Data
- **Zustand 4.5.6** - Lightweight state management
- **TanStack React Query 5.56.2** - Server state management and caching

### UI Components & Styling
- **shadcn/ui** - Modern, accessible UI component library built on Radix UI
- **Radix UI** - Comprehensive collection of low-level UI primitives
- **Lucide React** - Beautiful, customizable icons
- **Tailwind CSS Animate** - CSS animations
- **Custom Jujutsu Kaisen theme** with cyan/purple color scheme

### Form & Validation
- **React Hook Form 7.53.0** - Performant forms with easy validation
- **Zod 3.23.8** - TypeScript-first schema validation

### Additional Features
- **Sonner** - Toast notifications
- **next-themes** - Theme switching support
- **date-fns** - Date manipulation utilities
- **Embla Carousel** - Touch-friendly carousel

## Project Structure

```
src/
├── components/           # React components
│   ├── ui/              # shadcn/ui components (50+ components)
│   ├── Battle.tsx       # Battle simulation interface
│   ├── CharacterCard.tsx # Character display component  
│   └── CharacterSelection.tsx # Character selection interface
├── data/
│   └── characters.json  # Character database (8 characters)
├── hooks/               # Custom React hooks
├── lib/                 # Utility libraries
├── pages/
│   ├── Index.tsx        # Main application page
│   └── NotFound.tsx     # 404 page
├── store/
│   └── battleStore.ts   # Zustand store for battle state
├── translations/
│   └── pl.ts           # Polish language translations
├── types/
│   └── index.ts        # TypeScript type definitions
├── utils/
│   ├── battleUtils.ts  # Battle calculation logic
│   ├── imageUtils.ts   # Image management utilities
│   └── translation.ts  # Translation helper functions
├── App.tsx             # Main app component with routing
├── main.tsx            # React app entry point
└── index.css           # Global styles and custom CSS classes
```

## Core Features

### 1. Character Selection System
- **8 Jujutsu Kaisen characters** available (Yuji Itadori, Megumi Fushiguro, Nobara Kugisaki, Satoru Gojo, Sukuna, Maki Zenin, Toge Inumaki, Panda)
- **Random character selection** for quick battles
- **Manual character browsing** with hover overlays for selection
- **Character cards** displaying stats, abilities, and images

### 2. Battle System
- **Turn-based battle simulation** with animated countdown
- **Statistical battle calculation** based on Power, Defense, and Speed stats
- **Random factors** (0.85-1.15x multiplier) for battle variability
- **Dynamic battle log** generation with character-specific abilities
- **Winner/loser visual feedback** with animations

### 3. Character Data Model
Each character has:
- **Basic info**: Name, aliases, grade (Special, 1-4, Unknown)
- **Combat stats**: Power, Defense, Speed (0-100 scale)
- **Abilities**: Array of signature techniques
- **Biography**: Character background in Polish
- **Image**: Character portrait

### 4. Internationalization
- **Polish language support** with comprehensive translations
- **Modular translation system** using key-value pairs
- **Dynamic message formatting** with parameter substitution

### 5. Modern UI/UX
- **Jujutsu Kaisen-themed design** with dark background and neon accents
- **Glass morphism effects** and gradient backgrounds
- **Responsive design** for mobile and desktop
- **Custom animations**: floating, pulse, shake, flip effects
- **Toast notifications** for user feedback

## Technical Implementation Details

### State Management (Zustand)
The application uses a single store (`battleStore.ts`) managing:
- Character data loading
- Fighter selection (A & B slots)
- Battle execution and results
- Battle history (last 10 battles)
- Loading and progress states

### Battle Calculation Algorithm
```typescript
// Core battle formula
scoreA = (power * 1.2 + defense + speed * 0.8) * randomFactor
scoreB = (power * 1.2 + defense + speed * 0.8) * randomFactor

// Power is weighted 1.2x, speed is weighted 0.8x
// Random factor adds unpredictability (±15%)
```

### Styling Architecture
- **Custom CSS variables** for consistent theming
- **Tailwind utility classes** for rapid development
- **Component-specific styles** using CSS-in-JS patterns
- **Custom animations** defined in Tailwind config
- **Glass card effects** for modern aesthetic

### Image Management
- **AniList API integration** for fetching character images
- **Image caching** system for performance
- **Fallback mechanisms** for failed image loads
- **Preloading strategies** for better UX

## Development Workflow

### Available Scripts
- `npm run dev` - Development server with hot reload
- `npm run build` - Production build
- `npm run build:dev` - Development build
- `npm run lint` - ESLint code checking
- `npm run preview` - Preview production build

### Development Tools
- **ESLint** with React-specific rules
- **TypeScript** for type checking
- **Vite** for fast development and building
- **PostCSS** with Autoprefixer
- **Bun** for package management (lockfile present)

## Deployment & Hosting
- Built for **Lovable.dev** platform deployment
- **Static site generation** ready
- **Custom domain support** available
- **GitHub integration** for version control

## Strengths of the Codebase

1. **Modern Architecture**: Uses latest React patterns and tools
2. **Type Safety**: Comprehensive TypeScript implementation
3. **Component Reusability**: Well-structured component hierarchy
4. **Performance Optimized**: Lazy loading, caching, and efficient state management
5. **Accessibility**: Built on Radix UI primitives
6. **Responsive Design**: Mobile-first approach
7. **Maintainable**: Clear separation of concerns and modular structure
8. **Extensible**: Easy to add new characters, abilities, or features

## Potential Areas for Enhancement

1. **API Integration**: Replace JSON with real backend API
2. **User Authentication**: Add user accounts and battle history persistence
3. **Multiplayer**: Real-time battles between users
4. **More Characters**: Expand character roster
5. **Advanced Abilities**: Complex ability interactions and effects
6. **Sound Effects**: Audio feedback for battles
7. **3D Animations**: More sophisticated battle visualizations
8. **Tournament Mode**: Multi-stage competition system

## Character Roster

The game currently features these characters with their stat ranges:

| Character | Grade | Power | Defense | Speed | Key Abilities |
|-----------|-------|-------|---------|-------|---------------|
| Satoru Gojo | Special | 100 | 100 | 100 | Limitless, Six Eyes, Infinite Void |
| Sukuna | Special | 98 | 95 | 95 | Dismantle, Cleave, Malevolent Shrine |
| Yuji Itadori | Special | 85 | 75 | 80 | Black Flash, Sukuna's Techniques |
| Megumi Fushiguro | 2 | 82 | 78 | 75 | Ten Shadows, Chimera Shadow Garden |
| Panda | 3 | 79 | 85 | 70 | Core Switching, Gorilla Mode |
| Nobara Kugisaki | 3 | 78 | 65 | 70 | Straw Doll Technique, Resonance |
| Maki Zenin | 3 | 75 | 82 | 85 | Weapon Mastery, Cursed Tools |
| Toge Inumaki | 3 | 70 | 65 | 75 | Cursed Speech |

This is a well-crafted fan project that demonstrates excellent modern web development practices while creating an engaging interactive experience for Jujutsu Kaisen fans.