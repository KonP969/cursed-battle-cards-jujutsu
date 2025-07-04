# Character Images Directory

This directory stores character images for the Jujutsu Kaisen Cursed Battle Cards app.

## Automatic Image System

The app now features an **automatic image management system** with:

1. **Local images first** - stored in this directory
2. **AniList API backup** - fetches from AniList when local images are missing
3. **Placeholder fallback** - when no images are available

## Image Naming Convention

Character images should follow this format:
- **Filename**: `character-name.jpg` (lowercase, hyphens for spaces)
- **Examples**: 
  - `yuji-itadori.jpg`
  - `satoru-gojo.jpg` 
  - `megumi-fushiguro.jpg`

## Image Specifications

Images should be:
- **Aspect ratio**: 3:4 (portrait)
- **Resolution**: Minimum 600x800px recommended
- **Format**: JPG or PNG
- **Size**: Under 500KB for optimal loading

## Current Characters

The following characters have images in this directory:
- ✅ Yuji Itadori
- ✅ Megumi Fushiguro  
- ✅ Nobara Kugisaki
- ✅ Satoru Gojo
- ✅ Sukuna
- ✅ Maki Zenin
- ✅ Toge Inumaki
- ✅ Panda

## Adding New Characters

When adding new characters:

1. **Add character data** to `src/data/characters.json`
2. **Create image file** in this directory following naming convention
3. **The system automatically**:
   - Maps character names to image files
   - Falls back to AniList API if local image is missing
   - Shows placeholder if no image is available

## Debug Tools

Use the debug buttons in the Character Selection screen:
- 🔄 **Refresh Images** - Clears cache and reloads all images
- 🔍 **Debug Images** - Shows detailed status report in console

## Technical Details

The image system is managed by `src/utils/imageUtils.ts` and provides:
- Automatic filename generation
- Local image validation
- API fallback mechanisms
- Comprehensive caching
- Debug and validation tools

## Current Characters (23 total)

### Original Characters (with proper images):
- Yuji Itadori
- Megumi Fushiguro  
- Nobara Kugisaki
- Satoru Gojo
- Sukuna
- Maki Zenin
- Toge Inumaki
- Panda

### New Characters (with temporary placeholder images):
- Yuta Okkotsu
- Kento Nanami
- Mai Zenin
- Aoi Todo
- Kasumi Miwa
- Momo Nishimiya
- Noritoshi Kamo
- Kokichi Muta
- Utahime Iori
- Shoko Ieiri
- Masamichi Yaga
- Jogo
- Hanami
- Mahito
- Dagon

## Image Requirements

- **Format**: JPG
- **Size**: Recommended 400x600 pixels (3:4 aspect ratio)
- **Quality**: High quality for best display
- **Naming**: Use kebab-case (e.g., `yuta-okkotsu.jpg`)

## Updating Character Images

### Method 1: Manual Replacement
1. Find a high-quality image of the character
2. Save it with the correct filename (e.g., `yuta-okkotsu.jpg`)
3. Replace the existing file in this directory

### Method 2: Using the Update Script
```bash
node scripts/update-character-images.js "Character Name" "https://image-url.com/image.jpg"
```

Examples:
```bash
node scripts/update-character-images.js "Yuta Okkotsu" "https://example.com/yuta.jpg"
node scripts/update-character-images.js "Kento Nanami" "https://example.com/nanami.jpg"
```

## Image Sources

Good sources for character images:
- Official Jujutsu Kaisen promotional materials
- High-quality anime screenshots
- Official character art from MAPPA studio
- Jujutsu Kaisen Wiki (with proper attribution)

## Fallback System

The application includes a sophisticated image loading system:
1. **Local images** (this directory) - highest priority
2. **AniList API** - automatic fallback for missing images
3. **Placeholder** - final fallback

## TODO: Replace Placeholder Images

The following characters currently use placeholder images (copies of Panda):
- [ ] Yuta Okkotsu
- [ ] Kento Nanami
- [ ] Mai Zenin
- [ ] Aoi Todo
- [ ] Kasumi Miwa
- [ ] Momo Nishimiya
- [ ] Noritoshi Kamo
- [ ] Kokichi Muta
- [ ] Utahime Iori
- [ ] Shoko Ieiri
- [ ] Masamichi Yaga
- [ ] Jogo
- [ ] Hanami
- [ ] Mahito
- [ ] Dagon

## License

Images should be used according to fair use guidelines and proper attribution should be given to original creators.
