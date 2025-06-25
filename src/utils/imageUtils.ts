// Simple utilities to preload character images using URLs provided in data

const PLACEHOLDER_IMAGE = '/placeholder.svg';

/**
 * Prefetch an array of image URLs.
 * Resolves once all images fire load or error events.
 */
export const prefetchImageUrls = async (urls: string[]): Promise<void> => {
  await Promise.all(
    urls.map(
      (url) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = () => resolve();
          img.onerror = () => resolve();
          img.src = url;
        })
    )
  );
};

export { PLACEHOLDER_IMAGE };
