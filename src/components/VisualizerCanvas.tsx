import React, { useRef, useEffect, useState } from 'react';
import { 
  generateTorus, 
  generateSphere, 
  generateCube, 
  rotateX, 
  rotateY, 
  rotateZ, 
  type Vertex3D 
} from '../utils/threeDMath';
import { getAsciiChar } from '../utils/asciiGenerator';

interface VisualizerCanvasProps {
  getAudioData: () => {
    frequencyData: Uint8Array;
    timeDomainData: Uint8Array;
    bass: number;
    mid: number;
    treble: number;
    volumeEnergy: number;
  };
  isPlaying: boolean;
  objectAsciiDensity: number; // 3D Object font size (1: 8px, 5: 24px)
  backdropAsciiDensity: number; // Backdrop image font size (1: 8px, 5: 24px)
  charSet: string; // User-defined typography string for 3D object
  backdropCharSet: string; // character set string for backdrop image
  glitchStrength: number;
  overlayMode: 'none' | 'classic-bars' | 'classic-wave' | 'bars' | 'wave' | 'orbit' | 'tunnel' | 'butterfly' | 'radial-bars' | 'spiral' | 'kaleidoscope' | 'stickman' | 'robot' | 'heartbeat' | 'cat' | 'dog';
  
  // 3D Visualizer settings
  selectedObject: 'torus' | 'cube' | 'sphere';
  spinSpeed: number; // 0.1 to 3.0

  // Backdrop Image Adjustments
  imageSrc: string | null;
  backdropMode: 'original' | 'ascii';
  imageOpacity: number; // 0.0 to 1.0
  imageBrightness: number; // 0.1 to 2.0

  // Masterpiece / Custom Color Palettes
  selectedArtist: 'gogh' | 'klimt' | 'mondrian' | 'rothko' | 'hockney' | 'custom';
  customPrimaryColor: string; // Hex code
  customSecondaryColor: string; // Hex code

  // 21st Edition Spectrum Custom Colors
  isCustomSpectrumColor: boolean;
  spectrumPrimaryColor: string;
  spectrumSecondaryColor: string;

  // Spectrum Layout Controls
  spectrumRadius: number; // 20 to 400
  spectrumXOffset: number; // -400 to 400
  spectrumYOffset: number; // -400 to 400

  // 3D Object Layout Controls
  objectRadius: number; // 10 to 200
  objectXOffset: number; // -300 to 300
  objectYOffset: number; // -300 to 300

  // Audio Reactive Anim Controls
  reactiveScale: boolean;
  reactiveSpeed: boolean;

  // 11th Edition Custom Coloring & Masks
  canvasBgColor: string;
  backdropPrimaryColor: string;
  backdropSecondaryColor: string;
  silhouetteMode: 'none' | 'bright' | 'dark';
  silhouetteThreshold: number; // 0.0 to 1.0

  // 16th Edition Global Video Rendering triggers
  isRecording: boolean;
  setIsRecording: (val: boolean) => void;

  // Recording aspect ratio
  recordAspectRatio: '16:9' | '1:1' | '9:16';

  // 23rd Edition: Audio+Video download controls
  audioRef: React.RefObject<HTMLAudioElement | null>;
  mediaStreamDest: MediaStreamAudioDestinationNode | null;
  seekAudio: (time: number) => void;
  playAudio: () => void;
  stopAudio: () => void;
  initAudioContext: () => void;
}

interface Palette {
  primary: { r: number; g: number; b: number };
  secondary: { r: number; g: number; b: number };
}

// Masterpiece color palettes inspired by famous painters
const MASTERPIECE_PALETTES: Record<string, Palette> = {
  gogh: { // Vincent van Gogh - Starry Night
    primary: { r: 254, g: 215, b: 0 },      // Sun Gold Yellow
    secondary: { r: 26, g: 47, b: 108 }     // Deep Cobalt Blue
  },
  klimt: { // Gustav Klimt - The Kiss
    primary: { r: 212, g: 175, b: 55 },     // Kiss Gold
    secondary: { r: 122, g: 34, b: 87 }     // Crimson Violet
  },
  mondrian: { // Piet Mondrian - Composition
    primary: { r: 231, g: 42, b: 42 },      // Bold Red
    secondary: { r: 34, g: 97, b: 224 }     // Pure Primary Blue
  },
  rothko: { // Mark Rothko - Color Fields
    primary: { r: 255, g: 107, b: 53 },     // Bright Sunset Orange
    secondary: { r: 62, g: 15, b: 28 }      // Deep Burgundy Wine
  },
  hockney: { // David Hockney - A Bigger Splash
    primary: { r: 42, g: 199, b: 210 },     // California Pool Teal
    secondary: { r: 255, g: 154, b: 162 }   // Pool Rose Pink
  }
};

const hexToRgb = (hex: string): { r: number; g: number; b: number } => {
  const cleanHex = hex.replace('#', '');
  const bigint = parseInt(cleanHex, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return { r, g, b };
};

const lerpColor = (c1: { r: number; g: number; b: number }, c2: { r: number; g: number; b: number }, t: number): string => {
  const r = Math.round(c1.r + (c2.r - c1.r) * t);
  const g = Math.round(c1.g + (c2.g - c1.g) * t);
  const b = Math.round(c1.b + (c2.b - c1.b) * t);
  return `rgb(${r}, ${g}, ${b})`;
};

export const VisualizerCanvas: React.FC<VisualizerCanvasProps> = ({
  getAudioData,
  isPlaying,
  objectAsciiDensity,
  backdropAsciiDensity,
  charSet,
  backdropCharSet,
  glitchStrength,
  overlayMode,
  selectedObject,
  spinSpeed,
  imageSrc,
  backdropMode,
  imageOpacity,
  imageBrightness,
  selectedArtist,
  customPrimaryColor,
  customSecondaryColor,
  isCustomSpectrumColor,
  spectrumPrimaryColor,
  spectrumSecondaryColor,
  spectrumRadius,
  spectrumXOffset,
  spectrumYOffset,
  objectRadius,
  objectXOffset,
  objectYOffset,
  reactiveScale,
  reactiveSpeed,
  canvasBgColor,
  backdropPrimaryColor,
  backdropSecondaryColor,
  silhouetteMode,
  silhouetteThreshold,
  isRecording,
  setIsRecording,
  recordAspectRatio,
  audioRef,
  mediaStreamDest,
  seekAudio,
  playAudio,
  stopAudio,
  initAudioContext
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const imageCacheRef = useRef<HTMLImageElement | null>(null);
  
  const [imageLoaded, setImageLoaded] = useState(false);
  const [gridSize, setGridSize] = useState({ cols: 0, rows: 0 });
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [brightnessGrid, setBrightnessGrid] = useState<number[][]>([]);
  const [cursor, setCursor] = useState<'grab' | 'grabbing'>('grab');
  const [canvasWidth, setCanvasWidth] = useState<number>(800);
  const [canvasHeight, setCanvasHeight] = useState<number>(450);

  // Video Recording References
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const preRecordSizeRef = useRef<{ width: number; height: number } | null>(null);
  const endedListenerRef = useRef<(() => void) | null>(null);
  const isRecordingRef = useRef<boolean>(false);

  // Image drag & zoom refs (for real-time canvas interaction)
  const imageScaleRef = useRef<number>(1.0);
  const imageOffsetXRef = useRef<number>(0);
  const imageOffsetYRef = useRef<number>(0);
  const isDraggingRef = useRef<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragStartOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // 21st Edition Heartbeat particles ref
  const heartbeatParticlesRef = useRef<{ x: number; y: number; char: string; speedY: number; speedX: number; size: number; alpha: number }[]>([]);

  // Rotation angles for 3D spin
  const angleXRef = useRef<number>(0);
  const angleYRef = useRef<number>(0);
  const angleZRef = useRef<number>(0);

  // Matrix Raindrops structure
  const rainDropsRef = useRef<{ x: number; y: number; speed: number; chars: string[] }[]>([]);

  // Dynamic font specs (Two separate tracks!)
  const objFontSize = Math.round(8 + (objectAsciiDensity - 1) * 4);

  const bgFontSize = Math.round(8 + (backdropAsciiDensity - 1) * 4);
  const bgFontWidth = bgFontSize * 0.6;

  // Real-time references of states to avoid React state closure freeze inside render loop
  const stateRef = useRef({
    objectAsciiDensity,
    backdropAsciiDensity,
    charSet,
    backdropCharSet,
    glitchStrength,
    overlayMode,
    selectedObject,
    spinSpeed,
    backdropMode,
    imageOpacity,
    imageBrightness,
    selectedArtist,
    customPrimaryColor,
    customSecondaryColor,
    isCustomSpectrumColor,
    spectrumPrimaryColor,
    spectrumSecondaryColor,
    spectrumRadius,
    spectrumXOffset,
    spectrumYOffset,
    objectRadius,
    objectXOffset,
    objectYOffset,
    reactiveScale,
    reactiveSpeed,
    canvasBgColor,
    backdropPrimaryColor,
    backdropSecondaryColor,
    silhouetteMode,
    silhouetteThreshold
  });

  // Keep stateRef fresh with latest props on change
  useEffect(() => {
    stateRef.current = {
      objectAsciiDensity,
      backdropAsciiDensity,
      charSet,
      backdropCharSet,
      glitchStrength,
      overlayMode,
      selectedObject,
      spinSpeed,
      backdropMode,
      imageOpacity,
      imageBrightness,
      selectedArtist,
      customPrimaryColor,
      customSecondaryColor,
      isCustomSpectrumColor,
      spectrumPrimaryColor,
      spectrumSecondaryColor,
      spectrumRadius,
      spectrumXOffset,
      spectrumYOffset,
      objectRadius,
      objectXOffset,
      objectYOffset,
      reactiveScale,
      reactiveSpeed,
      canvasBgColor,
      backdropPrimaryColor,
      backdropSecondaryColor,
      silhouetteMode,
      silhouetteThreshold
    };
  }, [
    objectAsciiDensity,
    backdropAsciiDensity,
    charSet,
    backdropCharSet,
    glitchStrength,
    overlayMode,
    selectedObject,
    spinSpeed,
    backdropMode,
    imageOpacity,
    imageBrightness,
    selectedArtist,
    customPrimaryColor,
    customSecondaryColor,
    isCustomSpectrumColor,
    spectrumPrimaryColor,
    spectrumSecondaryColor,
    spectrumRadius,
    spectrumXOffset,
    spectrumYOffset,
    objectRadius,
    objectXOffset,
    objectYOffset,
    reactiveScale,
    reactiveSpeed,
    canvasBgColor,
    backdropPrimaryColor,
    backdropSecondaryColor,
    silhouetteMode,
    silhouetteThreshold
  ]);

  // Sync external isRecording prop to media recorder actions
  useEffect(() => {
    isRecordingRef.current = isRecording;
    if (isRecording) {
      if (!mediaRecorderRef.current || mediaRecorderRef.current.state === 'inactive') {
        startRecording();
      }
    } else {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        stopRecording();
      }
    }
  }, [isRecording]);

  // Mouse & Touch Interaction for Backdrop Image Drag / Zoom
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleMouseDown = (e: MouseEvent) => {
      if (!imageCacheRef.current) return;
      isDraggingRef.current = true;
      setCursor('grabbing');
      dragStartRef.current = { x: e.clientX, y: e.clientY };
      dragStartOffsetRef.current = { x: imageOffsetXRef.current, y: imageOffsetYRef.current };
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      imageOffsetXRef.current = dragStartOffsetRef.current.x + dx;
      imageOffsetYRef.current = dragStartOffsetRef.current.y + dy;
    };

    const handleMouseUpOrLeave = () => {
      if (isDraggingRef.current) {
        isDraggingRef.current = false;
        setCursor('grab');
      }
    };

    const handleWheel = (e: WheelEvent) => {
      if (!imageCacheRef.current) return;
      e.preventDefault(); // Prevent page scroll
      const zoomFactor = 1.08;
      let nextScale = imageScaleRef.current;
      if (e.deltaY < 0) {
        nextScale *= zoomFactor;
      } else {
        nextScale /= zoomFactor;
      }
      // Limit zoom between 0.1x and 10x
      imageScaleRef.current = Math.max(0.1, Math.min(10.0, nextScale));
    };

    // Touch Support
    const handleTouchStart = (e: TouchEvent) => {
      if (!imageCacheRef.current || e.touches.length === 0) return;
      isDraggingRef.current = true;
      const touch = e.touches[0];
      dragStartRef.current = { x: touch.clientX, y: touch.clientY };
      dragStartOffsetRef.current = { x: imageOffsetXRef.current, y: imageOffsetYRef.current };
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDraggingRef.current || e.touches.length === 0) return;
      const touch = e.touches[0];
      const dx = touch.clientX - dragStartRef.current.x;
      const dy = touch.clientY - dragStartRef.current.y;
      imageOffsetXRef.current = dragStartOffsetRef.current.x + dx;
      imageOffsetYRef.current = dragStartOffsetRef.current.y + dy;
    };

    const handleTouchEnd = () => {
      isDraggingRef.current = false;
    };

    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseup', handleMouseUpOrLeave);
    canvas.addEventListener('mouseleave', handleMouseUpOrLeave);
    canvas.addEventListener('wheel', handleWheel, { passive: false });

    canvas.addEventListener('touchstart', handleTouchStart);
    canvas.addEventListener('touchmove', handleTouchMove);
    canvas.addEventListener('touchend', handleTouchEnd);

    return () => {
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseup', handleMouseUpOrLeave);
      canvas.removeEventListener('mouseleave', handleMouseUpOrLeave);
      canvas.removeEventListener('wheel', handleWheel);

      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('touchmove', handleTouchMove);
      canvas.removeEventListener('touchend', handleTouchEnd);
    };
  }, [imageLoaded]);

  // Load and cache backdrop image
  useEffect(() => {
    if (!imageSrc) {
      imageCacheRef.current = null;
      setImageLoaded(false);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageCacheRef.current = img;
      setImageLoaded(true);
    };
    img.onerror = () => {
      console.error('Failed to load visualizer image');
      imageCacheRef.current = null;
      setImageLoaded(false);
    };
    img.src = imageSrc;
  }, [imageSrc]);

  // Pre-calculate image luminance grid ONLY when image loads or grid size changes (Optimized Caching) - backdrop density bound!
  useEffect(() => {
    const img = imageCacheRef.current;
    const { cols, rows } = gridSize;
    if (!img || !imageLoaded || cols <= 0 || rows <= 0) {
      setBrightnessGrid([]);
      return;
    }

    try {
      const offscreen = document.createElement('canvas');
      offscreen.width = cols;
      offscreen.height = rows;
      const octx = offscreen.getContext('2d');
      if (!octx) return;

      // Draw downscaled image to offscreen canvas
      octx.drawImage(img, 0, 0, cols, rows);

      const imgData = octx.getImageData(0, 0, cols, rows);
      const data = imgData.data;

      const grid: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0));
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const idx = (y * cols + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          grid[y][x] = lum / 255.0; // 0.0 to 1.0
        }
      }
      setBrightnessGrid(grid);
    } catch (e) {
      console.error('Luminance extraction failed, possibly due to CORS:', e);
      setBrightnessGrid([]);
    }
  }, [imageLoaded, imageSrc, gridSize]);

  // Matrix rain initialization
  const initMatrixRain = (w: number, h: number) => {
    const columns = Math.floor(w / objFontSize);
    const drops = [];
    for (let i = 0; i < columns; i++) {
      drops.push({
        x: i * objFontSize,
        y: Math.random() * -h,
        speed: 2 + Math.random() * 5,
        chars: Array.from({ length: 12 }, () => 
          String.fromCharCode(0x30a0 + Math.random() * 96)
        )
      });
    }
    rainDropsRef.current = drops;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.width;
    let height = canvas.height;

    const handleResize = () => {
      if (!canvas || !containerRef.current) return;
      // During recording, don't override the canvas recording resolution
      if (isRecordingRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      setCanvasWidth(rect.width);
      setCanvasHeight(rect.height);
      width = rect.width;
      height = rect.height;
      
      // GRID SIZE FOR BACKDROP IMAGE ASCII GRID (Depends on backdrop density!)
      const computedCols = Math.floor(rect.width / bgFontWidth);
      const computedRows = Math.floor(rect.height / bgFontSize);
      setGridSize(prev => {
        if (prev.cols === computedCols && prev.rows === computedRows) return prev;
        return { cols: computedCols, rows: computedRows };
      });
      initMatrixRain(rect.width, rect.height);
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    // Cache 3D vertices
    const torusVertices = generateTorus(45, 20, 60, 30);
    const sphereVertices = generateSphere(48, 24, 48);
    const cubeVertices = generateCube(75, 12);

    const render = () => {
      // Always sync width/height from actual canvas dimensions (critical during recording)
      width = canvas.width;
      height = canvas.height;

      // Calculate scale factor relative to normal preview container size if recording
      let scaleFactor = 1.0;
      if (isRecordingRef.current && preRecordSizeRef.current) {
        scaleFactor = canvas.width / preRecordSizeRef.current.width;
      }

      const audioData = getAudioData();
      const { bass, mid, treble, frequencyData } = audioData;

      // Extract current fresh slider/button values from the stateRef object
      const current = stateRef.current;
      
      // Recalculate grid sizing metrics for two tracks (multiplied by scaleFactor)
      const dynObjFontSize = Math.round((8 + (current.objectAsciiDensity - 1) * 4) * scaleFactor);
      const dynObjFontWidth = dynObjFontSize * 0.6;

      const dynBgFontSize = Math.round((8 + (current.backdropAsciiDensity - 1) * 4) * scaleFactor);
      const dynBgFontWidth = dynBgFontSize * 0.6;

      // 1. CUSTOM SOLID BACKGROUND COLOR
      ctx.fillStyle = current.canvasBgColor;
      ctx.fillRect(0, 0, width, height);

      // 2. Add a slight dark overlay using custom canvas background color for motion smoothing
      const bgRgb = hexToRgb(current.canvasBgColor);
      ctx.fillStyle = `rgba(${bgRgb.r}, ${bgRgb.g}, ${bgRgb.b}, ${isPlaying ? 0.22 : 0.4})`;
      ctx.fillRect(0, 0, width, height);

      // 3. BACKGROUND BACKDROP DRAWING (Backdrop density track!)
      if (imageCacheRef.current && imageLoaded && current.imageOpacity > 0.001) {
        const bPrimary = hexToRgb(current.backdropPrimaryColor);
        const bSecondary = hexToRgb(current.backdropSecondaryColor);

        if (current.backdropMode === 'original') {
          ctx.save();
          ctx.globalAlpha = current.imageOpacity;
          ctx.filter = `brightness(${current.imageBrightness})`;

          const img = imageCacheRef.current;
          const imgRatio = img.width / img.height;
          const canvasRatio = width / height;
          let drawW = width;
          let drawH = height;
          let dx = 0;
          let dy = 0;

          if (canvasRatio > imgRatio) {
            drawH = width / imgRatio;
            dy = (height - drawH) / 2;
          } else {
            drawW = height * imgRatio;
            dx = (width - drawW) / 2;
          }

          // Apply user drag offset and zoom scale
          const scale = imageScaleRef.current;
          const offsetX = imageOffsetXRef.current * scaleFactor;
          const offsetY = imageOffsetYRef.current * scaleFactor;
          const scaledW = drawW * scale;
          const scaledH = drawH * scale;
          const finalDx = dx + offsetX + (drawW - scaledW) / 2;
          const finalDy = dy + offsetY + (drawH - scaledH) / 2;

          ctx.drawImage(img, finalDx, finalDy, scaledW, scaledH);
          ctx.restore();
        } 
        
        else if (current.backdropMode === 'ascii') {
          ctx.save();
          
          const cols = Math.floor(width / dynBgFontWidth);
          const rows = Math.floor(height / dynBgFontSize);
          
          if (cols > 0 && rows > 0 && imageCacheRef.current) {
            // Lazy load offscreen canvas
            if (!offscreenCanvasRef.current) {
              offscreenCanvasRef.current = document.createElement('canvas');
            }
            const offscreen = offscreenCanvasRef.current;
            if (offscreen.width !== cols || offscreen.height !== rows) {
              offscreen.width = cols;
              offscreen.height = rows;
            }
            
            const octx = offscreen.getContext('2d');
            const img = imageCacheRef.current;
            
            if (octx && img) {
              octx.clearRect(0, 0, cols, rows);
              
              const imgRatio = img.width / img.height;
              const canvasRatio = cols / rows;
              let drawW = cols;
              let drawH = rows;
              let dx = 0;
              let dy = 0;

              if (canvasRatio > imgRatio) {
                drawH = cols / imgRatio;
                dy = (rows - drawH) / 2;
              } else {
                drawW = rows * imgRatio;
                dx = (cols - drawW) / 2;
              }

              // Apply drag & zoom offsets to grid analysis (normalized to current dimensions)
              const scale = imageScaleRef.current;
              const gridOffsetX = (imageOffsetXRef.current / (preRecordSizeRef.current?.width || width)) * cols;
              const gridOffsetY = (imageOffsetYRef.current / (preRecordSizeRef.current?.height || height)) * rows;

              const scaledW = drawW * scale;
              const scaledH = drawH * scale;
              const finalDx = dx + gridOffsetX + (drawW - scaledW) / 2;
              const finalDy = dy + gridOffsetY + (rows - scaledH) / 2;

              octx.drawImage(img, finalDx, finalDy, scaledW, scaledH);

              try {
                const imgData = octx.getImageData(0, 0, cols, rows);
                const data = imgData.data;

                ctx.font = `${dynBgFontSize}px 'Fira Code', 'Courier New', Courier, monospace`;
                ctx.textBaseline = 'top';

                for (let y = 0; y < rows; y++) {
                  for (let x = 0; x < cols; x++) {
                    const idx = (y * cols + x) * 4;
                    const r = data[idx];
                    const g = data[idx + 1];
                    const b = data[idx + 2];
                    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0;

                    if (lum < 0.03) continue;

                    if (current.silhouetteMode === 'bright' && lum < current.silhouetteThreshold) {
                      continue;
                    }
                    if (current.silhouetteMode === 'dark' && lum > current.silhouetteThreshold) {
                      continue;
                    }

                    const modifiedLum = Math.min(1.0, lum * current.imageBrightness);
                    const char = getAsciiChar(Math.round(modifiedLum * 255), current.backdropCharSet, false);
                    
                    if (char !== ' ') {
                      ctx.fillStyle = lerpColor(bSecondary, bPrimary, modifiedLum);
                      ctx.globalAlpha = current.imageOpacity * modifiedLum;
                      ctx.fillText(char, x * dynBgFontWidth, y * dynBgFontSize);
                    }
                  }
                }
              } catch (e) {
                console.error('[ASCII Render] Image data security or extraction error', e);
              }
            }
          }
          ctx.restore();
        }
      }

      ctx.save();

      // Resolve 3D Object active color palette
      let palette: Palette = MASTERPIECE_PALETTES.gogh;
      if (current.selectedArtist === 'custom') {
        palette = {
          primary: hexToRgb(current.customPrimaryColor),
          secondary: hexToRgb(current.customSecondaryColor)
        };
      } else if (MASTERPIECE_PALETTES[current.selectedArtist]) {
        palette = MASTERPIECE_PALETTES[current.selectedArtist];
      }

      // Determine active 3D vertices
      let activeVertices: Vertex3D[] = torusVertices;
      if (current.selectedObject === 'cube') {
        activeVertices = cubeVertices;
      } else if (current.selectedObject === 'sphere') {
        activeVertices = sphereVertices;
      }

      const baseRotation = 0.005 * current.spinSpeed;
      const audioRotationBoost = (isPlaying && current.reactiveSpeed) ? (bass * 0.04 + mid * 0.015) : 0;
      const deltaAngle = baseRotation + audioRotationBoost;

      angleXRef.current += deltaAngle * 0.7;
      angleYRef.current += deltaAngle;
      angleZRef.current += deltaAngle * 0.4;

      const ax = angleXRef.current;
      const ay = angleYRef.current;
      const az = angleZRef.current;

      // 3D Object grid resolution calculations (Object density track!)
      const objCols = Math.floor(width / dynObjFontWidth);
      const objRows = Math.floor(height / dynObjFontSize);

      if (objCols > 0 && objRows > 0) {
        const charBuffer: string[][] = Array.from({ length: objRows }, () => Array(objCols).fill(' '));
        const zBuffer: number[][] = Array.from({ length: objRows }, () => Array(objCols).fill(-Infinity));
        const luminanceBuffer: number[][] = Array.from({ length: objRows }, () => Array(objCols).fill(0));

        const distance = 160;
        const scalePulse = (isPlaying && current.reactiveScale) ? (1.0 + bass * 0.42 + treble * 0.08) : 1.0;
        const K2 = current.objectRadius * scalePulse * scaleFactor;
        const pulseScale = 1.0;

        const lightDir = { x: 0.6, y: 0.9, z: -1.2 };
        const lightMag = Math.sqrt(lightDir.x * lightDir.x + lightDir.y * lightDir.y + lightDir.z * lightDir.z);
        const ldx = lightDir.x / lightMag;
        const ldy = lightDir.y / lightMag;
        const ldz = lightDir.z / lightMag;

        const isTypographyMode = current.charSet && current.charSet.trim().length > 0;
        const textSeed = isTypographyMode ? current.charSet.trim() : '•';

        activeVertices.forEach((vertex, idx) => {
          const px = vertex.pos.x * pulseScale;
          const py = vertex.pos.y * pulseScale;
          const pz = vertex.pos.z * pulseScale;

          let r = rotateX({ x: px, y: py, z: pz }, ax);
          r = rotateY(r, ay);
          r = rotateZ(r, az);

          let n = rotateX({ x: vertex.normal.x, y: vertex.normal.y, z: vertex.normal.z }, ax);
          n = rotateY(n, ay);
          n = rotateZ(n, az);

          const tz = r.z + distance;
          if (tz <= 0) return;

          const sx = Math.floor(width / 2 + (current.objectXOffset * scaleFactor) + (r.x * K2 * 1.5) / tz);
          const sy = Math.floor(height / 2 + (current.objectYOffset * scaleFactor) + (r.y * K2) / tz);

          const gridX = Math.floor(sx / dynObjFontWidth);
          const gridY = Math.floor(sy / dynObjFontSize);

          if (gridX >= 0 && gridX < objCols && gridY >= 0 && gridY < objRows) {
            const dot = n.x * ldx + n.y * ldy + n.z * ldz;
            let luminance = Math.max(0, dot);

            if (isPlaying && current.glitchStrength > 0 && Math.random() < (current.glitchStrength * treble * 0.05)) {
              luminance = Math.random();
            }

            const oneOverZ = 1 / tz;
            if (oneOverZ > zBuffer[gridY][gridX]) {
              zBuffer[gridY][gridX] = oneOverZ;
              luminanceBuffer[gridY][gridX] = luminance;
              
              if (isTypographyMode) {
                charBuffer[gridY][gridX] = textSeed[idx % textSeed.length];
              } else {
                const brightness = Math.round(luminance * 255);
                charBuffer[gridY][gridX] = getAsciiChar(brightness, '@#S%?*+;:-. ', false);
              }
            }
          }
        });

        ctx.font = `bold ${dynObjFontSize}px 'Fira Code', 'Courier New', Courier, monospace`;
        ctx.textBaseline = 'top';

        for (let y = 0; y < objRows; y++) {
          let rowStr = '';
          let lastFillStyle = '';
          let startX = 0;

          for (let x = 0; x < objCols; x++) {
            const char = charBuffer[y][x];
            const lum = luminanceBuffer[y][x];
            let fillStyle = `rgba(${palette.secondary.r}, ${palette.secondary.g}, ${palette.secondary.b}, 0.2)`;

            if (char !== ' ') {
              const depthT = Math.min(1, Math.max(0, (zBuffer[y][x] * 120)));
              const blendFactor = (lum * 0.6) + (depthT * 0.4);
              fillStyle = lerpColor(palette.secondary, palette.primary, blendFactor);
            }

            if (x === 0) {
              rowStr = char;
              lastFillStyle = fillStyle;
              startX = 0;
            } else if (fillStyle === lastFillStyle) {
              rowStr += char;
            } else {
              if (rowStr.trim().length > 0) {
                ctx.fillStyle = lastFillStyle;
                if (current.selectedArtist === 'gogh' || current.selectedArtist === 'klimt' || current.selectedArtist === 'custom') {
                  ctx.shadowColor = lastFillStyle;
                  ctx.shadowBlur = 4;
                }
                ctx.fillText(rowStr, startX * dynObjFontWidth, y * dynObjFontSize);
              }
              rowStr = char;
              lastFillStyle = fillStyle;
              startX = x;
            }
          }

          if (rowStr.trim().length > 0) {
            ctx.fillStyle = lastFillStyle;
            ctx.fillText(rowStr, startX * dynObjFontWidth, y * dynObjFontSize);
          }
        }
        ctx.shadowBlur = 0;
      }

      ctx.restore();

      // 3. MULTI-MODE SPECTRUM OVERLAYS
      if (current.overlayMode !== 'none') {
        ctx.save();
        
        // 21st Edition: Resolve Spectrum-only Color Palette (Decoupled!)
        let specPalette: Palette = palette; // fallbacks to 3D artist theme
        if (current.isCustomSpectrumColor) {
          specPalette = {
            primary: hexToRgb(current.spectrumPrimaryColor),
            secondary: hexToRgb(current.spectrumSecondaryColor)
          };
        }

        const centerX = width / 2 + (current.spectrumXOffset * scaleFactor);
        const centerY = height / 2 + (current.spectrumYOffset * scaleFactor);
        const scaledSpectrumRadius = current.spectrumRadius * scaleFactor;

        // A. CLASSIC HORIZONTAL BARS
        if (current.overlayMode === 'classic-bars' && frequencyData.length > 0) {
          const barCount = Math.min(60, objCols);
          const maxW = width * (scaledSpectrumRadius / 250);
          const startX = centerX - maxW / 2;
          const barWidth = maxW / barCount;
          const dataStep = Math.floor(frequencyData.length / barCount);
          
          ctx.font = `bold ${Math.max(10, dynObjFontSize - 2)}px 'Fira Code', 'Courier New', Courier, monospace`;
          ctx.textAlign = 'center';
          
          for (let i = 0; i < barCount; i++) {
            const val = frequencyData[i * dataStep] || 0;
            const norm = val / 255;
            
            const maxLines = Math.max(2, Math.floor(objRows * 0.5 * (scaledSpectrumRadius / 100)));
            const activeLines = Math.round(norm * maxLines);
            const bx = startX + i * barWidth + barWidth / 2;
            if (bx < 0 || bx > width) continue;
            
            for (let l = 0; l < activeLines; l++) {
              const by = height - (l * dynObjFontSize) - (20 * scaleFactor) + (current.spectrumYOffset * scaleFactor);
              if (by < 0 || by > height) continue;
              
              let barChar = '█';
              if (l === activeLines - 1) barChar = '▀';
              else if (l === activeLines - 2) barChar = '▓';
              else if (l < activeLines / 2) barChar = '▒';

              ctx.fillStyle = lerpColor(specPalette.secondary, specPalette.primary, l / maxLines);
              ctx.fillText(barChar, bx, by);
            }
          }
        } 
        
        // B. CLASSIC HORIZONTAL WAVE
        else if (current.overlayMode === 'classic-wave' && audioData.timeDomainData.length > 0) {
          const timeData = audioData.timeDomainData;
          const wavePoints = Math.min(80, objCols);
          const step = Math.floor(timeData.length / wavePoints);
          const maxW = width * (scaledSpectrumRadius / 250);
          const startX = centerX - maxW / 2;

          ctx.font = `bold ${dynObjFontSize}px 'Fira Code', 'Courier New', Courier, monospace`;
          
          for (let i = 0; i < wavePoints; i++) {
            const val = timeData[i * step] || 128;
            const offsetNormalized = (val - 128) / 128;
            
            const baseCenterY = height / 2 + (current.spectrumYOffset * scaleFactor);
            const waveAmplitude = height * 0.25 * (scaledSpectrumRadius / 100) * (isPlaying ? mid * 0.8 + 0.2 : 0.05);
            const wy = baseCenterY + offsetNormalized * waveAmplitude;
            const wx = startX + (i / wavePoints) * maxW;
            if (wx < 0 || wx > width) continue;
            
            const waveChars = '≈~=x*o#@';
            const charIdx = Math.min(waveChars.length - 1, Math.floor(Math.abs(offsetNormalized) * waveChars.length));
            
            ctx.fillStyle = lerpColor(specPalette.secondary, specPalette.primary, Math.abs(offsetNormalized));
            ctx.fillText(waveChars[charIdx], wx, wy);
          }
        }

        // C. CIRCULAR RING
        else if (current.overlayMode === 'bars' && frequencyData.length > 0) {
          const ringPoints = 64;
          const dataStep = Math.floor(frequencyData.length / ringPoints);
          
          ctx.font = `bold ${Math.max(10, dynObjFontSize - 2)}px 'Fira Code', 'Courier New', Courier, monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          
          const numRings = 3;
          for (let r = 0; r < numRings; r++) {
            const baseRadius = scaledSpectrumRadius + r * (20 * scaleFactor);
            
            for (let i = 0; i < ringPoints; i++) {
              const val = frequencyData[i * dataStep] || 0;
              const norm = val / 255;
              
              const angle = (i / ringPoints) * 2 * Math.PI + (isPlaying ? Date.now() * 0.0004 * (r + 1) : 0);
              const amp = 45 * norm * scaleFactor;
              const radius = baseRadius + amp;
              
              const rx = centerX + radius * Math.cos(angle) * 1.35;
              const ry = centerY + radius * Math.sin(angle);
              
              let char = '•';
              if (norm > 0.7) char = '█';
              else if (norm > 0.4) char = '▒';
              else if (norm > 0.1) char = '░';

              ctx.fillStyle = lerpColor(specPalette.secondary, specPalette.primary, norm);
              ctx.fillText(char, rx, ry);
            }
          }
        } 
        
        // D. CIRCULAR SINE RING
        else if (current.overlayMode === 'wave' && frequencyData.length > 0) {
          const ringPoints = 80;
          const dataStep = Math.floor(frequencyData.length / ringPoints);
          
          ctx.font = `bold ${dynObjFontSize}px 'Fira Code', 'Courier New', Courier, monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          
          for (let i = 0; i < ringPoints; i++) {
            const val = frequencyData[i * dataStep] || 0;
            const norm = val / 255;
            
            const angle = (i / ringPoints) * 2 * Math.PI;
            const amp = Math.sin(angle * 12 + (isPlaying ? Date.now() * 0.01 : 0)) * 25 * norm * scaleFactor;
            const radius = scaledSpectrumRadius + amp;
            
            const rx = centerX + radius * Math.cos(angle) * 1.35;
            const ry = centerY + radius * Math.sin(angle);
            
            const waveChars = '≈~=+*o';
            const charIdx = Math.min(waveChars.length - 1, Math.floor(norm * waveChars.length));
            const char = waveChars[charIdx] || '.';

            ctx.fillStyle = lerpColor(specPalette.secondary, specPalette.primary, norm);
            ctx.fillText(char, rx, ry);
          }
        } 
        
        // E. ORBITAL PARTICLES
        else if (current.overlayMode === 'orbit' && frequencyData.length > 0) {
          const particleCount = 48;
          const dataStep = Math.floor(frequencyData.length / particleCount);
          
          ctx.font = `${dynObjFontSize}px 'Fira Code', 'Courier New', Courier, monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          for (let i = 0; i < particleCount; i++) {
            const val = frequencyData[i * dataStep] || 0;
            const norm = val / 255;
            
            const angle = (i / particleCount) * 2 * Math.PI + (Date.now() * (0.0004 + (isPlaying ? bass * 0.0008 : 0)));
            
            const rx = centerX + (scaledSpectrumRadius + norm * (60 * scaleFactor)) * Math.cos(angle) * 1.5;
            const ry = centerY + (scaledSpectrumRadius + norm * (60 * scaleFactor)) * Math.sin(angle) * 0.5;
            
            const orbitChars = '•°*+o';
            const charIdx = Math.min(orbitChars.length - 1, Math.floor(norm * orbitChars.length));
            const char = orbitChars[charIdx] || '.';

            ctx.fillStyle = lerpColor(specPalette.secondary, specPalette.primary, norm);
            ctx.fillText(char, rx, ry);
          }
        } 
        
        // F. 3D TUNNEL PERSPECTIVE
        else if (current.overlayMode === 'tunnel' && frequencyData.length > 0) {
          const ringCount = 8;
          const pointsPerRing = 24;
          const dataStep = Math.floor(frequencyData.length / (ringCount * pointsPerRing));

          ctx.font = `bold ${Math.max(9, dynObjFontSize - 4)}px 'Fira Code', 'Courier New', Courier, monospace`;
          ctx.textAlign = 'center';
          
          for (let r = 0; r < ringCount; r++) {
            const zDistance = (300 * scaleFactor) - ((r * 35 * scaleFactor) + (isPlaying ? Date.now() * 0.08 : 0)) % (280 * scaleFactor);
            if (zDistance <= 10) continue;
            
            const tunnelRadius = (scaledSpectrumRadius * 80 * scaleFactor) / zDistance;
            
            for (let p = 0; p < pointsPerRing; p++) {
              const val = frequencyData[(r * pointsPerRing + p) * dataStep] || 0;
              const norm = val / 255;
              
              const angle = (p / pointsPerRing) * 2 * Math.PI + (zDistance * 0.004);
              const rx = centerX + (tunnelRadius + norm * 15 * scaleFactor) * Math.cos(angle) * 1.35;
              const ry = centerY + (tunnelRadius + norm * 15 * scaleFactor) * Math.sin(angle);
              
              const char = norm > 0.6 ? '█' : norm > 0.3 ? '▒' : '░';
              const opacity = Math.min(1, Math.max(0, 1.2 - zDistance / (280 * scaleFactor)));
              
              ctx.fillStyle = lerpColor(specPalette.secondary, specPalette.primary, norm);
              ctx.save();
              ctx.globalAlpha = opacity;
              ctx.fillText(char, rx, ry);
              ctx.restore();
            }
          }
        }

        // G. EDM BUTTERFLY SYMMETRY
        else if (current.overlayMode === 'butterfly' && frequencyData.length > 0) {
          const bands = 32;
          const dataStep = Math.floor(frequencyData.length / bands);
          
          ctx.font = `bold ${Math.max(10, dynObjFontSize - 2)}px 'Fira Code', 'Courier New', Courier, monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          
          for (let i = 0; i < bands; i++) {
            const val = frequencyData[i * dataStep] || 0;
            const norm = val / 255;
            
            const angleRight = -Math.PI/3 + (i / bands) * (2 * Math.PI / 3) + (isPlaying ? Math.sin(Date.now() * 0.002) * 0.1 : 0);
            
            const flapSpeed = isPlaying ? Date.now() * 0.015 : 0;
            const wingFlap = Math.abs(Math.sin(flapSpeed)) * 30 * scaleFactor * norm;
            const radius = scaledSpectrumRadius + norm * 80 * scaleFactor - wingFlap;
            
            const rxR = centerX + radius * Math.cos(angleRight) * 1.4;
            const ryR = centerY + radius * Math.sin(angleRight) * (0.8 + norm * 0.4);
            
            const rxL = centerX - radius * Math.cos(angleRight) * 1.4;
            const ryL = centerY + radius * Math.sin(angleRight) * (0.8 + norm * 0.4);
            
            let char = '░';
            if (norm > 0.7) char = '█';
            else if (norm > 0.4) char = '▓';
            else if (norm > 0.2) char = '▒';

            ctx.fillStyle = lerpColor(specPalette.secondary, specPalette.primary, norm);
            ctx.fillText(char, rxR, ryR);
            ctx.fillText(char, rxL, ryL);
            
            if (i === 0 || i === bands - 1) {
              const antRadius = radius + 30 * scaleFactor;
              const antX_R = centerX + antRadius * Math.cos(angleRight * 1.2) * 1.4;
              const antY_R = centerY + antRadius * Math.sin(angleRight * 1.2);
              const antX_L = centerX - antRadius * Math.cos(angleRight * 1.2) * 1.4;
              const antY_L = centerY + antRadius * Math.sin(angleRight * 1.2);
              
              ctx.fillText('•', antX_R, antY_R);
              ctx.fillText('•', antX_L, antY_L);
            }
          }
        }

        // H. RADIAL BARS
        else if (current.overlayMode === 'radial-bars' && frequencyData.length > 0) {
          const radialPoints = 72;
          const dataStep = Math.floor(frequencyData.length / radialPoints);
          
          ctx.font = `bold ${Math.max(10, dynObjFontSize - 2)}px 'Fira Code', 'Courier New', Courier, monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          for (let i = 0; i < radialPoints; i++) {
            const val = frequencyData[i * dataStep] || 0;
            const norm = val / 255;
            
            const angle = (i / radialPoints) * 2 * Math.PI + (isPlaying ? Date.now() * 0.0002 : 0);
            const barLen = Math.floor(6 * norm * (scaledSpectrumRadius / 100));
            
            for (let step = 0; step < barLen; step++) {
              const dist = scaledSpectrumRadius + step * dynObjFontSize * 0.8;
              const rx = centerX + dist * Math.cos(angle) * 1.35;
              const ry = centerY + dist * Math.sin(angle);
              
              let char = '░';
              if (step === barLen - 1) char = '•';
              else if (step > barLen / 2) char = '▒';
              else char = '█';

              ctx.fillStyle = lerpColor(specPalette.secondary, specPalette.primary, step / Math.max(1, barLen));
              ctx.fillText(char, rx, ry);
            }
          }
        }

        // I. HYPNOTIC SPIRAL
        else if (current.overlayMode === 'spiral' && frequencyData.length > 0) {
          const spiralPoints = 120;
          const dataStep = Math.floor(frequencyData.length / spiralPoints);
          
          ctx.font = `bold ${Math.max(8, dynObjFontSize - 3)}px 'Fira Code', 'Courier New', Courier, monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          for (let i = 0; i < spiralPoints; i++) {
            const val = frequencyData[i * dataStep] || 0;
            const norm = val / 255;
            
            const theta = (i * 0.15) + (isPlaying ? Date.now() * 0.0015 * (1 + bass * 0.4) : 0);
            const baseDist = scaledSpectrumRadius * 0.3 + (i * 1.5 * (scaledSpectrumRadius / 120));
            const dist = baseDist + norm * 35 * scaleFactor;
            
            const rx = centerX + dist * Math.cos(theta) * 1.35;
            const ry = centerY + dist * Math.sin(theta);
            
            if (rx < 0 || rx > width || ry < 0 || ry > height) continue;

            const spiralChars = '☼*+•· ';
            const charIdx = Math.min(spiralChars.length - 1, Math.floor((1 - norm) * spiralChars.length));
            const char = spiralChars[charIdx] || '·';

            ctx.fillStyle = lerpColor(specPalette.secondary, specPalette.primary, norm);
            ctx.fillText(char, rx, ry);
          }
        }

        // J. MANDALA KALEIDOSCOPE
        else if (current.overlayMode === 'kaleidoscope' && frequencyData.length > 0) {
          const bands = 24;
          const dataStep = Math.floor(frequencyData.length / bands);
          
          ctx.font = `bold ${Math.max(9, dynObjFontSize - 2)}px 'Fira Code', 'Courier New', Courier, monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          for (let i = 0; i < bands; i++) {
            const val = frequencyData[i * dataStep] || 0;
            const norm = val / 255;
            
            const baseAngle = (i / bands) * Math.PI / 4;
            const radius = scaledSpectrumRadius + norm * 50 * scaleFactor;

            for (let axis = 0; axis < 8; axis++) {
              const angle = baseAngle + (axis * Math.PI / 4) + (isPlaying ? Math.sin(Date.now() * 0.0003) * 0.2 : 0);
              const rx = centerX + radius * Math.cos(angle) * 1.35;
              const ry = centerY + radius * Math.sin(angle);
              
              if (rx < 0 || rx > width || ry < 0 || ry > height) continue;

              const chars = '✦❈☼✻✿•·';
              const charIdx = Math.min(chars.length - 1, Math.floor(norm * chars.length));
              const char = chars[charIdx] || '•';

              ctx.fillStyle = lerpColor(specPalette.secondary, specPalette.primary, norm);
              ctx.fillText(char, rx, ry);
            }
          }
        }

        // K. DANCING STICKMAN - BASS REACTIVE stickman (spectrumRadius=scale)
        else if (current.overlayMode === 'stickman') {
          // Scale factor: spectrumRadius drives the overall body size (100 = default)
          const smScale = (current.spectrumRadius / 100) * scaleFactor;
          const smFontSize = Math.max(8, Math.round((dynObjFontSize + 2) * smScale));
          ctx.font = `bold ${smFontSize}px 'Fira Code', 'Courier New', Courier, monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          const sx = centerX;
          const sy = centerY;

          // Bass volume dynamics
          const bassBoost = isPlaying ? bass * 1.2 : 0;
          const beatCycle = isPlaying ? Date.now() * 0.008 : 0;

          // Scale all geometry by smScale
          const headRad = (12 + bassBoost * 14) * smScale;
          const bodyLen = (35 + bassBoost * 8) * smScale;
          const armLen = 25 * smScale;
          const legLen = 30 * smScale;
          const armYOff = 10 * smScale;

          // Dancing limb sway angles
          const armAngle = Math.sin(beatCycle) * 0.9 * (1 + bassBoost * 0.5);
          const legAngle = Math.cos(beatCycle * 0.8) * 0.8 * (1 + bassBoost * 0.4);
          const hipSway = Math.sin(beatCycle * 1.4) * 12 * smScale * (isPlaying ? 1 : 0.1);

          ctx.fillStyle = lerpColor(specPalette.secondary, specPalette.primary, isPlaying ? 0.85 : 0.5);

          // 1. Head
          ctx.fillText('O', sx + hipSway, sy - headRad - 15 * smScale);

          // 2. Spine
          for (let off = 0; off < bodyLen; off += Math.max(4, 6 * smScale)) {
            const ratio = off / bodyLen;
            ctx.fillText('|', sx + hipSway * (1 - ratio), sy - 15 * smScale + off);
          }

          // 3. Arms
          const armY = sy - armYOff;
          const leftArmX = sx - armLen * Math.cos(armAngle);
          const leftArmY = armY + armLen * Math.sin(armAngle);
          const rightArmX = sx + armLen * Math.cos(armAngle);
          const rightArmY = armY - armLen * Math.sin(armAngle);

          ctx.fillText('\\', (sx + leftArmX)/2 + hipSway*0.5, (armY + leftArmY)/2);
          ctx.fillText('○', leftArmX + hipSway*0.5, leftArmY);
          ctx.fillText('/', (sx + rightArmX)/2 + hipSway*0.5, (armY + rightArmY)/2);
          ctx.fillText('○', rightArmX + hipSway*0.5, rightArmY);

          // 4. Legs
          const pelvisY = sy + bodyLen - 15 * smScale;
          const leftLegX = sx - 20 * smScale * Math.sin(legAngle);
          const leftLegY = pelvisY + legLen * Math.cos(legAngle);
          const rightLegX = sx + 20 * smScale * Math.sin(legAngle);
          const rightLegY = pelvisY + legLen * Math.sin(legAngle + Math.PI/2);

          ctx.fillText('/', (sx + leftLegX)/2, (pelvisY + leftLegY)/2);
          ctx.fillText('_', leftLegX, leftLegY);
          ctx.fillText('\\', (sx + rightLegX)/2, (pelvisY + rightLegY)/2);
          ctx.fillText('_', rightLegX, rightLegY);
        }

        // L. PULSE ROBOT - 3D ROBOT POP-LOCK DANCING (spectrumRadius=scale)
        else if (current.overlayMode === 'robot') {
          const rbScale = (current.spectrumRadius / 100) * scaleFactor;
          const rbFontSize = Math.max(8, Math.round((dynObjFontSize + 1) * rbScale));
          ctx.font = `bold ${rbFontSize}px 'Fira Code', 'Courier New', Courier, monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          const rx = centerX;
          const ry = centerY;
          const energy = isPlaying ? mid * 1.5 : 0;
          const popCycle = isPlaying ? Math.floor(Date.now() * 0.007) % 4 : 0;

          // All geometry scaled by rbScale
          const headTop = 48 * rbScale;
          const headRow1 = 35 * rbScale;
          const headRow2 = 25 * rbScale;
          const headRow3 = 15 * rbScale;
          const chestTop = 5 * rbScale;
          const chestMid = -5 * rbScale;
          const chestBot = -15 * rbScale;
          const armOffX = 35 * rbScale;
          const legOffX = 10 * rbScale;
          const legY = 25 * rbScale;

          ctx.fillStyle = lerpColor(specPalette.secondary, specPalette.primary, isPlaying ? 0.9 : 0.6);

          // Antenna bulb
          ctx.fillText('¤', rx, ry - headTop - (isPlaying ? Math.sin(Date.now()*0.02)*6*rbScale : 0));
          ctx.fillText('|', rx, ry - headTop + 6*rbScale);

          // Head
          ctx.fillText('╔═════╗', rx, ry - headRow1);
          ctx.fillText(`║  ${isPlaying && treble > 0.6 ? '✖ ✖' : '● ●'}  ║`, rx, ry - headRow2);
          ctx.fillText('╚══╦══╝', rx, ry - headRow3);

          // Chest with EQ meter
          const eqLength = Math.min(5, Math.round(energy * 5));
          const eqBar = eqLength > 0 ? '■'.repeat(eqLength) + '░'.repeat(5 - eqLength) : '░░░░░';
          ctx.fillText('╔═══════╗', rx, ry + chestTop);
          ctx.fillText(`║ [${eqBar}] ║`, rx, ry + chestMid);
          ctx.fillText('╚══╦═╦══╝', rx, ry + chestBot);

          // Pop-lock arms
          let lArm = '\\_'; let rArm = '_/';
          if (popCycle === 1) { lArm = '┌─'; rArm = '─┐'; }
          else if (popCycle === 2) { lArm = '|_'; rArm = ' _|'; }
          else if (popCycle === 3) { lArm = '/_'; rArm = '_\\'; }
          ctx.fillText(lArm, rx - armOffX, ry + chestMid);
          ctx.fillText(rArm, rx + armOffX, ry + chestMid);

          // Legs
          let lLeg = '|'; let rLeg = '|';
          if (isPlaying && bass > 0.5) { lLeg = '/'; rLeg = '\\'; }
          ctx.fillText(lLeg, rx - legOffX, ry + legY);
          ctx.fillText(rLeg, rx + legOffX, ry + legY);
          ctx.fillText('▄', rx - legOffX, ry + legY + 8*rbScale);
          ctx.fillText('▄', rx + legOffX, ry + legY + 8*rbScale);
        }

        // N. DANCING CAT (spectrumRadius=scale)
        else if (current.overlayMode === 'cat') {
          const catScale = (current.spectrumRadius / 100) * scaleFactor;
          const catFont = Math.max(8, Math.round((dynObjFontSize + 2) * catScale));
          ctx.font = `bold ${catFont}px 'Fira Code', 'Courier New', Courier, monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          const cx = centerX;
          const cy = centerY;
          const beatCycle = isPlaying ? Date.now() * 0.008 : 0;
          const bassBoost = isPlaying ? bass : 0;
          const bounce = Math.sin(beatCycle) * 6 * catScale * (isPlaying ? 1 : 0.1);
          const tailWag = Math.sin(beatCycle * 1.3) * 0.6;
          const earFlick = isPlaying && treble > 0.6 ? '*' : '^';

          ctx.fillStyle = lerpColor(specPalette.secondary, specPalette.primary, isPlaying ? 0.9 : 0.55);

          // Ears
          const earY = cy - 45 * catScale + bounce;
          ctx.fillText(`${earFlick}   ${earFlick}`, cx, earY);

          // Head with whiskers
          const headY = cy - 32 * catScale + bounce;
          ctx.fillText('( ・ω・ )', cx, headY);

          // Whisker lines
          const whiskY = cy - 28 * catScale + bounce;
          ctx.fillText('---   ---', cx, whiskY);

          // Body: bounces with beat
          const bodyY = cy - 10 * catScale + bounce;
          ctx.fillText(' (  ヘ  ) ', cx, bodyY);

          // Paws / arms animated
          const pawAngle = Math.sin(beatCycle) * 0.6 * (1 + bassBoost);
          const pawY = cy + 5 * catScale + bounce;
          const lPaw = pawAngle > 0 ? '\\o' : '/o';
          const rPaw = pawAngle > 0 ? 'o/' : 'o\\';
          ctx.fillText(lPaw, cx - 22 * catScale, pawY);
          ctx.fillText(rPaw, cx + 22 * catScale, pawY);

          // Legs
          const legY2 = cy + 20 * catScale + bounce;
          ctx.fillText(' | |  | | ', cx, legY2);

          // Feet
          const footY = cy + 32 * catScale + bounce * 0.5;
          ctx.fillText('( ω )( ω)', cx, footY);

          // Tail wags left/right
          const tailY = cy + 10 * catScale + bounce;
          const tailChar = tailWag > 0.3 ? 'ヘ~♪' : tailWag < -0.3 ? '~へ♪' : '~ω~';
          ctx.fillText(tailChar, cx + 32 * catScale, tailY);
        }

        // O. DANCING DOG (spectrumRadius=scale)
        else if (current.overlayMode === 'dog') {
          const dogScale = (current.spectrumRadius / 100) * scaleFactor;
          const dogFont = Math.max(8, Math.round((dynObjFontSize + 2) * dogScale));
          ctx.font = `bold ${dogFont}px 'Fira Code', 'Courier New', Courier, monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          const dx = centerX;
          const dy = centerY;
          const beatCycle = isPlaying ? Date.now() * 0.008 : 0;
          const bassBoost = isPlaying ? bass : 0;
          const bounce = Math.sin(beatCycle) * 7 * dogScale * (isPlaying ? 1 : 0.1);
          const tailWag = Math.sin(beatCycle * 2.0); // fast tail wag
          const isExcited = isPlaying && bass > 0.55;

          ctx.fillStyle = lerpColor(specPalette.secondary, specPalette.primary, isPlaying ? 0.88 : 0.52);

          // Floppy ears (hang down and flap on bass hit)
          const earY = dy - 40 * dogScale + bounce;
          const earFlap = isExcited ? '\\   /' : 'u   u';
          ctx.fillText(earFlap, dx, earY);

          // Head + expression
          const headY = dy - 28 * dogScale + bounce;
          const eyeExpr = isExcited ? '°ω°' : 'ᵔᵕᵔ';
          ctx.fillText(`( ${eyeExpr} )`, dx, headY);

          // Nose + tongue
          const noseY = dy - 18 * dogScale + bounce;
          const tongue = Math.sin(beatCycle * 3) > 0 ? 'w' : 'ω';
          ctx.fillText(` ω ${tongue}`, dx, noseY);

          // Body bounce
          const bodyY = dy - 5 * dogScale + bounce;
          ctx.fillText('[  づ  ]', dx, bodyY);

          // Arms/paws
          const pawAngle = Math.sin(beatCycle * 1.1) * 0.7 * (1 + bassBoost * 0.5);
          const pawY = dy + 8 * dogScale + bounce;
          const lPaw = pawAngle > 0.2 ? ' \\ᗑ' : ' /ᗑ';
          const rPaw = pawAngle > 0.2 ? 'ᗑ/' : 'ᗑ\\';
          ctx.fillText(lPaw, dx - 26 * dogScale, pawY);
          ctx.fillText(rPaw, dx + 26 * dogScale, pawY);

          // Legs
          const legY3 = dy + 22 * dogScale + bounce;
          ctx.fillText(' | |  | | ', dx, legY3);

          // Paw feet
          const footY = dy + 34 * dogScale + bounce * 0.5;
          ctx.fillText(isExcited ? '(✿)(✿)' : '(  )(  )', dx, footY);

          // Tail: fast wag based on beat
          const tailChar2 = tailWag > 0.5 ? '≈♪' : tailWag < -0.5 ? '♪≈' : '~';
          const tailY2 = dy + 0 * dogScale + bounce;
          ctx.fillText(tailChar2, dx + 30 * dogScale, tailY2);
        }

        // M. HEARTBEAT PULSE - DYNAMIC ECG GRAPH WITH ASCENDING HEART PARTICLES [NEW]
        else if (current.overlayMode === 'heartbeat') {
          // 1. Draw baseline heartbeat path
          ctx.font = `bold ${dynObjFontSize}px 'Fira Code', 'Courier New', Courier, monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          const points = Math.min(100, objCols);
          const maxW = width * (current.spectrumRadius / 250);
          const startX = centerX - maxW / 2;
          const stepW = maxW / points;

          // ECG generator cycle
          const ecgCycle = (Date.now() * 0.005) % (2 * Math.PI);
          
          for (let i = 0; i < points; i++) {
            const progress = i / points;
            const px = startX + i * stepW;
            if (px < 0 || px > width) continue;

            // Generate ECG QRS peaks dynamically synchronized with audio Bass pulse
            let ecgOffset = 0;
            const xVal = progress * 6 * Math.PI - ecgCycle;
            const sinVal = Math.sin(xVal);
            
            // QRS spike compound
            if (Math.abs(sinVal) > 0.93) {
              const spikeSign = sinVal > 0 ? 1 : -1;
              const bassMultiplier = isPlaying ? (0.2 + bass * 1.5) : 0.2;
              ecgOffset = spikeSign * 65 * bassMultiplier * Math.pow(Math.abs(sinVal), 18) * scaleFactor;
            }

            const py = centerY + (current.spectrumYOffset * scaleFactor) - ecgOffset;

            // Render QRS ECG peaks
            let ecgChar = '─';
            if (Math.abs(ecgOffset) > 40 * scaleFactor) ecgChar = '║';
            else if (Math.abs(ecgOffset) > 15 * scaleFactor) ecgChar = '│';
            else if (Math.abs(ecgOffset) > 2 * scaleFactor) ecgChar = '╱';

            ctx.fillStyle = lerpColor(specPalette.secondary, specPalette.primary, Math.min(1, Math.abs(ecgOffset)/(60 * scaleFactor)));
            ctx.fillText(ecgChar, px, py);

            // Trigger Heart Particles when a massive ECG peak hits
            if (isPlaying && bass > 0.72 && Math.abs(ecgOffset) > 55 * scaleFactor && Math.random() < 0.03) {
              heartbeatParticlesRef.current.push({
                x: px,
                y: py - 10 * scaleFactor,
                char: Math.random() < 0.5 ? '♥' : '♡',
                speedY: -(1.5 + Math.random() * 2) * scaleFactor,
                speedX: (Math.random() - 0.5) * 1.5 * scaleFactor,
                size: Math.round((9 + Math.random() * 8) * scaleFactor),
                alpha: 1.0
              });
            }
          }

          // 2. Animate and render heart particles ascending into the sky
          const particles = heartbeatParticlesRef.current;
          ctx.save();
          for (let p = particles.length - 1; p >= 0; p--) {
            const pt = particles[p];
            pt.y += pt.speedY;
            pt.x += pt.speedX;
            pt.alpha -= 0.015; // slow fade

            if (pt.alpha <= 0.001 || pt.y < 0) {
              particles.splice(p, 1);
              continue;
            }

            ctx.font = `bold ${pt.size}px 'Fira Code', 'Courier New', Courier, monospace`;
            ctx.fillStyle = lerpColor(specPalette.secondary, specPalette.primary, pt.alpha);
            ctx.globalAlpha = pt.alpha;
            ctx.fillText(pt.char, pt.x, pt.y);
          }
          ctx.restore();
        }
        
        ctx.restore();
      }

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      window.removeEventListener('resize', handleResize);
    };
  }, [
    getAudioData, 
    isPlaying, 
    imageLoaded,
    gridSize,
    brightnessGrid
  ]);

  // Determine recording resolution based on aspect ratio
  const getRecordingResolution = () => {
    switch (recordAspectRatio) {
      case '1:1': return { width: 1080, height: 1080 };
      case '9:16': return { width: 1080, height: 1920 };
      case '16:9':
      default: return { width: 1920, height: 1080 };
    }
  };

  // Determine best recording mime type (prefer MP4 H.264 + AAC, fallback to WebM with Opus)
  const getBestMimeType = (): { mimeType: string; extension: string; containerType: string } => {
    // 1. Try standard H.264 + AAC MP4 (Safari, Edge, and some Chrome configs)
    const mp4AacTypes = [
      'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
      'video/mp4;codecs=avc1.4d401f,mp4a.40.2',
      'video/mp4;codecs=avc1,mp4a.40.2',
      'video/mp4;codecs=h264,aac',
    ];
    for (const type of mp4AacTypes) {
      if (MediaRecorder.isTypeSupported(type)) {
        return { mimeType: type, extension: 'mp4', containerType: 'video/mp4' };
      }
    }

    // 2. Try standard WebM (vp9, opus / vp8, opus) which is highly compatible in WebM files
    const webmTypes = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
    ];
    for (const type of webmTypes) {
      if (MediaRecorder.isTypeSupported(type)) {
        return { mimeType: type, extension: 'webm', containerType: 'video/webm' };
      }
    }

    // 3. Fallback to generic MP4 (avc1 only or no audio specified)
    const mp4GenericTypes = [
      'video/mp4;codecs=avc1',
      'video/mp4',
    ];
    for (const type of mp4GenericTypes) {
      if (MediaRecorder.isTypeSupported(type)) {
        return { mimeType: type, extension: 'mp4', containerType: 'video/mp4' };
      }
    }

    return { mimeType: 'video/webm', extension: 'webm', containerType: 'video/webm' };
  };

  // Video Export Recording Functions
  const startRecording = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Ensure AudioContext is initialized
    initAudioContext();

    // 1. Save current canvas size and resize to recording resolution
    const resolution = getRecordingResolution();
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      preRecordSizeRef.current = { width: rect.width, height: rect.height };
    } else {
      preRecordSizeRef.current = { width: canvas.width, height: canvas.height };
    }
    canvas.width = resolution.width;
    canvas.height = resolution.height;
    setCanvasWidth(resolution.width);
    setCanvasHeight(resolution.height);

    recordedChunksRef.current = [];

    // 2. Determine best mime type
    const { mimeType, extension, containerType } = getBestMimeType();
    console.log(`[Recording] Using format: ${mimeType} -> .${extension}`);

    try {
      const videoStream = canvas.captureStream(60);
      const combinedStream = new MediaStream();

      // Add video tracks
      videoStream.getVideoTracks().forEach(track => combinedStream.addTrack(track));

      // Add audio tracks from mediaStreamDest (if available)
      if (mediaStreamDest && mediaStreamDest.stream) {
        mediaStreamDest.stream.getAudioTracks().forEach(track => combinedStream.addTrack(track));
      }

      const recorder = new MediaRecorder(combinedStream, { mimeType });

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          recordedChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: containerType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ascii-visualizer-${Date.now()}.${extension}`;
        a.click();
        URL.revokeObjectURL(url);

        // Restore canvas to pre-record size
        if (preRecordSizeRef.current && canvas) {
          canvas.width = preRecordSizeRef.current.width;
          canvas.height = preRecordSizeRef.current.height;
          setCanvasWidth(preRecordSizeRef.current.width);
          setCanvasHeight(preRecordSizeRef.current.height);
          preRecordSizeRef.current = null;
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start(1000);

      // 3. Seek to beginning and play
      seekAudio(0);
      setTimeout(() => {
        playAudio();
      }, 200);

      // 4. Listen for song end to auto-stop recording
      if (audioRef.current) {
        // Remove any previous listener
        if (endedListenerRef.current) {
          audioRef.current.removeEventListener('ended', endedListenerRef.current);
        }
        const onEnded = () => {
          // Auto stop recording when song finishes
          setIsRecording(false);
        };
        endedListenerRef.current = onEnded;
        audioRef.current.addEventListener('ended', onEnded, { once: true });
      }
    } catch (err) {
      console.error('Failed to start media recording:', err);
      alert('비디오 다운로드를 시작할 수 없습니다. 이 브라우저 환경에서 Canvas 내보내기를 지원하지 않습니다.');
      // Restore canvas size on error
      if (preRecordSizeRef.current && canvas) {
        canvas.width = preRecordSizeRef.current.width;
        canvas.height = preRecordSizeRef.current.height;
        setCanvasWidth(preRecordSizeRef.current.width);
        setCanvasHeight(preRecordSizeRef.current.height);
        preRecordSizeRef.current = null;
      }
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    // Remove ended listener
    if (audioRef.current && endedListenerRef.current) {
      audioRef.current.removeEventListener('ended', endedListenerRef.current);
      endedListenerRef.current = null;
    }
    // Stop audio playback
    stopAudio();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  return (
    <div 
      ref={containerRef} 
      className="visualizer-container" 
      style={{ 
        width: '100%', 
        height: '100%', 
        position: 'relative', 
        overflow: 'hidden',
        backgroundColor: canvasBgColor
      }}
    >
      <canvas 
        ref={canvasRef} 
        width={canvasWidth}
        height={canvasHeight}
        style={{ 
          display: 'block', 
          width: '100%', 
          height: '100%',
          cursor: imageCacheRef.current ? cursor : 'default'
        }} 
      />

    </div>
  );
};
