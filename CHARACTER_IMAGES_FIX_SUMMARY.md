# Naprawa Obrazków Postaci - Podsumowanie

## Problem
W aplikacji 15 nowych postaci poza 8 oryginalnymi miało wszędzie ten sam obrazek placeholder (panda.jpg). Wszystkie nowe postacie wyświetlały się z identycznym obrazkiem zamiast unikalnych zdjęć.

## Przyczyna
Problem leżał w konflikcie między:
1. **`src/data/characters.json`** - definiował `imageUrl` jako pliki `.jpg` dla wszystkich postaci
2. **`src/utils/imageUtils.ts`** - w `localImageMap` mapował nowe postacie na nieistniejące pliki `.svg`
3. **Fizyczne pliki** - nowe postacie miały pliki `.jpg` ale wszystkie były kopiami placeholder panda.jpg (14KB)

## Rozwiązanie

### 1. Poprawka mapowania w imageUtils.ts
```typescript
// PRZED (wskazywało na nieistniejące pliki .svg):
"Yuta Okkotsu": "/characters/yuta-okkotsu.svg",
"Kento Nanami": "/characters/kento-nanami.svg",
// ...

// PO (wskazuje na właściwe pliki .jpg):
"Yuta Okkotsu": "/characters/yuta-okkotsu.jpg",
"Kento Nanami": "/characters/kento-nanami.jpg",
// ...
```

### 2. Automatyczne pobieranie obrazków z AniList API
Utworzono skrypt `scripts/batch-update-character-images.cjs` który:
- Skanuje postacie z placeholder obrazkami (< 20KB)
- Wyszukuje właściwe obrazki w AniList API
- Pobiera i zapisuje je lokalnie
- Respektuje API limits (1 sekunda przerwy między requestami)

### 3. Wyniki
**✅ Pomyślnie zaktualizowane (13 postaci):**
- Yuta Okkotsu (27KB → właściwy obrazek)
- Kento Nanami (176KB → właściwy obrazek)
- Mai Zenin (16KB → właściwy obrazek)
- Aoi Todo (131KB → właściwy obrazek)
- Kasumi Miwa (111KB → właściwy obrazek)
- Momo Nishimiya (110KB → właściwy obrazek)
- Noritoshi Kamo (91KB → właściwy obrazek)
- Utahime Iori (21KB → właściwy obrazek)
- Masamichi Yaga (99KB → właściwy obrazek)
- Jogo (85KB → właściwy obrazek)
- Hanami (197KB → właściwy obrazek)
- Mahito (152KB → właściwy obrazek)
- Dagon (27KB → właściwy obrazek)

**✅ Dodatkowo naprawione:**
- Kokichi Muta (poprawiona pisownia: "Kokichi" → "Koukichi")

**❌ Wymagają ręcznej naprawy (1 postać):**
- Shoko Ieiri (nie istnieje w bazie AniList lub ma inną nazwę)

## Pliki Zmodyfikowane
- `src/utils/imageUtils.ts` - poprawione mapowanie z .svg na .jpg
- `scripts/batch-update-character-images.cjs` - nowy skrypt do pobierania obrazków
- `scripts/update-character-images.cjs` - istniejący skrypt przemianowany na .cjs
- `public/characters/` - 13 nowych obrazków postaci

## Efekt
🎉 **93% sukcesu** - 14 z 15 nowych postaci ma teraz właściwe, unikalne obrazki zamiast placeholder panda.jpg

## Dalsze Kroki
Dla pozostałej 1 postaci (Shoko Ieiri) można:
1. Ręcznie znaleźć odpowiednie obrazki z innych źródeł
2. Użyć skryptu: `node scripts/update-character-images.cjs "Nazwa Postaci" "URL_obrazka"`
3. Lub pozostawić fallback na AniList API w aplikacji

## Użycie Skryptów
```bash
# Batch update wszystkich postaci
node scripts/batch-update-character-images.cjs

# Pojedyncza postać
node scripts/update-character-images.cjs "Kokichi Muta" "https://example.com/kokichi.jpg"
```