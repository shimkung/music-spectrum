import React from 'react';

interface HeaderProps {
  theme: string;
  setTheme: (theme: string) => void;
  isTheaterMode: boolean;
  setIsTheaterMode: (val: boolean) => void;
  isRecording: boolean;
  setIsRecording: (val: boolean) => void;
  recordSeconds: number;
  recordAspectRatio: '16:9' | '1:1' | '9:16';
  setRecordAspectRatio: (val: '16:9' | '1:1' | '9:16') => void;
}

const ASPECT_RATIOS: { id: '16:9' | '1:1' | '9:16'; label: string; icon: string; desc: string }[] = [
  { id: '16:9', label: '16:9', icon: '▬', desc: '가로 (1920×1080)' },
  { id: '1:1',  label: '1:1',  icon: '◼', desc: '정사각 (1080×1080)' },
  { id: '9:16', label: '9:16', icon: '▮', desc: '세로 (1080×1920)' },
];

export const Header: React.FC<HeaderProps> = ({
  theme,
  setTheme,
  isTheaterMode,
  setIsTheaterMode,
  isRecording,
  setIsRecording,
  recordSeconds,
  recordAspectRatio,
  setRecordAspectRatio
}) => {
  const themes = [
    { id: 'gogh', name: '고흐' },
    { id: 'klimt', name: '클림트' },
    { id: 'mondrian', name: '몬드리안' },
    { id: 'rothko', name: '로스코' },
    { id: 'hockney', name: '호크니' }
  ];

  return (
    <header className="app-header glass-panel">
      <div className="header-brand">
        <div className="brand-logo"></div>
        <div className="brand-info">
          <h1>아스키 아티스트</h1>
          <span className="brand-subtitle">사운드 스펙트럼 실험실</span>
        </div>
      </div>

      <div className="header-controls">
        <div className="theme-selector">
          <span className="control-label">미술 작가 프리셋</span>
          <div className="theme-buttons">
            {themes.map((t) => (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                className={`theme-btn ${theme === t.id ? 'active' : ''}`}
                title={`${t.name} 테마`}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>

        {/* Aspect Ratio Selector */}
        <div className="aspect-ratio-selector">
          <span className="control-label">영상 비율</span>
          <div className="aspect-ratio-buttons">
            {ASPECT_RATIOS.map((ar) => (
              <button
                key={ar.id}
                onClick={() => !isRecording && setRecordAspectRatio(ar.id)}
                className={`aspect-ratio-btn ${recordAspectRatio === ar.id ? 'active' : ''}`}
                title={ar.desc}
                disabled={isRecording}
              >
                <span className="ar-icon">{ar.icon}</span>
                <span className="ar-label">{ar.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Video Rendering Exporter (Integrated in Header) */}
        <button
          onClick={() => setIsRecording(!isRecording)}
          className={`theme-btn ${isRecording ? 'active stop-btn' : ''}`}
          style={{
            marginRight: '8px',
            borderColor: isRecording ? '#ff3b30' : 'var(--border-color)',
            color: isRecording ? '#ff453a' : 'var(--text-main)',
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            transition: 'all 0.3s ease'
          }}
        >
          {isRecording ? (
            <>
              <span className="blinking-dot" style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#ff453a', animation: 'blink-red 1.2s infinite' }}></span>
              ⏹️ 다운로드 중 ({recordSeconds}초)
            </>
          ) : (
            <>
              <span>⏺️</span>
              다운로드
            </>
          )}
        </button>

        <button
          onClick={() => setIsTheaterMode(!isTheaterMode)}
          className={`theater-mode-btn ${isTheaterMode ? 'active' : ''}`}
        >
          {isTheaterMode ? '대시보드 보기' : '극장 집중 모드'}
        </button>
      </div>

      <style>{`
        @keyframes blink-red {
          0% { opacity: 1; }
          50% { opacity: 0.2; }
          100% { opacity: 1; }
        }
      `}</style>
    </header>
  );
};
