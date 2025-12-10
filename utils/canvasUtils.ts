import { ResizeSettings } from '../types';

/**
 * Loads an image from a source URL
 */
export const createImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', (error) => reject(error));
    image.src = url;
  });

/**
 * Returns a base64 or blob URL of the processed image
 */
export async function getProcessedImg(
  imageSrc: string,
  resizeSettings: ResizeSettings
): Promise<string> {
  const image = await createImage(imageSrc);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('No 2d context');
  }

  // 1. Determine the source area (Always full image now)
  const sourceX = 0;
  const sourceY = 0;
  const sourceWidth = image.naturalWidth;
  const sourceHeight = image.naturalHeight;

  // Avoid processing 0 dimension images
  if (sourceWidth === 0 || sourceHeight === 0) {
    return '';
  }

  // 2. Determine the target dimensions (Resize)
  let targetWidth = sourceWidth;
  let targetHeight = sourceHeight;

  if (resizeSettings.mode === 'multiplier') {
    targetWidth = Math.round(sourceWidth * resizeSettings.multiplier);
    targetHeight = Math.round(sourceHeight * resizeSettings.multiplier);
  } else {
    // Exact dimensions
    targetWidth = resizeSettings.width;
    targetHeight = resizeSettings.height;
  }

  // Set canvas size to target size
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  // 3. Draw image
  // Better quality smoothing for game assets often helps
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  ctx.drawImage(
    image,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    0,
    0,
    targetWidth,
    targetHeight
  );

  // 4. Export as PNG
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        console.error('Canvas is empty');
        return;
      }
      resolve(URL.createObjectURL(blob));
    }, 'image/png');
  });
}

// Helper to calculate aspect ratio
export function getAspectRatio(width: number, height: number): number {
  return width / height;
}

// Format bytes to human readable
export function formatBytes(bytes: number, decimals = 2) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}
