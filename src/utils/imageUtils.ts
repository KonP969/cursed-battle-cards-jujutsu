
// Utility functions for handling character images using AniList GraphQL API

/**
 * AniList GraphQL endpoint
 */
const ANILIST_API_URL = 'https://graphql.anilist.co';

/**
 * Map of character names to their search queries for better matching
 */
const characterQueryMap: Record<string, string> = {
  "Yuji Itadori": "Yuji Itadori",
  "Megumi Fushiguro": "Megumi Fushiguro", 
  "Nobara Kugisaki": "Nobara Kugisaki",
  "Satoru Gojo": "Satoru Gojo",
  "Sukuna": "Ryomen Sukuna",
  "Maki Zenin": "Maki Zenin",
  "Toge Inumaki": "Toge Inumaki",
  "Panda": "Panda Jujutsu Kaisen"
};

// Placeholder image when all else fails
const PLACEHOLDER_IMAGE = '/placeholder.svg';

// Cache for character images
const imageCache: Record<string, string> = {};

// Load cached images from localStorage on initialization
(() => {
  try {
    const cached = localStorage.getItem('jjk_anilist_image_cache');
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
    localStorage.setItem('jjk_anilist_image_cache', JSON.stringify(imageCache));
  } catch (error) {
    console.error('Failed to save image cache to localStorage:', error);
  }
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
const searchCharacterOnAniList = async (characterName: string): Promise<string | null> => {
  try {
    const searchQuery = characterQueryMap[characterName] || characterName;
    console.log(`Searching AniList for: ${searchQuery}`);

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
      console.log(`Found character: ${character.name.full}`, character);
      
      // Check if this character is from JJK
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const isFromJJK = character.media.nodes.some((media: any) =>
        media.title.romaji?.toLowerCase().includes('jujutsu kaisen') ||
        media.title.english?.toLowerCase().includes('jujutsu kaisen')
      );

      if (isFromJJK && character.image && character.image.large) {
        console.log(`✅ Found JJK character: ${character.name.full} - ${character.image.large}`);
        return character.image.large;
      } else if (character.image && character.image.large) {
        console.log(`⚠️ Found character but not from JJK: ${character.name.full}`);
        return character.image.large; // Still return the image as fallback
      }
    }

    return null;
  } catch (error) {
    console.error(`Error searching for character ${characterName}:`, error);
    return null;
  }
};

/**
 * Get the URL for a character's image from cache or AniList API
 */
export const getCharacterImageUrl = (characterName: string): string => {
  // Check if we have a cached image URL
  if (imageCache[characterName] && imageCache[characterName] !== PLACEHOLDER_IMAGE) {
    console.log(`Using cached image for ${characterName}: ${imageCache[characterName]}`);
    return imageCache[characterName];
  }

  // Start async fetch in background
  searchCharacterOnAniList(characterName)
    .then(imageUrl => {
      if (imageUrl) {
        imageCache[characterName] = imageUrl;
        saveImageCache();
        console.log(`✅ Cached new image for ${characterName}: ${imageUrl}`);
      } else {
        console.log(`❌ No image found for ${characterName}, using placeholder`);
        imageCache[characterName] = PLACEHOLDER_IMAGE;
        saveImageCache();
      }
    })
    .catch(error => {
      console.error(`Failed to fetch image for ${characterName}:`, error);
      imageCache[characterName] = PLACEHOLDER_IMAGE;
      saveImageCache();
    });

  return PLACEHOLDER_IMAGE;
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
 * Clear the image cache and reload all character images
 */
export const clearImageCache = (): void => {
  Object.keys(imageCache).forEach(key => delete imageCache[key]);
  localStorage.removeItem('jjk_anilist_image_cache');
  console.log('AniList image cache cleared');
};

/**
 * Prefetch all character images from AniList
 */
export const prefetchApiImages = async (): Promise<void> => {
  const names = Object.keys(characterQueryMap);
  
  console.log('Starting AniList image prefetch...');
  
  for (const name of names) {
    if (imageCache[name] && imageCache[name] !== PLACEHOLDER_IMAGE) {
      console.log(`Skipping ${name} - already cached`);
      continue;
    }

    try {
      console.log(`Fetching image for ${name}...`);
      const imageUrl = await searchCharacterOnAniList(name);
      
      if (imageUrl) {
        imageCache[name] = imageUrl;
        saveImageCache();
        console.log(`✅ Prefetched image for ${name}: ${imageUrl}`);
      } else {
        console.log(`❌ No image found for ${name}`);
        imageCache[name] = PLACEHOLDER_IMAGE;
        saveImageCache();
      }
    } catch (error) {
      console.error(`Failed to prefetch image for ${name}:`, error);
      imageCache[name] = PLACEHOLDER_IMAGE;
      saveImageCache();
    }
    
    // Small delay to be respectful to the API
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  console.log('AniList image prefetch completed');
};

// Legacy exports for backward compatibility
export const fetchCharacterImage = (characterId: string): Promise<string | null> => {
  return Promise.resolve(null);
};

export const fetchCharacterImageWithVerification = async (
  characterId: string, 
  expectedName?: string
): Promise<{ url: string | null; verified: boolean; actualName?: string }> => {
  return { url: null, verified: false };
};
