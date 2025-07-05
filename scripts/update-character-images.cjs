#!/usr/bin/env node

/**
 * Script to update character images
 * Usage: node scripts/update-character-images.js <character-name> <image-url>
 * Example: node scripts/update-character-images.js "Yuta Okkotsu" "https://example.com/yuta.jpg"
 */

const fs = require('fs');
const https = require('https');
const http = require('http');
const path = require('path');

const characterNameToFilename = (name) => {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, '-')
    + '.jpg';
};

const downloadImage = (url, filename) => {
  return new Promise((resolve, reject) => {
    const filepath = path.join(__dirname, '..', 'public', 'characters', filename);
    const file = fs.createWriteStream(filepath);
    
    const client = url.startsWith('https') ? https : http;
    
    client.get(url, (response) => {
      if (response.statusCode !== 200) {
        reject(new Error(`Failed to download image: ${response.statusCode}`));
        return;
      }
      
      response.pipe(file);
      
      file.on('finish', () => {
        file.close();
        resolve(filepath);
      });
      
      file.on('error', (err) => {
        fs.unlink(filepath, () => {}); // Delete the file on error
        reject(err);
      });
    }).on('error', (err) => {
      reject(err);
    });
  });
};

const updateCharacterImage = async (characterName, imageUrl) => {
  try {
    const filename = characterNameToFilename(characterName);
    console.log(`📥 Downloading image for ${characterName}...`);
    console.log(`🔗 URL: ${imageUrl}`);
    console.log(`📁 Filename: ${filename}`);
    
    const filepath = await downloadImage(imageUrl, filename);
    console.log(`✅ Successfully updated image for ${characterName}`);
    console.log(`📍 Saved to: ${filepath}`);
    
    return filepath;
  } catch (error) {
    console.error(`❌ Error updating image for ${characterName}:`, error.message);
    throw error;
  }
};

// Command line interface
if (require.main === module) {
  const [,, characterName, imageUrl] = process.argv;
  
  if (!characterName || !imageUrl) {
    console.log('Usage: node scripts/update-character-images.js <character-name> <image-url>');
    console.log('Example: node scripts/update-character-images.js "Yuta Okkotsu" "https://example.com/yuta.jpg"');
    process.exit(1);
  }
  
  updateCharacterImage(characterName, imageUrl)
    .then(() => {
      console.log('🎉 Image update completed!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Image update failed:', error.message);
      process.exit(1);
    });
}

module.exports = { updateCharacterImage, characterNameToFilename };