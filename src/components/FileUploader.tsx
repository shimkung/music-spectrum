import React, { useRef, useState } from 'react';

interface FileUploaderProps {
  onImageLoaded: (file: File) => void;
  onAudioLoaded: (file: File) => void;
  audioFileName: string | null;
  imageFileName: string | null;
  loadSampleImage: () => void;
  isUsingSampleImage: boolean;
}

export const FileUploader: React.FC<FileUploaderProps> = ({
  onImageLoaded,
  onAudioLoaded,
  audioFileName,
  imageFileName,
  loadSampleImage,
  isUsingSampleImage
}) => {
  const [imageDragActive, setImageDragActive] = useState(false);
  const [audioDragActive, setAudioDragActive] = useState(false);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent, type: 'image' | 'audio', active: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    if (type === 'image') setImageDragActive(active);
    else setAudioDragActive(active);
  };

  const handleDrop = (e: React.DragEvent, type: 'image' | 'audio') => {
    e.preventDefault();
    e.stopPropagation();
    if (type === 'image') {
      setImageDragActive(false);
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        validateAndProcessFile(e.dataTransfer.files[0], 'image');
      }
    } else {
      setAudioDragActive(false);
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        validateAndProcessFile(e.dataTransfer.files[0], 'audio');
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'audio') => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndProcessFile(e.target.files[0], type);
    }
  };

  const validateAndProcessFile = (file: File, type: 'image' | 'audio') => {
    if (type === 'image') {
      if (file.type.startsWith('image/')) {
        onImageLoaded(file);
      } else {
        alert('이미지 파일(*.jpg, *.png, *.webp 등)만 업로드할 수 있습니다.');
      }
    } else {
      if (
        file.type.startsWith('audio/') || 
        file.name.endsWith('.mp3') || 
        file.name.endsWith('.wav') || 
        file.name.endsWith('.ogg') ||
        file.name.endsWith('.m4a')
      ) {
        onAudioLoaded(file);
      } else {
        alert('오디오 파일(*.mp3, *.wav, *.ogg, *.m4a 등)만 업로드할 수 있습니다.');
      }
    }
  };

  return (
    <div className="file-uploader-grid">
      {/* 이미지 업로더 카드 */}
      <div 
        className={`uploader-card glass-panel ${imageDragActive ? 'drag-active' : ''} ${isUsingSampleImage ? 'sample-active' : ''}`}
        onDragEnter={(e) => handleDrag(e, 'image', true)}
        onDragOver={(e) => handleDrag(e, 'image', true)}
        onDragLeave={(e) => handleDrag(e, 'image', false)}
        onDrop={(e) => handleDrop(e, 'image')}
        onClick={() => imageInputRef.current?.click()}
      >
        <input 
          ref={imageInputRef}
          type="file"
          accept="image/*"
          className="hidden-file-input"
          onChange={(e) => handleChange(e, 'image')}
        />
        <div className="uploader-content-row">
          <div className="uploader-icon">🖼️</div>
          <div className="uploader-text">
            <h3>배경 이미지 불러오기</h3>
            <p className="file-status">
              {isUsingSampleImage 
                ? '기본 사이버 네온 태양 실루엣 사용 중' 
                : imageFileName 
                  ? `불러온 파일: ${imageFileName.substring(0, 20)}${imageFileName.length > 20 ? '...' : ''}` 
                  : '이미지 파일을 여기에 드래그하거나 클릭하여 선택'}
            </p>
          </div>
        </div>
        <button 
          className="uploader-sub-btn"
          onClick={(e) => {
            e.stopPropagation();
            loadSampleImage();
          }}
          style={{ marginTop: '8px' }}
        >
          샘플 이미지 적용
        </button>
      </div>

      {/* 오디오 업로더 카드 */}
      <div 
        className={`uploader-card glass-panel ${audioDragActive ? 'drag-active' : ''} ${audioFileName ? 'file-active' : ''}`}
        onDragEnter={(e) => handleDrag(e, 'audio', true)}
        onDragOver={(e) => handleDrag(e, 'audio', true)}
        onDragLeave={(e) => handleDrag(e, 'audio', false)}
        onDrop={(e) => handleDrop(e, 'audio')}
        onClick={() => audioInputRef.current?.click()}
      >
        <input 
          ref={audioInputRef}
          type="file"
          accept="audio/*"
          className="hidden-file-input"
          onChange={(e) => handleChange(e, 'audio')}
        />
        <div className="uploader-content-row">
          <div className="uploader-icon">🎵</div>
          <div className="uploader-text">
            <h3>음악 파일 불러오기</h3>
            <p className="file-status">
              {audioFileName 
                ? `재생 음악: ${audioFileName}` 
                : '음악 파일(.mp3, .wav, .m4a 등)을 드래그하거나 클릭하여 선택'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
