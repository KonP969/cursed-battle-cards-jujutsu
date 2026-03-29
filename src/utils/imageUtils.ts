
const PLACEHOLDER_IMAGE = '/placeholder.svg';

/**
 * Get the image URL for a character, falling back to placeholder if empty.
 */
export const getCharacterImageUrl = (character: { imageUrl?: string }): string => {
  return character.imageUrl || PLACEHOLDER_IMAGE;
};
