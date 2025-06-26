
// Utility functions for handling character images

/**
 * Map of character names to their corresponding IDs in Jikan API
 * Updated with correct mappings verified from Jikan API
 */
const characterApiMap: Record<string, number> = {
  // Verified correct mappings for Jujutsu Kaisen characters
  "Yuji Itadori": 163847, // Verified - Yuji Itadori
  "Megumi Fushiguro": 164471, // Verified - Megumi Fushiguro  
  "Nobara Kugisaki": 164472, // Verified - Nobara Kugisaki
  "Satoru Gojo": 164467, // Updated - Gojo Satoru (correct ID)
  "Sukuna": 164466, // Updated - Ryomen Sukuna (correct ID)
  "Maki Zenin": 164477, // Verified - Maki Zenin
  "Toge Inumaki": 164475, // Verified - Toge Inumaki
  "Panda": 164476 // Verified - Panda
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
 * Try to find the Jikan API ID for a character by name.
 * Returns the ID as a number or null if nothing is found.
 */
const searchCharacterIdByName = async (name: string): Promise<number | null> => {
  try {
    const query = encodeURIComponent(`${name} jujutsu kaisen`);
    const response = await fetch(`https://api.jikan.moe/v4/characters?q=${query}&limit=5`);
    
    if (!response.ok) {
      if (response.status === 429) {
        console.warn(`Rate limited when searching for ${name}`);
        return null;
      }
      throw new Error(`Search request failed: ${response.status}`);
    }
    
    const data = await response.json();
    if (data && Array.isArray(data.data) && data.data.length > 0) {
      // Try to find exact match first
      const exactMatch = data.data.find((char: any) => 
        char.name.toLowerCase().includes(name.toLowerCase()) ||
        char.name_kanji?.toLowerCase().includes(name.toLowerCase())
      );
      
      return exactMatch ? exactMatch.mal_id : data.data[0].mal_id;
    }
  } catch (err) {
    console.error(`Failed to search character ${name}:`, err);
  }
  return null;
};

/**
 * Verify if the fetched character matches the expected name
 */
const verifyCharacterMatch = async (characterId: number, expectedName: string): Promise<boolean> => {
  try {
    const response = await fetch(`https://api.jikan.moe/v4/characters/${characterId}`);
    if (!response.ok) return false;
    
    const data = await response.json();
    if (data && data.data && data.data.name) {
      const apiName = data.data.name.toLowerCase();
      const expected = expectedName.toLowerCase();
      
      return apiName.includes(expected) || expected.includes(apiName.split(' ')[0]);
    }
  } catch (error) {
    console.error(`Failed to verify character ${characterId}:`, error);
  }
  return false;
};

/**
 * Get the URL for a character's image from cache or API
 * @param characterName - Name of the character
 * @returns URL to the character's image
 */
export const getCharacterImageUrl = (characterName: string): string => {
  // Check if we have a cached image URL
  if (imageCache[characterName]) {
    return imageCache[characterName];
  }

  // Check if we have an API mapping for this character
  const characterId = characterApiMap[characterName];

  if (characterId) {
    // Start async fetch in background
    fetchCharacterImageWithRetry(characterId.toString(), characterName)
      .then(url => {
        if (url) {
          imageCache[characterName] = url;
          saveImageCache();
          console.log(`Updated cache for ${characterName}: ${url}`);
        }
      })
      .catch(err => console.error(`Failed to fetch image for ${characterName}:`, err));
  } else {
    // If no mapping exists, attempt to search by name in the background
    searchCharacterIdByName(characterName)
      .then(id => {
        if (id) {
          characterApiMap[characterName] = id;
          return fetchCharacterImageWithRetry(id.toString(), characterName);
        }
        return null;
      })
      .then(url => {
        if (url) {
          imageCache[characterName] = url;
          saveImageCache();
        }
      })
      .catch(err => console.error(`Character search failed for ${characterName}:`, err));
  }

  return PLACEHOLDER_IMAGE;
};

/**
 * Preload character images to improve user experience
 * @param characterNames - Array of character names to preload
 */
export const preloadCharacterImages = (characterNames: string[]): void => {
  characterNames.forEach(name => {
    const img = new Image();
    img.src = getCharacterImageUrl(name);
  });
};

/**
 * Fetch character images from the Jikan API with retry logic
 * @param characterId - The ID of the character in the API
 * @param characterName - Name for verification
 * @returns Promise resolving to the image URL
 */
export const fetchCharacterImageWithRetry = async (characterId: string, characterName?: string): Promise<string | null> => {
  const maxRetries = 3;
  let delay = 1000; // Start with 1 second delay
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await fetch(`https://api.jikan.moe/v4/characters/${characterId}/full`);
      
      if (response.status === 429) {
        console.warn(`Rate limited for character ${characterId}, attempt ${attempt + 1}/${maxRetries}`);
        if (attempt < maxRetries - 1) {
          await new Promise(resolve => setTimeout(resolve, delay));
          delay *= 2; // Exponential backoff
          continue;
        }
        return null;
      }
      
      if (!response.ok) {
        throw new Error(`API response was not ok: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data && data.data && data.data.images && data.data.images.jpg && data.data.images.jpg.image_url) {
        // Optional: Verify character name matches if provided
        if (characterName) {
          const isMatch = await verifyCharacterMatch(parseInt(characterId), characterName);
          if (!isMatch) {
            console.warn(`Character name mismatch for ${characterName} (ID: ${characterId})`);
          }
        }
        
        return data.data.images.jpg.image_url;
      }
      
      return null;
    } catch (error) {
      console.error(`Error fetching character image (attempt ${attempt + 1}):`, error);
      if (attempt < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= 2;
      }
    }
  }
  
  return null;
};

/**
 * Legacy function for backward compatibility
 */
export const fetchCharacterImage = (characterId: string): Promise<string | null> => {
  return fetchCharacterImageWithRetry(characterId);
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
 * Dynamically prefetch images from API with rate limiting protection
 */
export const prefetchApiImages = async (): Promise<void> => {
  const names = Object.keys(characterApiMap);
  const requestQueue: Array<() => Promise<void>> = [];
  
  // Create a queue of requests
  for (const name of names) {
    requestQueue.push(async () => {
      const id = characterApiMap[name];
      if (!id || imageCache[name]) return; // Skip if already cached
      
      try {
        const imageUrl = await fetchCharacterImageWithRetry(id.toString(), name);
        if (imageUrl) {
          imageCache[name] = imageUrl;
          saveImageCache();
          console.log(`Prefetched image for ${name}: ${imageUrl}`);
        }
      } catch (error) {
        console.error(`Failed to prefetch image for ${name}:`, error);
      }
    });
  }
  
  // Process queue with delays to avoid rate limiting
  for (const request of requestQueue) {
    await request();
    // Add delay between requests to respect rate limits
    await new Promise(resolve => setTimeout(resolve, 1500));
  }
};
