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
