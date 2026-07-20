// ASCII Character Sets
export const ASCII_CHARSETS = {
  classic: '@#S%?*+;:-. ',
  dots: '⣿⣾⣽⣻⢿⡿⣟⣯⣷⣤⣠⣀. ',
  blocks: '█▓▒░ ',
  binary: '10 ',
  stars: '✦❈❊☸✵✿☼☀✻✳•· ',
  retro: '█▓▒░▀▄▌▐▖▗▘▙▚▛▜▝▞▟ ',
  custom: ' ' // dynamic custom text
};

export type CharSetName = keyof typeof ASCII_CHARSETS;

/**
 * Maps a brightness value (0-255) to a character in the selected character set
 */
export const getAsciiChar = (brightness: number, charSet: string, invert = false): string => {
  const len = charSet.length;
  // If inverted, map 0 to light, 255 to dark. Otherwise, 0 to dark, 255 to light.
  const index = invert 
    ? Math.floor((brightness / 255) * (len - 1))
    : Math.floor(((255 - brightness) / 255) * (len - 1));
    
  return charSet[Math.max(0, Math.min(len - 1, index))];
};

/**
 * Apply contrast adjustment to a grayscale value
 * contrast range: -100 to 100
 */
export const adjustContrast = (val: number, contrast: number): number => {
  const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));
  const newVal = factor * (val - 128) + 128;
  return Math.max(0, Math.min(255, newVal));
};

/**
 * Interface for ASCII pixel processing
 */
export interface AsciiPixel {
  char: string;
  r: number;
  g: number;
  b: number;
  brightness: number;
}

/**
 * Analyzes image pixel data and converts it into a grid of ASCII character metadata
 */
export const getAsciiGrid = (
  img: HTMLImageElement | HTMLVideoElement,
  targetWidth: number,
  targetHeight: number,
  charSet: string,
  contrast = 0,
  invert = false
): AsciiPixel[][] => {
  // Use temporary offscreen dimensions
  const w = Math.floor(targetWidth);
  const h = Math.floor(targetHeight);

  if (w <= 0 || h <= 0) return [];

  // Create temporary canvas if not already cached
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = w;
  tempCanvas.height = h;
  const tempCtx = tempCanvas.getContext('2d');
  
  if (!tempCtx) return [];

  // Draw image stretched to our target ASCII resolution grid
  tempCtx.drawImage(img, 0, 0, w, h);
  
  try {
    const imgData = tempCtx.getImageData(0, 0, w, h);
    const data = imgData.data;
    const grid: AsciiPixel[][] = [];

    for (let y = 0; y < h; y++) {
      const row: AsciiPixel[] = [];
      for (let x = 0; x < w; x++) {
        const offset = (y * w + x) * 4;
        let r = data[offset];
        let g = data[offset + 1];
        let b = data[offset + 2];
        
        // Calculate relative luminance
        let brightness = 0.299 * r + 0.587 * g + 0.114 * b;
        
        // Apply contrast
        if (contrast !== 0) {
          brightness = adjustContrast(brightness, contrast);
        }

        const char = getAsciiChar(brightness, charSet, invert);
        
        row.push({
          char,
          r,
          g,
          b,
          brightness
        });
      }
      grid.push(row);
    }
    return grid;
  } catch (err) {
    console.error("Failed to read image data (cross-origin issues?):", err);
    return [];
  }
};

/**
 * Helper to generate random glitch strings or characters based on audio energy
 */
export const getGlitchChar = (char: string, glitchChance: number): string => {
  if (Math.random() < glitchChance) {
    const glitchChars = '!@#$%^&*()_+{}:"<>?|`~[]\\;/.,';
    return glitchChars[Math.floor(Math.random() * glitchChars.length)];
  }
  return char;
};
