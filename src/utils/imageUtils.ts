
// Utility functions for handling character images

/**
 * Map of character names to their corresponding IDs in Jikan API
 * This mapping helps us fetch the correct character images from the API
 * New characters fetched via search are cached here at runtime
 */
const characterApiMap: Record<string, number> = {
  // Main characters with correct mappings to Jikan API
  "Yuji Itadori": 163847, // Yuji Itadori from Jujutsu Kaisen
  "Megumi Fushiguro": 164471, // Megumi Fushiguro
  "Nobara Kugisaki": 164472, // Nobara Kugisaki
  "Satoru Gojo": 164468, // Gojo Satoru
  "Sukuna": 164467, // Ryomen Sukuna
  // Additional characters
  "Maki Zenin": 164477, // Maki Zenin
  "Toge Inumaki": 164475, // Toge Inumaki
  "Panda": 164476 // Panda
};

// When all else fails we display a placeholder image
const PLACEHOLDER_IMAGE = '/placeholder.svg';

// Cache for API responses to avoid unnecessary requests
const imageCache: Record<string, string> = {};

/**
 * Try to find the Jikan API ID for a character by name.
 * Returns the ID as a number or null if nothing is found.
 */
const searchCharacterIdByName = async (name: string): Promise<number | null> => {
  try {
    const query = encodeURIComponent(name);
    const response = await fetch(`https://api.jikan.moe/v4/characters?q=${query}&limit=1`);
    if (!response.ok) {
      throw new Error(`Search request failed: ${response.status}`);
    }
    const data = await response.json();
    if (data && Array.isArray(data.data) && data.data.length > 0) {
      return data.data[0].mal_id as number;
    }
  } catch (err) {
    console.error(`Failed to search character ${name}:`, err);
  }
  return null;
};

/**
 * Get the URL for a character's image from Jikan API or fallback to a placeholder
 * @param characterName - Name of the character
 * @param size - Size of the image (width in pixels)
 * @returns URL to the character's image
 */
export const getCharacterImageUrl = (characterName: string, size: number = 600): string => {
  // Check if we have a cached image URL
  if (imageCache[characterName]) {
    return imageCache[characterName];
  }

  // Check if we have an API mapping for this character
  const characterId = characterApiMap[characterName];

  if (characterId) {
    // Start fetching the real URL in the background
    
    // Start fetching the real URL in the background
    fetchCharacterImage(characterId.toString()).then(url => {
      if (url) {
        console.log(`Updated cache for ${characterName}: ${url}`);
        imageCache[characterName] = url;
      }
    }).catch(err => console.error(`Failed to fetch image for ${characterName}:`, err));
    
    // Return the cached URL if available, otherwise placeholder
    return imageCache[characterName] || PLACEHOLDER_IMAGE;
  }

  // If no mapping exists, attempt to search by name in the background
  searchCharacterIdByName(characterName).then(id => {
    if (id) {
      characterApiMap[characterName] = id;
      fetchCharacterImage(id.toString()).then(url => {
        if (url) {
          imageCache[characterName] = url;
        }
      }).catch(err => console.error(`Failed to fetch image for ${characterName}:`, err));
    }
  }).catch(err => console.error(`Character search failed for ${characterName}:`, err));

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
 * Fetch character images from the Jikan API
 * @param characterId - The ID of the character in the API
 * @returns Promise resolving to the image URL
 */
export const fetchCharacterImage = async (characterId: string): Promise<string | null> => {
  try {
    // The Jikan API endpoint for a character
    const response = await fetch(`https://api.jikan.moe/v4/characters/${characterId}/full`);
    
    if (!response.ok) {
      throw new Error(`API response was not ok: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data && data.data && data.data.images && data.data.images.jpg && data.data.images.jpg.image_url) {
      // Return the actual image URL from the API response
      return data.data.images.jpg.image_url;
    }
    
    return null;
  } catch (error) {
    console.error("Error fetching character image:", error);
    return null;
  }
};

/**
 * Dynamically prefetch images from API and update cache
 * This is a more thorough preloading that actually fetches from the API
 */
export const prefetchApiImages = async (): Promise<void> => {
  const names = Object.keys(characterApiMap);
  for (const name of names) {
    let id = characterApiMap[name];

    if (!id) {
      id = await searchCharacterIdByName(name) ?? undefined;
      if (id) {
        characterApiMap[name] = id;
      }
    }

    if (!id) {
      continue;
    }

    try {
      const imageUrl = await fetchCharacterImage(id.toString());
      if (imageUrl) {
        imageCache[name] = imageUrl;
        console.log(`Prefetched image for ${name}: ${imageUrl}`);
      }
    } catch (error) {
      console.error(`Failed to prefetch image for ${name}:`, error);
    }

    // Add a small delay between requests to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 500));
  }
};
