import { useState, useEffect, useRef } from 'react';

export interface AudioAnalyserReturn {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  audioError: string | null;
  audioContext: AudioContext | null;
  analyser: AnalyserNode | null;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  mediaStreamDest: MediaStreamAudioDestinationNode | null;
  initAudioContext: () => void;
  play: () => void;
  pause: () => void;
  stop: () => void;
  setVolume: (value: number) => void;
  seek: (time: number) => void;
  loadAudioFile: (file: File) => void;
  getAudioData: () => {
    frequencyData: Uint8Array;
    timeDomainData: Uint8Array;
    bass: number;
    mid: number;
    treble: number;
    volumeEnergy: number;
  };
}

export const useAudioAnalyser = (fftSize = 512): AudioAnalyserReturn => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.8);
  const [audioError, setAudioError] = useState<string | null>(null);

  // Web Audio Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const audioSourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const mediaStreamDestRef = useRef<MediaStreamAudioDestinationNode | null>(null);
  
  // HTMLAudioElement Ref
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  // Data arrays
  const freqDataArrayRef = useRef<Uint8Array | null>(null);
  const timeDataArrayRef = useRef<Uint8Array | null>(null);

  // Initialize Audio Context on demand (due to browser autoplay policies)
  const initAudioContext = () => {
    if (!audioContextRef.current) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      
      const analyser = ctx.createAnalyser();
      analyser.fftSize = fftSize;
      analyser.smoothingTimeConstant = 0.8;
      
      const gainNode = ctx.createGain();
      gainNode.gain.value = volume;

      // Connect Gain to Destination
      gainNode.connect(ctx.destination);

      // Create MediaStreamDestination for recording audio
      const streamDest = ctx.createMediaStreamDestination();
      gainNode.connect(streamDest);
      mediaStreamDestRef.current = streamDest;
      
      audioContextRef.current = ctx;
      analyserRef.current = analyser;
      gainNodeRef.current = gainNode;

      freqDataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
      timeDataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
    }

    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
  };

  // Initialize HTML Audio Element
  useEffect(() => {
    const audio = new Audio();
    audio.crossOrigin = 'anonymous';
    audioRef.current = audio;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };
    const handleDurationChange = () => {
      setDuration(audio.duration || 0);
    };
    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };
    const handleError = (e: ErrorEvent) => {
      console.error('Audio element error:', e);
      setAudioError('오디오 파일을 불러오는 중 오류가 발생했습니다.');
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('durationchange', handleDurationChange);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError as any);

    return () => {
      audio.pause();
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('durationchange', handleDurationChange);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError as any);
      
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  // Connect Audio Element to Web Audio Context
  const connectAudioSource = () => {
    if (!audioRef.current || !analyserRef.current || !gainNodeRef.current || !audioContextRef.current) return;
    
    if (!audioSourceRef.current) {
      audioSourceRef.current = audioContextRef.current.createMediaElementSource(audioRef.current);
      // Route: Source -> Analyser -> Gain -> Destination
      audioSourceRef.current.connect(analyserRef.current);
      analyserRef.current.connect(gainNodeRef.current);
    }
  };

  // Playback Control Functions
  const play = async () => {
    try {
      setAudioError(null);
      initAudioContext();
      connectAudioSource();
      
      if (audioRef.current && audioRef.current.src) {
        await audioRef.current.play();
      } else {
        setAudioError('재생할 오디오 파일이 로드되지 않았습니다.');
      }
    } catch (err: any) {
      console.error('Error starting audio playback:', err);
      setAudioError('오디오 재생을 시작할 수 없습니다. 상호작용 후 재생버튼을 눌러주세요.');
    }
  };

  const pause = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
  };

  const stop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
    }
  };

  const setVolume = (value: number) => {
    const clamped = Math.max(0, Math.min(1, value));
    setVolumeState(clamped);
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = clamped;
    }
  };

  const seek = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const loadAudioFile = (file: File) => {
    try {
      setAudioError(null);
      stop();
      
      const fileUrl = URL.createObjectURL(file);
      if (audioRef.current) {
        audioRef.current.src = fileUrl;
        audioRef.current.load();
      }
    } catch (err) {
      console.error('Error loading audio file:', err);
      setAudioError('오디오 파일을 불러오는 데 실패했습니다.');
    }
  };

  // Fetch real-time analysis data
  const getAudioData = () => {
    const defaultData = {
      frequencyData: new Uint8Array(0),
      timeDomainData: new Uint8Array(0),
      bass: 0,
      mid: 0,
      treble: 0,
      volumeEnergy: 0,
    };

    if (!analyserRef.current || !freqDataArrayRef.current || !timeDataArrayRef.current) {
      return defaultData;
    }

    const analyser = analyserRef.current;
    const freqData = freqDataArrayRef.current;
    const timeData = timeDataArrayRef.current;

    analyser.getByteFrequencyData(freqData as any);
    analyser.getByteTimeDomainData(timeData as any);

    let bassSum = 0;
    let midSum = 0;
    let trebleSum = 0;
    let totalSum = 0;

    const length = freqData.length;
    const bassEndBin = Math.floor((150 * fftSize) / 44100);
    const midEndBin = Math.floor((2000 * fftSize) / 44100);

    for (let i = 0; i < length; i++) {
      const val = freqData[i];
      totalSum += val;

      if (i <= bassEndBin) {
        bassSum += val;
      } else if (i <= midEndBin) {
        midSum += val;
      } else {
        trebleSum += val;
      }
    }

    const bassCount = bassEndBin + 1;
    const midCount = midEndBin - bassEndBin;
    const trebleCount = length - midEndBin;

    const bassAvg = bassCount > 0 ? bassSum / bassCount : 0;
    const midAvg = midCount > 0 ? midSum / midCount : 0;
    const trebleAvg = trebleCount > 0 ? trebleSum / trebleCount : 0;
    const volumeEnergy = totalSum / length;

    return {
      frequencyData: freqData,
      timeDomainData: timeData,
      bass: bassAvg / 255,
      mid: midAvg / 255,
      treble: trebleAvg / 255,
      volumeEnergy: volumeEnergy / 255,
    };
  };

  return {
    isPlaying,
    currentTime,
    duration,
    volume,
    audioError,
    audioContext: audioContextRef.current,
    analyser: analyserRef.current,
    audioRef: audioRef,
    mediaStreamDest: mediaStreamDestRef.current,
    initAudioContext,
    play,
    pause,
    stop,
    setVolume,
    seek,
    loadAudioFile,
    getAudioData,
  };
};
