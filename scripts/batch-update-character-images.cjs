#!/usr/bin/env node

/**
 * Script to batch update character images from AniList API
 * This script fetches proper images for characters that currently have placeholder images
 * Usage: node scripts/batch-update-character-images.js
 */

const fs = require('fs');
const path = require('path');
const { updateCharacterImage, characterNameToFilename } = require('./update-character-images.cjs');

// AniList GraphQL endpoint
const ANILIST_API_URL = 'https://graphql.anilist.co';

// List of characters that need proper images (currently have placeholders)
const charactersToUpdate = [
  "Yuta Okkotsu",
  "Kento Nanami", 
  "Mai Zenin",
  "Aoi Todo",
  "Kasumi Miwa",
  "Momo Nishimiya",
  "Noritoshi Kamo",
  "Kokichi Muta",
  "Utahime Iori",
  "Shoko Ieiri",
  "Masamichi Yaga",
  "Jogo",
  "Hanami",
  "Mahito",
  "Dagon"
];

// Character name mapping for better AniList search results
const characterQueryMap = {
  "Yuta Okkotsu": "Yuta Okkotsu",
  "Kento Nanami": "Kento Nanami",
  "Mai Zenin": "Mai Zenin",
  "Aoi Todo": "Aoi Todo",
  "Kasumi Miwa": "Kasumi Miwa",
  "Momo Nishimiya": "Momo Nishimiya",
  "Noritoshi Kamo": "Noritoshi Kamo",
  "Kokichi Muta": "Koukichi Muta", // Corrected spelling with "ou"
  "Utahime Iori": "Utahime Iori",
  "Shoko Ieiri": "Shoko Ieiri",
  "Masamichi Yaga": "Masamichi Yaga",
  "Jogo": "Jogo",
  "Hanami": "Hanami",
  "Mahito": "Mahito",
  "Dagon": "Dagon"
};

/**
 * GraphQL query to search for characters
 */
const CHARACTER_SEARCH_QUERY = `
  query ($search: String) {
    Character(search: $search) {
      id
      name {
        full
        alternative
      }
      image {
        large
        medium
      }
      media(type: ANIME, sort: POPULARITY_DESC) {
        nodes {
          title {
            romaji
            english
          }
        }
      }
    }
  }
`;

/**
 * Search for character using AniList GraphQL API
 */
const searchCharacterOnAniList = async (characterName) => {
  try {
    const searchQuery = characterQueryMap[characterName] || characterName;
    console.log(`🔍 Searching AniList for: ${searchQuery}`);

    const response = await fetch(ANILIST_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: CHARACTER_SEARCH_QUERY,
        variables: {
          search: searchQuery
        }
      })
    });

    if (!response.ok) {
      throw new Error(`AniList API response was not ok: ${response.status}`);
    }

    const data = await response.json();
    
    if (data.data && data.data.Character) {
      const character = data.data.Character;
      console.log(`   Found: ${character.name.full}`);
      
      // Check if this character is from JJK
      const isFromJJK = character.media.nodes.some(media => 
        media.title.romaji?.toLowerCase().includes('jujutsu kaisen') ||
        media.title.english?.toLowerCase().includes('jujutsu kaisen')
      );

      if (isFromJJK && character.image && character.image.large) {
        console.log(`   ✅ JJK character found with large image`);
        return character.image.large;
      } else if (character.image && character.image.large) {
        console.log(`   ⚠️  Character found but not confirmed JJK - using anyway`);
        return character.image.large;
      } else {
        console.log(`   ❌ No suitable image found`);
        return null;
      }
    }

    console.log(`   ❌ No character found`);
    return null;
  } catch (error) {
    console.error(`   ❌ Error searching for ${characterName}:`, error.message);
    return null;
  }
};

/**
 * Check if character currently has placeholder image
 */
const hasPlaceholderImage = (characterName) => {
  const filename = characterNameToFilename(characterName);
  const filepath = path.join(__dirname, '..', 'public', 'characters', filename);
  
  if (!fs.existsSync(filepath)) {
    return true; // File doesn't exist, needs image
  }
  
  // Check file size - placeholder images are around 14KB
  const stats = fs.statSync(filepath);
  const isPlaceholder = stats.size < 20000; // Less than 20KB is likely placeholder
  
  console.log(`   File size: ${Math.round(stats.size / 1024)}KB ${isPlaceholder ? '(placeholder)' : '(proper image)'}`);
  return isPlaceholder;
};

/**
 * Update images for all characters that need them
 */
const batchUpdateCharacterImages = async () => {
  console.log('🚀 Starting batch character image update...');
  console.log(`📋 Characters to check: ${charactersToUpdate.length}`);
  
  let updated = 0;
  let skipped = 0;
  let failed = 0;
  
  for (const characterName of charactersToUpdate) {
    console.log(`\n📝 Processing: ${characterName}`);
    
    // Check if character already has a proper image
    if (!hasPlaceholderImage(characterName)) {
      console.log(`   ⏭️  Already has proper image, skipping`);
      skipped++;
      continue;
    }
    
    try {
      // Search for image on AniList
      const imageUrl = await searchCharacterOnAniList(characterName);
      
      if (imageUrl) {
        console.log(`   📥 Downloading image...`);
        await updateCharacterImage(characterName, imageUrl);
        console.log(`   ✅ Successfully updated ${characterName}`);
        updated++;
        
        // Small delay to be respectful to the API
        await new Promise(resolve => setTimeout(resolve, 1000));
      } else {
        console.log(`   ❌ No image found for ${characterName}`);
        failed++;
      }
    } catch (error) {
      console.error(`   💥 Failed to update ${characterName}:`, error.message);
      failed++;
    }
  }
  
  console.log('\n📊 Batch update complete!');
  console.log(`✅ Updated: ${updated}`);
  console.log(`⏭️  Skipped: ${skipped}`);
  console.log(`❌ Failed: ${failed}`);
  
  if (updated > 0) {
    console.log('\n🎉 Character images have been updated! The app should now show proper images for the new characters.');
  }
};

// Add fetch polyfill for Node.js if needed
if (!globalThis.fetch) {
  const { default: fetch } = require('node-fetch');
  globalThis.fetch = fetch;
}

// Run the batch update
if (require.main === module) {
  batchUpdateCharacterImages()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('💥 Batch update failed:', error);
      process.exit(1);
    });
}

module.exports = { batchUpdateCharacterImages };