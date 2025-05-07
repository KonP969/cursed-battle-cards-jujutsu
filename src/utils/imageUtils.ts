
// Utility functions for handling character images

/**
 * Map of character names to Unsplash image IDs that represent them visually
 * These are curated images that fit the theme of Jujutsu Kaisen
 */
const characterImageMap: Record<string, string> = {
  // Główni bohaterowie
  "Yuji Itadori": "photo-1470813740244-df37b8c1edcb", // Niebieska gwieździsta noc
  "Megumi Fushiguro": "photo-1581090464777-f3220bbe1b8b", // Osoba trzymająca niebieską żarówkę
  "Nobara Kugisaki": "photo-1500673922987-e212871fec22", // Zbiornik wodny otoczony drzewami
  "Satoru Gojo": "photo-1526374965328-7f61d4dc18c5", // Kadr z filmu Matrix
  "Sukuna": "photo-1518877593221-1f28583780b4", // Wieloryb wyskakujący z morza
  // Dodatkowe postacie
  "Maki Zenin": "photo-1470813740244-df37b8c1edcb",
  "Toge Inumaki": "photo-1581090464777-f3220bbe1b8b",
  "Panda": "photo-1518877593221-1f28583780b4"
};

/**
 * Get the URL for a character's image
 * @param characterName - Name of the character
 * @param size - Size of the image (width in pixels)
 * @returns URL to the character's image
 */
export const getCharacterImageUrl = (characterName: string, size: number = 600): string => {
  // Sprawdź, czy mamy mapowanie dla tej postaci
  const imageId = characterImageMap[characterName];

  if (imageId) {
    // Użyj Unsplash Source API, aby uzyskać obraz o określonym rozmiarze
    return `https://source.unsplash.com/${imageId}/${size}x${Math.floor(size * 1.33)}`;
  }

  // Fallback do placeholdera, jeśli nie ma mapowania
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
