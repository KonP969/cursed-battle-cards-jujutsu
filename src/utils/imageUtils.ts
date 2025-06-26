
// Utility functions for handling character images

/**
 * Map of character names to their corresponding IDs in Jikan API
 * These IDs need to be verified to ensure correct character mapping
 */
const characterApiMap: Record<string, number> = {
  // Let's start with verified working ones and build from there
  "Yuji Itadori": 163847, // This one works correctly
  "Megumi Fushiguro": 164471, // Need to verify this is actually Megumi
  "Nobara Kugisaki": 164472, 
  "Satoru Gojo": 164467, // This might be wrong if it shows as Megumi
  "Sukuna": 164466, 
  "Maki Zenin": 164477, 
  "Toge Inumaki": 164475, 
  "Panda": 164476 // This one works correctly
};

// When all else fails we display a placeholder image
const PLACEHOLDER_IMAGE = '/placeholder.svg';

// Cache for API responses to avoid unnecessary requests
const imageCache: Record<string, string> = {};

// Load cached images from localStorage on initialization
(() => {
  try {
    const cached = localStorage.getItem('jjk_character_image_cache');
    if (cached) {
      const parsedCache = JSON.parse(cached);
      Object.assign(imageCache, parsedCache);
    }
  } catch (error) {
    console.error('Failed to load image cache from localStorage:', error);
  }
})();

/**
 * Save image cache to localStorage
 */
const saveImageCache = () => {
  try {
    localStorage.setItem('jjk_character_image_cache', JSON.stringify(imageCache));
  } catch (error) {
    console.error('Failed to save image cache to localStorage:', error);
  }
};

/**
 * Verify if the fetched character matches the expected name
 */
const verifyCharacterMatch = async (characterId: number, expectedName: string): Promise<{ isMatch: boolean; actualName?: string }> => {
  try {
    console.log(`Verifying character ${characterId} against expected name: ${expectedName}`);
    const response = await fetch(`https://api.jikan.moe/v4/characters/${characterId}`);
    if (!response.ok) return { isMatch: false };
    
    const data = await response.json();
    if (data && data.data && data.data.name) {
      const apiName = data.data.name;
      const expected = expectedName.toLowerCase();
      const actual = apiName.toLowerCase();
      
      console.log(`API returned name: "${apiName}" for ID ${characterId}, expected: "${expectedName}"`);
      
      // More flexible matching
      const isMatch = actual.includes(expected) || 
                     expected.includes(actual.split(' ')[0]) ||
                     expected.includes(actual.split(' ')[1] || '') ||
                     actual.includes(expected.split(' ')[0]) ||
                     actual.includes(expected.split(' ')[1] || '');
      
      return { isMatch, actualName: apiName };
    }
  } catch (error) {
    console.error(`Failed to verify character ${characterId}:`, error);
  }
  return { isMatch: false };
};

/**
 * Try to find the correct Jikan API ID for a character by name.
 */
const searchCharacterIdByName = async (name: string): Promise<number | null> => {
  try {
    const query = encodeURIComponent(`${name} jujutsu kaisen`);
    console.log(`Searching for character: ${name}`);
    const response = await fetch(`https://api.jikan.moe/v4/characters?q=${query}&limit=10`);
    
    if (!response.ok) {
      if (response.status === 429) {
        console.warn(`Rate limited when searching for ${name}`);
        return null;
      }
      throw new Error(`Search request failed: ${response.status}`);
    }
    
    const data = await response.json();
    if (data && Array.isArray(data.data) && data.data.length > 0) {
      console.log(`Search results for ${name}:`, data.data.map((char: any) => ({ id: char.mal_id, name: char.name })));
      
      // Try to find exact match first
      const exactMatch = data.data.find((char: any) => {
        const charName = char.name.toLowerCase();
        const searchName = name.toLowerCase();
        return charName.includes(searchName) || searchName.includes(charName);
      });
      
      if (exactMatch) {
        console.log(`Found exact match for ${name}: ${exactMatch.name} (ID: ${exactMatch.mal_id})`);
        return exactMatch.mal_id;
      }
      
      // Return first result if no exact match
      console.log(`No exact match for ${name}, using first result: ${data.data[0].name} (ID: ${data.data[0].mal_id})`);
      return data.data[0].mal_id;
    }
  } catch (err) {
    console.error(`Failed to search character ${name}:`, err);
  }
  return null;
};

/**
 * Get the URL for a character's image from cache or API
 */
export const getCharacterImageUrl = (characterName: string): string => {
  // Check if we have a cached image URL
  if (imageCache[characterName]) {
    return imageCache[characterName];
  }

  // Check if we have an API mapping for this character
  const characterId = characterApiMap[characterName];

  if (characterId) {
    // Start async fetch with verification in background
    fetchCharacterImageWithVerification(characterId.toString(), characterName)
      .then(result => {
        if (result.url) {
          imageCache[characterName] = result.url;
          saveImageCache();
          console.log(`Updated cache for ${characterName}: ${result.url} (verified: ${result.verified})`);
          
          if (!result.verified) {
            console.warn(`Character ${characterName} has mismatched image. Expected: ${characterName}, Got: ${result.actualName}`);
            // Try to find correct ID
            searchAndUpdateMapping(characterName);
          }
        }
      })
      .catch(err => console.error(`Failed to fetch image for ${characterName}:`, err));
  } else {
    // If no mapping exists, attempt to search by name in the background
    searchAndUpdateMapping(characterName);
  }

  return PLACEHOLDER_IMAGE;
};

/**
 * Search for correct character ID and update mapping
 */
const searchAndUpdateMapping = async (characterName: string): Promise<void> => {
  try {
    const id = await searchCharacterIdByName(characterName);
    if (id) {
      console.log(`Found new ID for ${characterName}: ${id}`);
      characterApiMap[characterName] = id;
      
      const result = await fetchCharacterImageWithVerification(id.toString(), characterName);
      if (result.url) {
        imageCache[characterName] = result.url;
        saveImageCache();
        console.log(`Successfully mapped ${characterName} to ID ${id}`);
      }
    }
  } catch (error) {
    console.error(`Failed to search and update mapping for ${characterName}:`, error);
  }
};

/**
 * Fetch character images from the Jikan API with verification
 */
export const fetchCharacterImageWithVerification = async (
  characterId: string, 
  expectedName?: string
): Promise<{ url: string | null; verified: boolean; actualName?: string }> => {
  const maxRetries = 3;
  let delay = 1000;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await fetch(`https://api.jikan.moe/v4/characters/${characterId}/full`);
      
      if (response.status === 429) {
        console.warn(`Rate limited for character ${characterId}, attempt ${attempt + 1}/${maxRetries}`);
        if (attempt < maxRetries - 1) {
          await new Promise(resolve => setTimeout(resolve, delay));
          delay *= 2;
          continue;
        }
        return { url: null, verified: false };
      }
      
      if (!response.ok) {
        throw new Error(`API response was not ok: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data && data.data && data.data.images && data.data.images.jpg && data.data.images.jpg.image_url) {
        const imageUrl = data.data.images.jpg.image_url;
        
        // Verify character name matches if provided
        if (expectedName) {
          const verification = await verifyCharacterMatch(parseInt(characterId), expectedName);
          return { 
            url: imageUrl, 
            verified: verification.isMatch, 
            actualName: verification.actualName 
          };
        }
        
        return { url: imageUrl, verified: true };
      }
      
      return { url: null, verified: false };
    } catch (error) {
      console.error(`Error fetching character image (attempt ${attempt + 1}):`, error);
      if (attempt < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= 2;
      }
    }
  }
  
  return { url: null, verified: false };
};

/**
 * Preload character images to improve user experience
 */
export const preloadCharacterImages = (characterNames: string[]): void => {
  characterNames.forEach(name => {
    const img = new Image();
    img.src = getCharacterImageUrl(name);
  });
};

/**
 * Legacy function for backward compatibility
 */
export const fetchCharacterImage = (characterId: string): Promise<string | null> => {
  return fetchCharacterImageWithVerification(characterId).then(result => result.url);
};

/**
 * Clear the image cache and reload all character images
 */
export const clearImageCache = (): void => {
  Object.keys(imageCache).forEach(key => delete imageCache[key]);
  localStorage.removeItem('jjk_character_image_cache');
  console.log('Image cache cleared');
};

/**
 * Dynamically prefetch images from API with verification and rate limiting protection
 */
export const prefetchApiImages = async (): Promise<void> => {
  const names = Object.keys(characterApiMap);
  
  for (const name of names) {
    const id = characterApiMap[name];
    if (!id || imageCache[name]) continue; // Skip if already cached
    
    try {
      console.log(`Prefetching image for ${name} (ID: ${id})`);
      const result = await fetchCharacterImageWithVerification(id.toString(), name);
      
      if (result.url) {
        imageCache[name] = result.url;
        saveImageCache();
        console.log(`Prefetched image for ${name}: ${result.url} (verified: ${result.verified})`);
        
        if (!result.verified && result.actualName) {
          console.warn(`Mismatched character: Expected ${name}, got ${result.actualName}. Searching for correct ID...`);
          // Try to find correct mapping
          await searchAndUpdateMapping(name);
        }
      }
    } catch (error) {
      console.error(`Failed to prefetch image for ${name}:`, error);
    }
    
    // Add delay between requests to respect rate limits
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
};
