import { useState, useEffect, useRef } from 'react';
import { useAudioAnalyser } from './hooks/useAudioAnalyser';
import { AmbientSynthGenerator, SAMPLE_IMAGE_BASE64 } from './utils/sampleAssets';
import { type CharSetName, ASCII_CHARSETS } from './utils/asciiGenerator';
import { Header } from './components/Header';
import { FileUploader } from './components/FileUploader';
import { AudioPlayer } from './components/AudioPlayer';
import { ControlPanel } from './components/ControlPanel';
import { VisualizerCanvas } from './components/VisualizerCanvas';

function App() {
  const [isTheaterMode, setIsTheaterMode] = useState<boolean>(false);
  
  // Custom Visualizer Settings
  const [objectAsciiDensity, setObjectAsciiDensity] = useState<number>(3.5);
  const [backdropAsciiDensity, setBackdropAsciiDensity] = useState<number>(3.5);
  const [glitchStrength, setGlitchStrength] = useState<number>(0.15); // mild glitch reactive
  const [selectedCharSet, setSelectedCharSet] = useState<CharSetName>('dots');
  const [selectedBackdropCharSet, setSelectedBackdropCharSet] = useState<CharSetName>('stars');
  const [customText, setCustomText] = useState<string>('DANCE');
  const [customBackdropText, setCustomBackdropText] = useState<string>('★☆♥♡♠♣'); // 21st Edition backdrop custom text
  const [overlayMode, setOverlayMode] = useState<'none' | 'classic-bars' | 'classic-wave' | 'bars' | 'wave' | 'orbit' | 'tunnel' | 'butterfly' | 'radial-bars' | 'spiral' | 'kaleidoscope' | 'stickman' | 'robot' | 'heartbeat' | 'cat' | 'dog'>('bars');

  // 3D Object settings
  const [selectedObject, setSelectedObject] = useState<'torus' | 'cube' | 'sphere'>('torus');
  const [spinSpeed, setSpinSpeed] = useState<number>(1.2);

  // Masterpiece Palettes / Custom Color pickers (Unifies layout theme)
  const [selectedArtist, setSelectedArtist] = useState<'gogh' | 'klimt' | 'mondrian' | 'rothko' | 'hockney' | 'custom'>('gogh');
  const [customPrimaryColor, setCustomPrimaryColor] = useState<string>('#00f0ff');
  const [customSecondaryColor, setCustomSecondaryColor] = useState<string>('#ff007f');

  // 21st Edition Spectrum Custom Colors
  const [isCustomSpectrumColor, setIsCustomSpectrumColor] = useState<boolean>(false);
  const [spectrumPrimaryColor, setSpectrumPrimaryColor] = useState<string>('#00f0ff');
  const [spectrumSecondaryColor, setSpectrumSecondaryColor] = useState<string>('#ff007f');

  // Spectrum transform configurations (High precision ranges)
  const [spectrumRadius, setSpectrumRadius] = useState<number>(120);
  const [spectrumXOffset, setSpectrumXOffset] = useState<number>(0);
  const [spectrumYOffset, setSpectrumYOffset] = useState<number>(0);

  // 3D Object transform configurations (High precision ranges)
  const [objectRadius, setObjectRadius] = useState<number>(75);
  const [objectXOffset, setObjectXOffset] = useState<number>(0);
  const [objectYOffset, setObjectYOffset] = useState<number>(0);

  // Audio Reactive Motion Controls
  const [reactiveScale, setReactiveScale] = useState<boolean>(true);
  const [reactiveSpeed, setReactiveSpeed] = useState<boolean>(true);

  // Backdrop Image Configurations
  const [imageSrc, setImageSrc] = useState<string | null>(SAMPLE_IMAGE_BASE64);
  const [backdropMode, setBackdropMode] = useState<'original' | 'ascii'>('original');
  const [imageFileName, setImageFileName] = useState<string | null>(null);
  const [isUsingSampleImage, setIsUsingSampleImage] = useState<boolean>(true);
  const [imageOpacity, setImageOpacity] = useState<number>(0.05); // default very subtle
  const [imageBrightness, setImageBrightness] = useState<number>(1.0);

  // 11th Edition Custom Coloring & Silhouette Masks
  const [canvasBgColor, setCanvasBgColor] = useState<string>('#060b19'); // Vincent van Gogh default bg
  const [isCustomBg, setIsCustomBg] = useState<boolean>(false); // Custom background color active bypass switch
  const [backdropPrimaryColor, setBackdropPrimaryColor] = useState<string>('#3b82f6');
  const [backdropSecondaryColor, setBackdropSecondaryColor] = useState<string>('#0b162c');
  const [silhouetteMode, setSilhouetteMode] = useState<'none' | 'bright' | 'dark'>('none');
  const [silhouetteThreshold, setSilhouetteThreshold] = useState<number>(0.45);

  // 16th Edition Global Video Rendering States
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordSeconds, setRecordSeconds] = useState<number>(0);
  const [recordAspectRatio, setRecordAspectRatio] = useState<'16:9' | '1:1' | '9:16'>('16:9');

  const [audioFileName, setAudioFileName] = useState<string | null>(null);

  // Generative Synth State
  const [isSynthActive, setIsSynthActive] = useState<boolean>(false);
  const synthGeneratorRef = useRef<AmbientSynthGenerator | null>(null);

  // Initialize audio analyzer hook (with mic functionality removed)
  const {
    isPlaying,
    currentTime,
    duration,
    volume,
    audioError,
    audioContext,
    analyser,
    audioRef,
    mediaStreamDest,
    initAudioContext,
    play,
    pause,
    stop,
    setVolume,
    seek,
    loadAudioFile,
    getAudioData
  } = useAudioAnalyser(512);

  // Setup Document theme attribute (keeps layout colors matching palette)
  useEffect(() => {
    let uiTheme = 'cyberpunk'; // default layout structure
    if (selectedArtist === 'gogh') uiTheme = 'cyberpunk';
    else if (selectedArtist === 'klimt') uiTheme = 'synthwave';
    else if (selectedArtist === 'mondrian') uiTheme = 'monochrome';
    else if (selectedArtist === 'rothko') uiTheme = 'glitch';
    else if (selectedArtist === 'hockney') uiTheme = 'matrix';
    else uiTheme = 'cyberpunk'; // custom

    document.documentElement.setAttribute('data-theme', uiTheme);
  }, [selectedArtist]);

  // Setup default fallback background color based on selected painter theme (if custom bg is disabled)
  useEffect(() => {
    if (!isCustomBg) {
      let defaultBg = '#050508';
      if (selectedArtist === 'gogh') defaultBg = '#060b19';
      else if (selectedArtist === 'klimt') defaultBg = '#120710';
      else if (selectedArtist === 'mondrian') defaultBg = '#050505';
      else if (selectedArtist === 'rothko') defaultBg = '#100508';
      else if (selectedArtist === 'hockney') defaultBg = '#041114';
      else defaultBg = '#050508'; // custom

      setCanvasBgColor(defaultBg);
    }
  }, [selectedArtist, isCustomBg]);

  // Timer loop for video rendering duration
  useEffect(() => {
    let interval: any;
    if (isRecording) {
      setRecordSeconds(0);
      interval = setInterval(() => {
        setRecordSeconds(prev => prev + 1);
      }, 1000);
    } else {
      setRecordSeconds(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording]);

  // Bind Synth Generator once AudioContext & Analyser are initialized
  useEffect(() => {
    if (audioContext && analyser) {
      if (!synthGeneratorRef.current) {
        synthGeneratorRef.current = new AmbientSynthGenerator(analyser, audioContext);
      }
    }
  }, [audioContext, analyser]);

  // Handle Synth activation toggle
  const handleToggleSynth = () => {
    initAudioContext();

    if (isSynthActive) {
      synthGeneratorRef.current?.stop();
      setIsSynthActive(false);
      stop();
    } else {
      stop();
      setIsSynthActive(true);
      
      setTimeout(() => {
        if (synthGeneratorRef.current) {
          synthGeneratorRef.current.start();
        }
      }, 50);
    }
  };

  // Handle file uploads
  const handleImageLoaded = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setImageSrc(e.target.result as string);
        setImageFileName(file.name);
        setIsUsingSampleImage(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAudioLoaded = (file: File) => {
    if (isSynthActive) {
      synthGeneratorRef.current?.stop();
      setIsSynthActive(false);
    }
    loadAudioFile(file);
    setAudioFileName(file.name);
  };

  const handleLoadSampleImage = () => {
    setImageSrc(SAMPLE_IMAGE_BASE64);
    setImageFileName(null);
    setIsUsingSampleImage(true);
  };

  // Determine current active character set
  const charSet = selectedCharSet === 'custom' 
    ? customText 
    : ASCII_CHARSETS[selectedCharSet] || ASCII_CHARSETS.classic;

  const backdropCharSet = selectedBackdropCharSet === 'custom'
    ? customBackdropText
    : ASCII_CHARSETS[selectedBackdropCharSet] || ASCII_CHARSETS.classic;

  return (
    <div className={`app-container ${isTheaterMode ? 'theater-mode' : ''}`}>
      {/* App Header (theme & recording controls synced) */}
      <Header 
        theme={selectedArtist} 
        setTheme={(newArtist) => setSelectedArtist(newArtist as any)}
        isTheaterMode={isTheaterMode} 
        setIsTheaterMode={setIsTheaterMode} 
        isRecording={isRecording}
        setIsRecording={setIsRecording}
        recordSeconds={recordSeconds}
        recordAspectRatio={recordAspectRatio}
        setRecordAspectRatio={setRecordAspectRatio}
      />

      {/* Main Content Workspace */}
      <main className="main-workspace">
        {/* Left Side: Visualizer Canvas & Audio Controls */}
        <section className="canvas-area">
          {/* ASCII Visualizer Display */}
          <div 
            className="visualizer-wrapper"
            style={{
              aspectRatio: recordAspectRatio === '1:1' ? '1 / 1' : recordAspectRatio === '9:16' ? '9 / 16' : '16 / 9',
              width: 'auto',
              height: 'auto',
              maxHeight: '100%',
              maxWidth: '100%',
              margin: '0 auto',
              alignSelf: 'center',
              flex: '1',
              transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <VisualizerCanvas
              getAudioData={getAudioData}
              isPlaying={isPlaying || isSynthActive}
              objectAsciiDensity={objectAsciiDensity}
              backdropAsciiDensity={backdropAsciiDensity}
              charSet={charSet}
              backdropCharSet={backdropCharSet}
              glitchStrength={glitchStrength}
              overlayMode={overlayMode}
              selectedObject={selectedObject}
              spinSpeed={spinSpeed}
              imageSrc={imageSrc}
              backdropMode={backdropMode}
              imageOpacity={imageOpacity}
              imageBrightness={imageBrightness}
              selectedArtist={selectedArtist}
              customPrimaryColor={customPrimaryColor}
              customSecondaryColor={customSecondaryColor}
              
              // 21st Edition Spectrum Custom Colors
              isCustomSpectrumColor={isCustomSpectrumColor}
              spectrumPrimaryColor={spectrumPrimaryColor}
              spectrumSecondaryColor={spectrumSecondaryColor}
              
              spectrumRadius={spectrumRadius}
              spectrumXOffset={spectrumXOffset}
              spectrumYOffset={spectrumYOffset}
              objectRadius={objectRadius}
              objectXOffset={objectXOffset}
              objectYOffset={objectYOffset}
              reactiveScale={reactiveScale}
              reactiveSpeed={reactiveSpeed}
              
              // 11th Edition Custom Coloring & Masks
              canvasBgColor={canvasBgColor}
              backdropPrimaryColor={backdropPrimaryColor}
              backdropSecondaryColor={backdropSecondaryColor}
              silhouetteMode={silhouetteMode}
              silhouetteThreshold={silhouetteThreshold}

              // 16th Edition Global Video Rendering triggers
              isRecording={isRecording}
              setIsRecording={setIsRecording}
              recordAspectRatio={recordAspectRatio}

              // 23rd Edition: Audio+Video download controls
              audioRef={audioRef}
              mediaStreamDest={mediaStreamDest}
              seekAudio={seek}
              playAudio={play}
              stopAudio={stop}
              initAudioContext={initAudioContext}
            />

            {/* Exit Theater Mode Button overlay */}
            {isTheaterMode && (
              <div className="theater-exit-overlay">
                <button className="exit-btn" onClick={() => setIsTheaterMode(false)}>
                  전체화면 모드 종료
                </button>
              </div>
            )}
          </div>

          {/* Audio Player Controls */}
          <AudioPlayer
            isPlaying={isPlaying}
            currentTime={currentTime}
            duration={duration}
            volume={volume}
            isSynthActive={isSynthActive}
            onPlay={play}
            onPause={pause}
            onStop={stop}
            onVolumeChange={setVolume}
            onSeek={seek}
            onToggleSynth={handleToggleSynth}
          />
        </section>

        {/* Right Side: Setup Controls & Customizations */}
        {!isTheaterMode && (
          <ControlPanel
            objectAsciiDensity={objectAsciiDensity}
            setObjectAsciiDensity={setObjectAsciiDensity}
            backdropAsciiDensity={backdropAsciiDensity}
            setBackdropAsciiDensity={setBackdropAsciiDensity}
            glitchStrength={glitchStrength}
            setGlitchStrength={setGlitchStrength}
            selectedCharSet={selectedCharSet}
            setSelectedCharSet={setSelectedCharSet}
            selectedBackdropCharSet={selectedBackdropCharSet}
            setSelectedBackdropCharSet={setSelectedBackdropCharSet}
            customText={customText}
            setCustomText={setCustomText}
            customBackdropText={customBackdropText} // 21st Edition Backdrop Text states
            setCustomBackdropText={setCustomBackdropText}
            overlayMode={overlayMode}
            setOverlayMode={setOverlayMode}
            
            // 3D Bindings
            selectedObject={selectedObject}
            setSelectedObject={setSelectedObject}
            spinSpeed={spinSpeed}
            setSpinSpeed={setSpinSpeed}

            // Masterpieces / Colors
            selectedArtist={selectedArtist}
            setSelectedArtist={setSelectedArtist}
            customPrimaryColor={customPrimaryColor}
            setCustomPrimaryColor={setCustomPrimaryColor}
            customSecondaryColor={customSecondaryColor}
            setCustomSecondaryColor={setCustomSecondaryColor}

            // 21st Edition Spectrum Colors
            isCustomSpectrumColor={isCustomSpectrumColor}
            setIsCustomSpectrumColor={setIsCustomSpectrumColor}
            spectrumPrimaryColor={spectrumPrimaryColor}
            setSpectrumPrimaryColor={setSpectrumPrimaryColor}
            spectrumSecondaryColor={spectrumSecondaryColor}
            setSpectrumSecondaryColor={setSpectrumSecondaryColor}

            // Spectrum Transforms
            spectrumRadius={spectrumRadius}
            setSpectrumRadius={setSpectrumRadius}
            spectrumXOffset={spectrumXOffset}
            setSpectrumXOffset={setSpectrumXOffset}
            spectrumYOffset={spectrumYOffset}
            setSpectrumYOffset={setSpectrumYOffset}

            // Image Filters
            imageOpacity={imageOpacity}
            setImageOpacity={setImageOpacity}
            imageBrightness={imageBrightness}
            setImageBrightness={setImageBrightness}
            backdropMode={backdropMode}
            setBackdropMode={setBackdropMode}

            // Object Transforms
            objectRadius={objectRadius}
            setObjectRadius={setObjectRadius}
            objectXOffset={objectXOffset}
            setObjectXOffset={setObjectXOffset}
            objectYOffset={objectYOffset}
            setObjectYOffset={setObjectYOffset}

            // Reactive Anims
            reactiveScale={reactiveScale}
            setReactiveScale={setReactiveScale}
            reactiveSpeed={reactiveSpeed}
            setReactiveSpeed={setReactiveSpeed}

            // 11th Edition Custom Coloring & Masks
            canvasBgColor={canvasBgColor}
            setCanvasBgColor={setCanvasBgColor}
            backdropPrimaryColor={backdropPrimaryColor}
            setBackdropPrimaryColor={setBackdropPrimaryColor}
            backdropSecondaryColor={backdropSecondaryColor}
            setBackdropSecondaryColor={setBackdropSecondaryColor}
            silhouetteMode={silhouetteMode}
            setSilhouetteMode={setSilhouetteMode}
            silhouetteThreshold={silhouetteThreshold}
            setSilhouetteThreshold={setSilhouetteThreshold}

            // 14th Edition Custom bg bypass control
            isCustomBg={isCustomBg}
            setIsCustomBg={setIsCustomBg}
          />
        )}
      </main>

      {/* Error banner message */}
      {audioError && !isTheaterMode && (
        <div className="error-banner">
          <span>⚠️ {audioError}</span>
          <button onClick={() => window.location.reload()}>다시 불러오기</button>
        </div>
      )}

      {/* File Drop and Upload dashboard - Only visible when dashboard is shown */}
      {!isTheaterMode && (
        <footer className="upload-footer">
          <FileUploader
            onImageLoaded={handleImageLoaded}
            onAudioLoaded={handleAudioLoaded}
            audioFileName={audioFileName}
            imageFileName={imageFileName}
            loadSampleImage={handleLoadSampleImage}
            isUsingSampleImage={isUsingSampleImage}
          />
        </footer>
      )}
    </div>
  );
}

export default App;
