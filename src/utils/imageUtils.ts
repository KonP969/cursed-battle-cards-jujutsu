
// Utility functions for handling character images

/**
 * Map of character names to Unsplash image IDs that represent them visually
 * These are curated images that fit the theme of Jujutsu Kaisen
 */
const characterImageMap: Record<string, string> = {
  // Główni bohaterowie
  "Yuji Itadori": "photo-1618160702438-9b02ab6515c9", // Dark, mystical fruit image
  "Megumi Fushiguro": "photo-1535268647677-300dbf3d78d1", // Grey tabby kitten (for shadow animals)
  "Nobara Kugisaki": "photo-1452960962994-acf4fd70b632", // Grayscale image with interesting texture
  "Satoru Gojo": "photo-1466721591366-2d5fba72006d", // Antelope and zebra (strength and uniqueness)
  "Sukuna": "photo-1721322800607-8c38375eef04", // Modern, stylish interior (power and sophistication)
  // Dodatkowe postacie
  "Maki Zenin": "photo-1466721591366-2d5fba72006d", 
  "Toge Inumaki": "photo-1535268647677-300dbf3d78d1",
  "Panda": "photo-1452960962994-acf4fd70b632"
};

/**
 * Get the URL for a character's image
 * @param characterName - Name of the character
 * @param size - Size of the image (width in pixels)
 * @returns URL to the character's image
 */
export const getCharacterImageUrl = (characterName: string, size: number = 600): string => {
  // Check if we have a mapping for this character
  const imageId = characterImageMap[characterName];

  if (imageId) {
    // Directly use Unsplash source URL without any redirects
    return `https://images.unsplash.com/${imageId}?auto=format&fit=crop&w=${size}&h=${Math.floor(size * 1.33)}`;
  }

  // Fallback to placeholder if no mapping exists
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
