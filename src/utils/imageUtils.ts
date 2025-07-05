// Utility functions for handling character images - Local first, then AniList API backup

/**
 * AniList GraphQL endpoint
 */
const ANILIST_API_URL = 'https://graphql.anilist.co';

/**
 * Local character image mapping - priority system
 */
const localImageMap: Record<string, string> = {
  "Yuji Itadori": "/characters/yuji-itadori.jpg",
  "Megumi Fushiguro": "/characters/megumi-fushiguro.jpg", 
  "Nobara Kugisaki": "/characters/nobara-kugisaki.jpg",
  "Satoru Gojo": "/characters/satoru-gojo.jpg",
  "Sukuna": "/characters/sukuna.jpg",
  "Maki Zenin": "/characters/maki-zenin.jpg",
  "Toge Inumaki": "/characters/toge-inumaki.jpg",
  "Panda": "/characters/panda.jpg",
  "Yuta Okkotsu": "/characters/yuta-okkotsu.jpg",
  "Kento Nanami": "/characters/kento-nanami.jpg",
  "Mai Zenin": "/characters/mai-zenin.jpg",
  "Aoi Todo": "/characters/aoi-todo.jpg",
  "Kasumi Miwa": "/characters/kasumi-miwa.jpg",
  "Momo Nishimiya": "/characters/momo-nishimiya.jpg",
  "Noritoshi Kamo": "/characters/noritoshi-kamo.jpg",
  "Kokichi Muta": "/characters/kokichi-muta.jpg",
  "Utahime Iori": "/characters/utahime-iori.jpg",
  "Shoko Ieiri": "/characters/shoko-ieiri.jpg",
  "Masamichi Yaga": "/characters/masamichi-yaga.jpg",
  "Jogo": "/characters/jogo.jpg",
  "Hanami": "/characters/hanami.jpg",
  "Mahito": "/characters/mahito.jpg",
  "Dagon": "/characters/dagon.jpg"
};

/**
 * Map of character names to their search queries for AniList API backup
 */
const characterQueryMap: Record<string, string> = {
  "Yuji Itadori": "Yuji Itadori",
  "Megumi Fushiguro": "Megumi Fushiguro", 
  "Nobara Kugisaki": "Nobara Kugisaki",
  "Satoru Gojo": "Satoru Gojo",
  "Sukuna": "Ryomen Sukuna",
  "Maki Zenin": "Maki Zenin",
  "Toge Inumaki": "Toge Inumaki",
  "Panda": "Panda Jujutsu Kaisen",
  "Yuta Okkotsu": "Yuta Okkotsu",
  "Kento Nanami": "Kento Nanami",
  "Mai Zenin": "Mai Zenin",
  "Aoi Todo": "Aoi Todo",
  "Kasumi Miwa": "Kasumi Miwa",
  "Momo Nishimiya": "Momo Nishimiya",
  "Noritoshi Kamo": "Noritoshi Kamo",
  "Kokichi Muta": "Koukichi Muta",
  "Utahime Iori": "Utahime Iori", 
  "Shoko Ieiri": "Shoko Ieiri",
  "Masamichi Yaga": "Masamichi Yaga",
  "Jogo": "Jogo",
  "Hanami": "Hanami",
  "Mahito": "Mahito",
  "Dagon": "Dagon"
};

// Placeholder image when all else fails
const PLACEHOLDER_IMAGE = '/placeholder.svg';

// Cache for character images from AniList API
const apiImageCache: Record<string, string> = {};

// Cache for verified local images
const localImageCache: Record<string, boolean> = {};

// Load cached images from localStorage on initialization
(() => {
  try {
    const cached = localStorage.getItem('jjk_anilist_image_cache');
    if (cached) {
      const parsedCache = JSON.parse(cached);
      Object.assign(apiImageCache, parsedCache);
    }
  } catch (error) {
    console.error('Failed to load image cache from localStorage:', error);
  }
})();

/**
 * Save API image cache to localStorage
 */
const saveApiImageCache = () => {
  try {
    localStorage.setItem('jjk_anilist_image_cache', JSON.stringify(apiImageCache));
  } catch (error) {
    console.error('Failed to save image cache to localStorage:', error);
  }
};

/**
 * Convert character name to filename format
 * Example: "Yuji Itadori" -> "yuji-itadori.jpg"
 */
export const characterNameToFilename = (name: string): string => {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    + '.jpg';
};

/**
 * Automatically map character name to local image path
 */
export const getLocalImagePath = (characterName: string): string => {
  // Check if we have a manual mapping first
  if (localImageMap[characterName]) {
    return localImageMap[characterName];
  }
  
  // Auto-generate path based on name
  const filename = characterNameToFilename(characterName);
  return `/characters/${filename}`;
};

/**
 * Add a new character to the local image mapping
 */
export const addCharacterImageMapping = (characterName: string, imagePath?: string): string => {
  const path = imagePath || getLocalImagePath(characterName);
  localImageMap[characterName] = path;
  
  // Add to AniList query map if not exists
  if (!characterQueryMap[characterName]) {
    characterQueryMap[characterName] = characterName;
  }
  
  console.log(`📝 Added image mapping: ${characterName} -> ${path}`);
  return path;
};

/**
 * Check if local image exists and is loadable
 */
const checkLocalImage = async (imagePath: string): Promise<boolean> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = imagePath;
  });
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
      console.log(`Found character: ${character.name.full}`, character);
      
      // Check if this character is from JJK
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
 * Get the URL for a character's image - Local first, then API, then placeholder
 */
export const getCharacterImageUrl = async (characterName: string): Promise<string> => {
  console.log(`🎭 Getting image for: ${characterName}`);
  
  // 1. Try local image first
  const localPath = getLocalImagePath(characterName);
  if (localPath) {
    // Check if we've already verified this local image
    if (localImageCache[characterName] === true) {
      console.log(`✅ Using verified local image for ${characterName}: ${localPath}`);
      return localPath;
    }
    
    // Check if local image exists and loads
    const localExists = await checkLocalImage(localPath);
    if (localExists) {
      console.log(`✅ Local image found for ${characterName}: ${localPath}`);
      localImageCache[characterName] = true;
      return localPath;
    } else {
      console.log(`❌ Local image not found for ${characterName}: ${localPath}`);
      localImageCache[characterName] = false;
    }
  }
  
  // 2. Try API cache
  if (apiImageCache[characterName] && apiImageCache[characterName] !== PLACEHOLDER_IMAGE) {
    console.log(`✅ Using cached API image for ${characterName}: ${apiImageCache[characterName]}`);
    return apiImageCache[characterName];
  }
  
  // 3. Try AniList API
  try {
    const apiImageUrl = await searchCharacterOnAniList(characterName);
    if (apiImageUrl) {
      apiImageCache[characterName] = apiImageUrl;
      saveApiImageCache();
      console.log(`✅ Got API image for ${characterName}: ${apiImageUrl}`);
      return apiImageUrl;
    }
  } catch (error) {
    console.error(`Failed to fetch API image for ${characterName}:`, error);
  }
  
  // 4. Fallback to placeholder
  console.log(`❌ No image found for ${characterName}, using placeholder`);
  apiImageCache[characterName] = PLACEHOLDER_IMAGE;
  saveApiImageCache();
  return PLACEHOLDER_IMAGE;
};

/**
 * Synchronous version for immediate use (returns cached or placeholder)
 */
export const getCharacterImageUrlSync = (characterName: string): string => {
  // Check local cache first
  const localPath = getLocalImagePath(characterName);
  if (localPath && localImageCache[characterName] === true) {
    return localPath;
  }
  
  // Check API cache
  if (apiImageCache[characterName] && apiImageCache[characterName] !== PLACEHOLDER_IMAGE) {
    return apiImageCache[characterName];
  }
  
  // Start async fetch in background for next time
  getCharacterImageUrl(characterName).catch(console.error);
  
  // Return placeholder for now
  return PLACEHOLDER_IMAGE;
};

/**
 * Preload character images to improve user experience
 */
export const preloadCharacterImages = (characterNames: string[]): void => {
  characterNames.forEach(name => {
    getCharacterImageUrl(name).then(url => {
      const img = new Image();
      img.src = url;
    }).catch(console.error);
  });
};

/**
 * Clear all image caches and reload character images
 */
export const clearImageCache = (): void => {
  // Clear local cache
  Object.keys(localImageCache).forEach(key => delete localImageCache[key]);
  
  // Clear API cache
  Object.keys(apiImageCache).forEach(key => delete apiImageCache[key]);
  localStorage.removeItem('jjk_anilist_image_cache');
  
  console.log('🗑️ All image caches cleared');
};

/**
 * Prefetch all character images from local and API sources
 */
export const prefetchAllImages = async (): Promise<void> => {
  const names = Object.keys(localImageMap);
  
  console.log('🚀 Starting comprehensive image prefetch...');
  
  for (const name of names) {
    try {
      console.log(`🔄 Prefetching image for ${name}...`);
      await getCharacterImageUrl(name);
    } catch (error) {
      console.error(`Failed to prefetch image for ${name}:`, error);
    }
    
    // Small delay to be respectful to APIs
    await new Promise(resolve => setTimeout(resolve, 300));
  }
  
  console.log('✅ Image prefetch completed');
};

/**
 * Get all character names that have local images defined
 */
export const getCharacterNamesWithLocalImages = (): string[] => {
  return Object.keys(localImageMap);
};

/**
 * Check which characters are missing local images
 */
export const getMissingLocalImages = async (): Promise<string[]> => {
  const missing: string[] = [];
  
  for (const [name, path] of Object.entries(localImageMap)) {
    const exists = await checkLocalImage(path);
    if (!exists) {
      missing.push(name);
    }
  }
  
  return missing;
};

/**
 * Validate all character images and return detailed report
 */
export const validateAllCharacterImages = async (): Promise<{
  valid: string[];
  missing: string[];
  withApi: string[];
  withoutImages: string[];
}> => {
  const result = {
    valid: [] as string[],
    missing: [] as string[],
    withApi: [] as string[],
    withoutImages: [] as string[]
  };
  
  for (const name of Object.keys(localImageMap)) {
    try {
      const localPath = getLocalImagePath(name);
      const localExists = await checkLocalImage(localPath);
      
      if (localExists) {
        result.valid.push(name);
      } else {
        result.missing.push(name);
        
        // Check if API has this character
        if (apiImageCache[name] && apiImageCache[name] !== PLACEHOLDER_IMAGE) {
          result.withApi.push(name);
        } else {
          // Try to fetch from API
          const apiUrl = await searchCharacterOnAniList(name);
          if (apiUrl) {
            result.withApi.push(name);
          } else {
            result.withoutImages.push(name);
          }
        }
      }
    } catch (error) {
      console.error(`Error validating ${name}:`, error);
      result.withoutImages.push(name);
    }
  }
  
  return result;
};

/**
 * Helper function to debug character image system
 */
export const debugCharacterImages = async (): Promise<void> => {
  console.log('🔍 Starting character image system debug...');
  
  const validation = await validateAllCharacterImages();
  
  console.log('📊 Character Image Report:');
  console.log(`✅ Valid local images (${validation.valid.length}):`, validation.valid);
  console.log(`❌ Missing local images (${validation.missing.length}):`, validation.missing);
  console.log(`📡 Available via API (${validation.withApi.length}):`, validation.withApi);
  console.log(`🚫 No images available (${validation.withoutImages.length}):`, validation.withoutImages);
  
  console.log('\n📝 Local Image Mappings:');
  Object.entries(localImageMap).forEach(([name, path]) => {
    console.log(`  ${name} -> ${path}`);
  });
  
  console.log('\n🗂️ API Cache Status:');
  Object.entries(apiImageCache).forEach(([name, url]) => {
    console.log(`  ${name} -> ${url === PLACEHOLDER_IMAGE ? 'PLACEHOLDER' : 'CACHED'}`);
  });
};

// Legacy exports for backward compatibility (deprecated)
export const fetchCharacterImage = (characterId: string): Promise<string | null> => {
  console.warn('fetchCharacterImage is deprecated, use getCharacterImageUrl instead');
  return Promise.resolve(null);
};

export const fetchCharacterImageWithVerification = async (
  characterId: string, 
  expectedName?: string
): Promise<{ url: string | null; verified: boolean; actualName?: string }> => {
  console.warn('fetchCharacterImageWithVerification is deprecated, use getCharacterImageUrl instead');
  return { url: null, verified: false };
};

// Legacy export (deprecated)
export const prefetchApiImages = prefetchAllImages;
