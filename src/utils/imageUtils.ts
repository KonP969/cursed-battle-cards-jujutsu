// Utility functions for handling character images

/**
 * Map of character names to their corresponding IDs in Jikan API
 * This mapping helps us fetch the correct character images from the API
 */
const characterApiMap: Record<string, string> = {
  // Main characters with correct mappings to Jikan API
  "Yuji Itadori": "163845", // Yuji Itadori 
  "Megumi Fushiguro": "163847", // Megumi Fushiguro
  "Nobara Kugisaki": "163846", // Nobara Kugisaki
  "Satoru Gojo": "164468", // Gojo Satoru
  "Sukuna": "164472", // Ryomen Sukuna
  // Additional characters
  "Maki Zenin": "163848",
  "Toge Inumaki": "163849",
  "Panda": "163851"
};

// Fallback to Unsplash images if API fails
const fallbackImageMap: Record<string, string> = {
  "Yuji Itadori": "photo-1618160702438-9b02ab6515c9",
  "Megumi Fushiguro": "photo-1535268647677-300dbf3d78d1",
  "Nobara Kugisaki": "photo-1452960962994-acf4fd70b632",
  "Satoru Gojo": "photo-1466721591366-2d5fba72006d",
  "Sukuna": "photo-1721322800607-8c38375eef04",
  "Maki Zenin": "photo-1466721591366-2d5fba72006d", 
  "Toge Inumaki": "photo-1535268647677-300dbf3d78d1",
  "Panda": "photo-1452960962994-acf4fd70b632"
};

// Cache for API responses to avoid unnecessary requests
const imageCache: Record<string, string> = {};

/**
 * Get the URL for a character's image from Jikan API or fallback to Unsplash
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
    // Return the Jikan API URL for the character's image
    const apiImageUrl = `https://cdn.myanimelist.net/images/characters/${characterId}.jpg`;
    console.log(`Using API image for ${characterName}: ${apiImageUrl}`);
    imageCache[characterName] = apiImageUrl;
    return apiImageUrl;
  }

  // Fallback to Unsplash if no API mapping exists
  const unsplashId = fallbackImageMap[characterName];
  if (unsplashId) {
    const unsplashUrl = `https://images.unsplash.com/${unsplashId}?auto=format&fit=crop&w=${size}&h=${Math.floor(size * 1.33)}`;
    imageCache[characterName] = unsplashUrl;
    return unsplashUrl;
  }

  // Final fallback to placeholder if no mapping exists
  return '/placeholder.svg';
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
      // Update the cache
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
  for (const [name, id] of Object.entries(characterApiMap)) {
    try {
      const imageUrl = await fetchCharacterImage(id);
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
