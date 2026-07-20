import React, { useState } from 'react';
import { type CharSetName } from '../utils/asciiGenerator';

interface ControlPanelProps {
  objectAsciiDensity: number;
  setObjectAsciiDensity: (val: number) => void;
  backdropAsciiDensity: number;
  setBackdropAsciiDensity: (val: number) => void;
  glitchStrength: number;
  setGlitchStrength: (val: number) => void;
  selectedCharSet: CharSetName;
  setSelectedCharSet: (val: CharSetName) => void;
  selectedBackdropCharSet: CharSetName;
  setSelectedBackdropCharSet: (val: CharSetName) => void;
  customText: string;
  setCustomText: (val: string) => void;
  customBackdropText: string;
  setCustomBackdropText: (val: string) => void;
  overlayMode: 'none' | 'classic-bars' | 'classic-wave' | 'bars' | 'wave' | 'orbit' | 'tunnel' | 'butterfly' | 'radial-bars' | 'spiral' | 'kaleidoscope' | 'stickman' | 'robot' | 'heartbeat' | 'cat' | 'dog';
  setOverlayMode: (val: 'none' | 'classic-bars' | 'classic-wave' | 'bars' | 'wave' | 'orbit' | 'tunnel' | 'butterfly' | 'radial-bars' | 'spiral' | 'kaleidoscope' | 'stickman' | 'robot' | 'heartbeat' | 'cat' | 'dog') => void;

  // 3D parameters
  selectedObject: 'torus' | 'cube' | 'sphere';
  setSelectedObject: (val: 'torus' | 'cube' | 'sphere') => void;
  spinSpeed: number;
  setSpinSpeed: (val: number) => void;

  // Masterpiece / Custom Color Palettes
  selectedArtist: 'gogh' | 'klimt' | 'mondrian' | 'rothko' | 'hockney' | 'custom';
  setSelectedArtist: (val: 'gogh' | 'klimt' | 'mondrian' | 'rothko' | 'hockney' | 'custom') => void;
  customPrimaryColor: string;
  setCustomPrimaryColor: (val: string) => void;
  customSecondaryColor: string;
  setCustomSecondaryColor: (val: string) => void;

  // 21st Edition Spectrum Custom Colors
  isCustomSpectrumColor: boolean;
  setIsCustomSpectrumColor: (val: boolean) => void;
  spectrumPrimaryColor: string;
  setSpectrumPrimaryColor: (val: string) => void;
  spectrumSecondaryColor: string;
  setSpectrumSecondaryColor: (val: string) => void;

  // Spectrum Layout Controls
  spectrumRadius: number;
  setSpectrumRadius: (val: number) => void;
  spectrumXOffset: number;
  setSpectrumXOffset: (val: number) => void;
  spectrumYOffset: number;
  setSpectrumYOffset: (val: number) => void;

  // Image Filters & Background modes
  imageOpacity: number;
  setImageOpacity: (val: number) => void;
  imageBrightness: number;
  setImageBrightness: (val: number) => void;
  backdropMode: 'original' | 'ascii';
  setBackdropMode: (val: 'original' | 'ascii') => void;

  // 3D Object Transform Controls
  objectRadius: number;
  setObjectRadius: (val: number) => void;
  objectXOffset: number;
  setObjectXOffset: (val: number) => void;
  objectYOffset: number;
  setObjectYOffset: (val: number) => void;

  // Reactive Anims
  reactiveScale: boolean;
  setReactiveScale: (val: boolean) => void;
  reactiveSpeed: boolean;
  setReactiveSpeed: (val: boolean) => void;

  // 11th Edition Custom Coloring & Masking Props
  canvasBgColor: string;
  setCanvasBgColor: (val: string) => void;
  backdropPrimaryColor: string;
  setBackdropPrimaryColor: (val: string) => void;
  backdropSecondaryColor: string;
  setBackdropSecondaryColor: (val: string) => void;
  silhouetteMode: 'none' | 'bright' | 'dark';
  setSilhouetteMode: (val: 'none' | 'bright' | 'dark') => void;
  silhouetteThreshold: number;
  setSilhouetteThreshold: (val: number) => void;
  isCustomBg: boolean;
  setIsCustomBg: (val: boolean) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  objectAsciiDensity,
  setObjectAsciiDensity,
  backdropAsciiDensity,
  setBackdropAsciiDensity,
  glitchStrength,
  setGlitchStrength,
  selectedCharSet,
  setSelectedCharSet,
  selectedBackdropCharSet,
  setSelectedBackdropCharSet,
  customText,
  setCustomText,
  customBackdropText,
  setCustomBackdropText,
  overlayMode,
  setOverlayMode,
  selectedObject,
  setSelectedObject,
  spinSpeed,
  setSpinSpeed,
  selectedArtist,
  setSelectedArtist,
  customPrimaryColor,
  setCustomPrimaryColor,
  customSecondaryColor,
  setCustomSecondaryColor,
  isCustomSpectrumColor,
  setIsCustomSpectrumColor,
  spectrumPrimaryColor,
  setSpectrumPrimaryColor,
  spectrumSecondaryColor,
  setSpectrumSecondaryColor,
  spectrumRadius,
  setSpectrumRadius,
  spectrumXOffset,
  setSpectrumXOffset,
  spectrumYOffset,
  setSpectrumYOffset,
  imageOpacity,
  setImageOpacity,
  imageBrightness,
  setImageBrightness,
  backdropMode,
  setBackdropMode,
  objectRadius,
  setObjectRadius,
  objectXOffset,
  setObjectXOffset,
  objectYOffset,
  setObjectYOffset,
  reactiveScale,
  setReactiveScale,
  reactiveSpeed,
  setReactiveSpeed,
  canvasBgColor,
  setCanvasBgColor,
  backdropPrimaryColor,
  setBackdropPrimaryColor,
  backdropSecondaryColor,
  setBackdropSecondaryColor,
  silhouetteMode,
  setSilhouetteMode,
  silhouetteThreshold,
  setSilhouetteThreshold,
  isCustomBg,
  setIsCustomBg
}) => {
  const [customInputVal, setCustomInputVal] = useState(customText);
  const [customBackdropInputVal, setCustomBackdropInputVal] = useState(customBackdropText);

  const handleCustomTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customInputVal.trim().length > 0) {
      setCustomText(customInputVal);
      setSelectedCharSet('custom');
    }
  };

  const handleCustomBackdropTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customBackdropInputVal.trim().length > 0) {
      setCustomBackdropText(customBackdropInputVal);
      setSelectedBackdropCharSet('custom');
    }
  };

  const artists = [
    { id: 'gogh', name: '🎨 반 고흐 (보색)' },
    { id: 'klimt', name: '✨ 클림트 (황금)' },
    { id: 'mondrian', name: '🟥 몬드리안 (원색)' },
    { id: 'rothko', name: '⬛ 로스코 (색면)' },
    { id: 'hockney', name: '🌴 호크니 (수영장)' },
    { id: 'custom', name: '🛠️ 사용자 지정' }
  ];

  return (
    <aside className="control-panel glass-panel">
      {/* 타이틀 헤더 */}
      <div className="panel-section">
        <h2>🎛️ 비주얼 제어 센터</h2>
      </div>

      {/* [1단계] 배경 이미지 설정 및 아스키 필터 토글 */}
      <div className="panel-section">
        <h3>배경 이미지 스타일 & 조정</h3>

        <div className="charset-selector-grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: '12px' }}>
          <button
            className={`charset-btn ${backdropMode === 'original' ? 'active' : ''}`}
            onClick={() => setBackdropMode('original')}
            style={{ fontSize: '0.68rem', padding: '8px 4px' }}
          >
            🖼️ 원본 이미지
          </button>
          <button
            className={`charset-btn ${backdropMode === 'ascii' ? 'active' : ''}`}
            onClick={() => setBackdropMode('ascii')}
            style={{ fontSize: '0.68rem', padding: '8px 4px' }}
          >
            🔠 아스키 변환
          </button>
        </div>

        {/* 배경 아스키 아트 기호 선택 세션 */}
        {backdropMode === 'ascii' && (
          <div style={{ marginBottom: '12px' }}>
            <label className="control-label" style={{ fontSize: '0.65rem', marginBottom: '6px', display: 'block' }}>배경 아스키 기호 세트</label>
            <div className="charset-selector-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px' }}>
              {(['classic', 'dots', 'blocks', 'binary', 'stars', 'retro', 'custom'] as CharSetName[]).map((set) => (
                <button
                  key={set}
                  className={`charset-btn ${selectedBackdropCharSet === set ? 'active' : ''}`}
                  onClick={() => setSelectedBackdropCharSet(set)}
                  style={{ fontSize: '0.55rem', padding: '6px 2px' }}
                >
                  {set === 'classic' ? '클래식' 
                    : set === 'dots' ? '도트형' 
                    : set === 'blocks' ? '블록형' 
                    : set === 'binary' ? '바이너리' 
                    : set === 'stars' ? '은하수 🌟' 
                    : set === 'retro' ? '레트로 █'
                    : '직접지정'}
                </button>
              ))}
            </div>

            {/* 직접 입력 폼 */}
            {selectedBackdropCharSet === 'custom' && (
              <form onSubmit={handleCustomBackdropTextSubmit} className="custom-charset-form" style={{ marginTop: '8px' }}>
                <input
                  type="text"
                  placeholder="기호/텍스트 직접 입력 (예: ★☆♥♡)"
                  value={customBackdropInputVal}
                  onChange={(e) => setCustomBackdropInputVal(e.target.value)}
                  className="custom-charset-input"
                  style={{ fontSize: '0.65rem', padding: '6px 8px' }}
                />
                <button type="submit" className="custom-charset-submit" style={{ fontSize: '0.65rem', padding: '6px 10px' }}>
                  적용
                </button>
              </form>
            )}
          </div>
        )}

        {/* 배경 아스키 전용 지정 색상 피커 (Backdrop Color Pickers) */}
        {backdropMode === 'ascii' && (
          <div className="custom-color-pickers" style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label className="control-label" style={{ fontSize: '0.58rem' }}>배경 아스키 주조색</label>
              <input
                type="color"
                value={backdropPrimaryColor}
                onChange={(e) => setBackdropPrimaryColor(e.target.value)}
                style={{ width: '100%', height: '28px', border: '1px solid var(--border-color)', borderRadius: '4px', cursor: 'pointer', background: 'transparent' }}
              />
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label className="control-label" style={{ fontSize: '0.58rem' }}>배경 아스키 대비색</label>
              <input
                type="color"
                value={backdropSecondaryColor}
                onChange={(e) => setBackdropSecondaryColor(e.target.value)}
                style={{ width: '100%', height: '28px', border: '1px solid var(--border-color)', borderRadius: '4px', cursor: 'pointer', background: 'transparent' }}
              />
            </div>
          </div>
        )}

        {/* 아스키 실루엣 크로마키 추출 필터 (Chromakey Masks) */}
        {backdropMode === 'ascii' && (
          <div style={{ border: '1px dashed var(--border-color)', borderRadius: '8px', padding: '10px', marginBottom: '12px', background: 'rgba(255,255,255,0.01)' }}>
            <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '0.68rem', color: 'var(--secondary-color)', marginBottom: '8px' }}>아스키 실루엣 추출 (크로마키)</h4>
            <div className="charset-selector-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px', marginBottom: '10px' }}>
              {(['none', 'bright', 'dark'] as const).map((mode) => (
                <button
                  key={mode}
                  className={`charset-btn ${silhouetteMode === mode ? 'active' : ''}`}
                  onClick={() => setSilhouetteMode(mode)}
                  style={{ fontSize: '0.55rem', padding: '6px 2px' }}
                >
                  {mode === 'none' ? '전체 그리기' : mode === 'bright' ? '밝은형체만' : '어두운그늘만'}
                </button>
              ))}
            </div>

            {silhouetteMode !== 'none' && (
              <div className="slider-container">
                <label className="control-label" style={{ width: '60px', fontSize: '0.6rem' }}>추출 임계값</label>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.01"
                  value={silhouetteThreshold}
                  onChange={(e) => setSilhouetteThreshold(parseFloat(e.target.value))}
                  className="neon-slider"
                />
                <span className="slider-value" style={{ width: '30px', fontSize: '0.65rem' }}>{Math.round(silhouetteThreshold * 100)}%</span>
              </div>
            )}
          </div>
        )}
        
        {/* 배경 이미지 아스키 글자 크기 (밀도) */}
        {backdropMode === 'ascii' && (
          <div className="slider-container" style={{ marginBottom: '8px' }}>
            <label className="control-label" style={{ width: '75px', fontSize: '0.65rem' }}>배경 아스키 크기</label>
            <input
              type="range"
              min="1"
              max="5"
              step="0.5"
              value={backdropAsciiDensity}
              onChange={(e) => setBackdropAsciiDensity(parseFloat(e.target.value))}
              className="neon-slider"
            />
            <span className="slider-value" style={{ width: '40px' }}>
              {backdropAsciiDensity === 1 ? '8px' : backdropAsciiDensity === 5 ? '24px' : `${8 + (backdropAsciiDensity - 1) * 4}px`}
            </span>
          </div>
        )}

        <div className="slider-container" style={{ marginBottom: '8px' }}>
          <label className="control-label" style={{ width: '75px', fontSize: '0.65rem' }}>불투명도</label>
          <input
            type="range"
            min="0.0"
            max="1.0"
            step="0.01"
            value={imageOpacity}
            onChange={(e) => setImageOpacity(parseFloat(e.target.value))}
            className="neon-slider"
          />
          <span className="slider-value" style={{ width: '40px' }}>{Math.round(imageOpacity * 100)}%</span>
        </div>

        <div className="slider-container">
          <label className="control-label" style={{ width: '75px', fontSize: '0.65rem' }}>밝기 비율</label>
          <input
            type="range"
            min="0.1"
            max="2.0"
            step="0.05"
            value={imageBrightness}
            onChange={(e) => setImageBrightness(parseFloat(e.target.value))}
            className="neon-slider"
          />
          <span className="slider-value" style={{ width: '40px' }}>{imageBrightness}x</span>
        </div>
      </div>

      {/* [2단계] 3D 글로벌 캔버스 배경색 지정 */}
      <div className="panel-section">
        <h3>글로벌 캔버스 배경색</h3>
        
        <div className="charset-selector-grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: '8px' }}>
          <button
            type="button"
            className={`charset-btn ${!isCustomBg ? 'active' : ''}`}
            onClick={() => setIsCustomBg(false)}
            style={{ fontSize: '0.65rem', padding: '6px 4px' }}
          >
            🎨 테마 기본색 사용
          </button>
          <button
            type="button"
            className={`charset-btn ${isCustomBg ? 'active' : ''}`}
            onClick={() => setIsCustomBg(true)}
            style={{ fontSize: '0.65rem', padding: '6px 4px' }}
          >
            🛠️ 사용자 지정색
          </button>
        </div>

        {isCustomBg ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <input
              type="color"
              value={canvasBgColor}
              onChange={(e) => {
                setCanvasBgColor(e.target.value);
                setIsCustomBg(true);
              }}
              style={{ width: '50px', height: '35px', border: '1px solid var(--border-color)', borderRadius: '6px', cursor: 'pointer', background: 'transparent' }}
            />
            <span className="slider-value" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', textTransform: 'uppercase' }}>
              {canvasBgColor}
            </span>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '20px', height: '20px', borderRadius: '4px', border: '1px solid var(--border-color)', backgroundColor: canvasBgColor }}></div>
            <span className="section-hint" style={{ margin: 0, fontSize: '0.7rem' }}>
              현재 테마 고유의 배경색({canvasBgColor})이 자동 적용 중입니다.
            </span>
          </div>
        )}
      </div>

      {/* [3단계] 3D 입체 기하 사물 선택 */}
      <div className="panel-section">
        <h3>3D 입체 기하 사물</h3>
        <div className="charset-selector-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          {(['torus', 'cube', 'sphere'] as const).map((obj) => (
            <button
              key={obj}
              className={`charset-btn ${selectedObject === obj ? 'active' : ''}`}
              onClick={() => setSelectedObject(obj)}
              style={{ fontSize: '0.68rem', padding: '8px 4px' }}
            >
              {obj === 'torus' ? '🍩 도넛형' : obj === 'cube' ? '📦 큐브형' : '🔮 구체형'}
            </button>
          ))}
        </div>
      </div>

      {/* [3단계] 3D 표면 타이포그래피 (글자아트) */}
      <div className="panel-section">
        <h3>3D 표면 타이포그래피 (글자아트)</h3>
        <div className="charset-selector-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          {(['classic', 'dots', 'blocks', 'binary', 'custom'] as CharSetName[]).map((set) => (
            <button
              key={set}
              className={`charset-btn ${selectedCharSet === set ? 'active' : ''}`}
              onClick={() => setSelectedCharSet(set)}
              style={{ fontSize: '0.62rem', padding: '8px 4px' }}
            >
              {set === 'classic' ? '클래식' : set === 'dots' ? '도트형' : set === 'blocks' ? '블록형' : set === 'binary' ? '바이너리' : '직접 지정'}
            </button>
          ))}
        </div>

        <form onSubmit={handleCustomTextSubmit} className="custom-charset-form" style={{ marginTop: '10px' }}>
          <input
            type="text"
            placeholder="회전할 글자나 단어 입력 (예: LOVE)"
            value={customInputVal}
            onChange={(e) => setCustomInputVal(e.target.value)}
            className="custom-charset-input"
          />
          <button type="submit" className="custom-charset-submit">
            적용
          </button>
        </form>
        <p className="section-hint">원하는 단어를 입력해 3D 사물에 휘감아 보세요.</p>
      </div>

      {/* [3단계] 미술 거장 명화 배색 */}
      <div className="panel-section">
        <h3>미술 거장 명화 배색 프리셋 (3D 물체 전용)</h3>
        <div className="charset-selector-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
          {artists.map((art) => (
            <button
              key={art.id}
              className={`charset-btn ${selectedArtist === art.id ? 'active' : ''}`}
              onClick={() => setSelectedArtist(art.id as any)}
              style={{ fontSize: '0.68rem', padding: '8px 4px' }}
            >
              {art.name}
            </button>
          ))}
        </div>

        {/* 커스텀 색상 선택기 */}
        {selectedArtist === 'custom' && (
          <div className="custom-color-pickers" style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label className="control-label" style={{ fontSize: '0.6rem' }}>주 색상 (앞면)</label>
              <input
                type="color"
                value={customPrimaryColor}
                onChange={(e) => setCustomPrimaryColor(e.target.value)}
                style={{ width: '100%', height: '30px', border: '1px solid var(--border-color)', borderRadius: '4px', cursor: 'pointer', background: 'transparent' }}
              />
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <label className="control-label" style={{ fontSize: '0.6rem' }}>대비 색상 (뒷면)</label>
              <input
                type="color"
                value={customSecondaryColor}
                onChange={(e) => setCustomSecondaryColor(e.target.value)}
                style={{ width: '100%', height: '30px', border: '1px solid var(--border-color)', borderRadius: '4px', cursor: 'pointer', background: 'transparent' }}
              />
            </div>
          </div>
        )}
      </div>

      {/* [4단계] 3D 글자아트 크기 및 위치 조정 - 위치 오프셋 최대 1000px로 대폭 확장 */}
      <div className="panel-section">
        <h3>3D 글자아트 크기 & 위치 (1px 정밀조정)</h3>
        
        <div className="slider-container" style={{ marginBottom: '8px' }}>
          <label className="control-label" style={{ width: '75px', fontSize: '0.65rem' }}>반경 크기</label>
          <input
            type="range"
            min="5"
            max="250"
            step="1"
            value={objectRadius}
            onChange={(e) => setObjectRadius(parseInt(e.target.value))}
            className="neon-slider"
          />
          <span className="slider-value" style={{ width: '40px' }}>{objectRadius}px</span>
        </div>

        {/* 3D 글자 전용 아스키 글자 입자 크기 (밀도) */}
        <div className="slider-container" style={{ marginBottom: '8px' }}>
          <label className="control-label" style={{ width: '75px', fontSize: '0.65rem' }}>3D 글자 크기</label>
          <input
            type="range"
            min="1"
            max="5"
            step="0.5"
            value={objectAsciiDensity}
            onChange={(e) => setObjectAsciiDensity(parseFloat(e.target.value))}
            className="neon-slider"
          />
          <span className="slider-value" style={{ width: '40px' }}>
            {objectAsciiDensity === 1 ? '8px' : objectAsciiDensity === 5 ? '24px' : `${8 + (objectAsciiDensity - 1) * 4}px`}
          </span>
        </div>

        <div className="slider-container" style={{ marginBottom: '8px' }}>
          <label className="control-label" style={{ width: '75px', fontSize: '0.65rem' }}>가로 위치</label>
          <input
            type="range"
            min="-1000"
            max="1000"
            step="1"
            value={objectXOffset}
            onChange={(e) => setObjectXOffset(parseInt(e.target.value))}
            className="neon-slider"
          />
          <span className="slider-value" style={{ width: '40px' }}>{objectXOffset > 0 ? `+${objectXOffset}` : objectXOffset}px</span>
        </div>

        <div className="slider-container">
          <label className="control-label" style={{ width: '75px', fontSize: '0.65rem' }}>세로 위치</label>
          <input
            type="range"
            min="-1000"
            max="1000"
            step="1"
            value={objectYOffset}
            onChange={(e) => setObjectYOffset(parseInt(e.target.value))}
            className="neon-slider"
          />
          <span className="slider-value" style={{ width: '40px' }}>{objectYOffset > 0 ? `+${objectYOffset}` : objectYOffset}px</span>
        </div>
      </div>

      {/* [4단계] 글자아트 음악 비트 반응 설정 */}
      <div className="panel-section">
        <h3>글자아트 음악 비트 반응 설정</h3>
        <div className="charset-selector-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <button
            className={`charset-btn ${reactiveScale ? 'active' : ''}`}
            onClick={() => setReactiveScale(!reactiveScale)}
            style={{ fontSize: '0.68rem', padding: '8px 4px' }}
          >
            {reactiveScale ? '🟢 크기 진동 ON' : '🔴 크기 진동 OFF'}
          </button>
          <button
            className={`charset-btn ${reactiveSpeed ? 'active' : ''}`}
            onClick={() => setReactiveSpeed(!reactiveSpeed)}
            style={{ fontSize: '0.68rem', padding: '8px 4px' }}
          >
            {reactiveSpeed ? '🟢 속도 가속 ON' : '🔴 속도 가속 OFF'}
          </button>
        </div>
        <p className="section-hint">음악 비트(베이스)에 맞춰 크기가 쿵쿵 뛰고 회전이 빨라집니다.</p>
      </div>

      {/* [4단계] 3D 자전 속도 */}
      <div className="panel-section">
        <h3>3D 회전 기본 자전 속도</h3>
        <div className="slider-container">
          <input
            type="range"
            min="0.1"
            max="3.0"
            step="0.1"
            value={spinSpeed}
            onChange={(e) => setSpinSpeed(parseFloat(e.target.value))}
            className="neon-slider"
          />
          <span className="slider-value">{spinSpeed}x</span>
        </div>
      </div>

      {/* [5단계] 스펙트럼 유형 선택 */}
      <div className="panel-section">
        <h3>스펙트럼 시각화 스타일</h3>
        <div className="overlay-options-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
          {(['none', 'classic-bars', 'classic-wave', 'bars', 'wave', 'orbit', 'tunnel', 'butterfly', 'radial-bars', 'spiral', 'kaleidoscope', 'stickman', 'robot', 'heartbeat', 'cat', 'dog'] as const).map((mode) => (
            <button
              key={mode}
              className={`overlay-btn ${overlayMode === mode ? 'active' : ''}`}
              onClick={() => setOverlayMode(mode)}
              style={{ fontSize: '0.65rem', padding: '8px 4px' }}
            >
              {mode === 'none' ? '시각화 끔' 
                : mode === 'classic-bars' ? '클래식 막대기' 
                : mode === 'classic-wave' ? '클래식 파형선'
                : mode === 'bars' ? '원형 아스키 링' 
                : mode === 'wave' ? '원형 파동선' 
                : mode === 'orbit' ? '공전 파티클' 
                : mode === 'tunnel' ? '3D 터널 효과' 
                : mode === 'butterfly' ? 'EDM 나비 날개'
                : mode === 'radial-bars' ? '원형 방사막대 🌻'
                : mode === 'spiral' ? '최면 나선 소용돌이 🌀'
                : mode === 'kaleidoscope' ? '만다라 만화경 🔮'
                : mode === 'stickman' ? '댄싱 졸라맨 🏃'
                : mode === 'robot' ? '비트 로봇 🤖'
                : mode === 'heartbeat' ? '심장박동 펄스 💓'
                : mode === 'cat' ? '댄싱 고양이 🐱'
                : '댄싱 강아지 🐶'}
            </button>
          ))}
        </div>

        {/* 스펙트럼 전용 색상 지정 컨트롤 */}
        <div style={{ marginTop: '12px', borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
          <label className="control-label" style={{ fontSize: '0.65rem', marginBottom: '6px', display: 'block' }}>스펙트럼 개별 색상 설정</label>
          <div className="charset-selector-grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: '8px' }}>
            <button
              type="button"
              className={`charset-btn ${!isCustomSpectrumColor ? 'active' : ''}`}
              onClick={() => setIsCustomSpectrumColor(false)}
              style={{ fontSize: '0.65rem', padding: '6px 4px' }}
            >
              🎨 3D 테마 배색 사용
            </button>
            <button
              type="button"
              className={`charset-btn ${isCustomSpectrumColor ? 'active' : ''}`}
              onClick={() => setIsCustomSpectrumColor(true)}
              style={{ fontSize: '0.65rem', padding: '6px 4px' }}
            >
              🛠️ 개별 색상 지정
            </button>
          </div>

          {isCustomSpectrumColor && (
            <div className="custom-color-pickers" style={{ display: 'flex', gap: '10px' }}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label className="control-label" style={{ fontSize: '0.58rem' }}>스펙트럼 주 색상</label>
                <input
                  type="color"
                  value={spectrumPrimaryColor}
                  onChange={(e) => setSpectrumPrimaryColor(e.target.value)}
                  style={{ width: '100%', height: '28px', border: '1px solid var(--border-color)', borderRadius: '4px', cursor: 'pointer', background: 'transparent' }}
                />
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label className="control-label" style={{ fontSize: '0.58rem' }}>스펙트럼 대비 색상</label>
                <input
                  type="color"
                  value={spectrumSecondaryColor}
                  onChange={(e) => setSecondarySpectrumColor(e.target.value)}
                  style={{ width: '100%', height: '28px', border: '1px solid var(--border-color)', borderRadius: '4px', cursor: 'pointer', background: 'transparent' }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* [5단계] 스펙트럼 위치 및 크기 조절 - 위치 오프셋 최대 1000px로 대폭 확장 */}
      {overlayMode !== 'none' && (
        <div className="panel-section">
          <h3>비주얼라이저 크기 및 위치 (1px 정밀조정)</h3>
          
          <div className="slider-container" style={{ marginBottom: '8px' }}>
            <label className="control-label" style={{ width: '70px', fontSize: '0.65rem' }}>전체 크기</label>
            <input
              type="range"
              min="5"
              max="400"
              step="1"
              value={spectrumRadius}
              onChange={(e) => setSpectrumRadius(parseInt(e.target.value))}
              className="neon-slider"
            />
            <span className="slider-value" style={{ width: '40px' }}>{spectrumRadius}px</span>
          </div>

          <div className="slider-container" style={{ marginBottom: '8px' }}>
            <label className="control-label" style={{ width: '70px', fontSize: '0.65rem' }}>가로 위치</label>
            <input
              type="range"
              min="-1000"
              max="1000"
              step="1"
              value={spectrumXOffset}
              onChange={(e) => setSpectrumXOffset(parseInt(e.target.value))}
              className="neon-slider"
            />
            <span className="slider-value" style={{ width: '40px' }}>{spectrumXOffset > 0 ? `+${spectrumXOffset}` : spectrumXOffset}px</span>
          </div>

          <div className="slider-container">
            <label className="control-label" style={{ width: '70px', fontSize: '0.65rem' }}>세로 위치</label>
            <input
              type="range"
              min="-1000"
              max="1000"
              step="1"
              value={spectrumYOffset}
              onChange={(e) => setSpectrumYOffset(parseInt(e.target.value))}
              className="neon-slider"
            />
            <span className="slider-value" style={{ width: '40px' }}>{spectrumYOffset > 0 ? `+${spectrumYOffset}` : spectrumYOffset}px</span>
          </div>
        </div>
      )}

      {/* [6단계] 글로벌 노이즈 특수 효과 */}
      <div className="panel-section">
        <h3>비트 반응형 글리치 왜곡</h3>
        <div className="slider-container">
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={glitchStrength}
            onChange={(e) => setGlitchStrength(parseFloat(e.target.value))}
            className="neon-slider"
          />
          <span className="slider-value">{Math.round(glitchStrength * 100)}%</span>
        </div>
      </div>
    </aside>
  );

  function setSecondarySpectrumColor(val: string) {
    setSpectrumSecondaryColor(val);
  }
};
