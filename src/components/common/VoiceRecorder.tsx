import React, { useState, useEffect, useRef } from 'react';
import { Mic, Square, Play, RefreshCw, AlertTriangle } from 'lucide-react';
import { AudioWaveform } from './AudioWaveform';
import { useLanguage } from '../../context/LanguageContext';

interface VoiceRecorderProps {
  onRecordingComplete: (durationSeconds: number, audioBlob?: Blob) => void;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({ onRecordingComplete }) => {
  const { t } = useLanguage();
  const [status, setStatus] = useState<'IDLE' | 'RECORDING' | 'PROCESSING' | 'COMPLETED' | 'ERROR'>('IDLE');
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const timerSecondsRef = useRef(0);

  timerSecondsRef.current = timerSeconds;

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      if (audioElementRef.current) {
        audioElementRef.current.pause();
      }
    };
  }, [audioUrl]);

  const startRecording = async () => {
    setErrorMessage(null);
    setTimerSeconds(0);
    audioChunksRef.current = [];

    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Microphone recording is not supported in this browser.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      let mimeType = 'audio/webm';
      if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported) {
        if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
          mimeType = 'audio/webm;codecs=opus';
        } else if (MediaRecorder.isTypeSupported('audio/webm')) {
          mimeType = 'audio/webm';
        } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
          mimeType = 'audio/mp4';
        } else if (MediaRecorder.isTypeSupported('audio/ogg')) {
          mimeType = 'audio/ogg';
        }
      }

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        if (audioBlob.size === 0) {
          setStatus('ERROR');
          setErrorMessage(t('noAudioCapturedError'));
          return;
        }

        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        setStatus('COMPLETED');
        onRecordingComplete(timerSecondsRef.current || 1, audioBlob);
      };

      recorder.start(250);
      setStatus('RECORDING');

      timerRef.current = setInterval(() => {
        setTimerSeconds(prev => prev + 1);
      }, 1000);

    } catch (err: any) {
      console.error('Failed to access microphone:', err);
      setStatus('ERROR');
      setErrorMessage(
        err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError'
          ? t('micPermissionDenied')
          : (err.message || 'Microphone access failed.')
      );
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    setStatus('PROCESSING');

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
  };

  const resetRecording = () => {
    if (audioElementRef.current) {
      audioElementRef.current.pause();
      audioElementRef.current = null;
    }
    setIsPlaying(false);

    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }

    setStatus('IDLE');
    setTimerSeconds(0);
    setErrorMessage(null);
  };

  const togglePlayback = () => {
    if (!audioUrl) return;

    if (isPlaying) {
      if (audioElementRef.current) {
        audioElementRef.current.pause();
      }
      setIsPlaying(false);
    } else {
      if (!audioElementRef.current) {
        const audio = new Audio(audioUrl);
        audio.onended = () => setIsPlaying(false);
        audio.onerror = () => setIsPlaying(false);
        audioElementRef.current = audio;
      }
      audioElementRef.current.play().catch(err => {
        console.error('Audio playback error:', err);
        setIsPlaying(false);
      });
      setIsPlaying(true);
    }
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm max-w-lg mx-auto w-full">
      <div className="text-center mb-6">
        <span className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full ${
          status === 'RECORDING' ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 animate-pulse' :
          status === 'PROCESSING' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' :
          status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' :
          status === 'ERROR' ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300' :
          'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
        }`}>
          {status === 'IDLE' && `🎙 ${t('readyToRecord')}`}
          {status === 'RECORDING' && `🔴 ${t('recordingAudio')}`}
          {status === 'PROCESSING' && `⚡ ${t('processingSpeech')}`}
          {status === 'COMPLETED' && `✓ ${t('audioRecordingCaptured')}`}
          {status === 'ERROR' && `⚠️ Error`}
        </span>

        <h4 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-3 tracking-tight font-mono">
          {formatTime(timerSeconds)}
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          {t('voiceInstructions')}
        </p>
      </div>

      <div className="w-full mb-6">
        <AudioWaveform isRecording={status === 'RECORDING'} />
      </div>

      {errorMessage && (
        <div className="w-full mb-4 p-3 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-red-500" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="flex items-center gap-4">
        {(status === 'IDLE' || status === 'ERROR') && (
          <button
            onClick={startRecording}
            type="button"
            className="flex items-center gap-2 px-6 py-3.5 bg-gov-red hover:bg-gov-red-hover text-white font-bold text-sm rounded-xl shadow-lg shadow-gov-red/30 transition-all hover:scale-105"
          >
            <Mic className="w-5 h-5" />
            {t('startVoiceRecording')}
          </button>
        )}

        {status === 'RECORDING' && (
          <button
            onClick={stopRecording}
            type="button"
            className="flex items-center gap-2 px-6 py-3.5 bg-slate-900 hover:bg-black text-white font-bold text-sm rounded-xl shadow-lg transition-all"
          >
            <Square className="w-5 h-5 text-red-500 fill-current" />
            {t('stopAndAnalyze')}
          </button>
        )}

        {status === 'PROCESSING' && (
          <div className="flex items-center gap-3 px-6 py-3.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-700 dark:text-slate-200 font-semibold text-sm">
            <RefreshCw className="w-5 h-5 animate-spin text-gov-red" />
            {t('analyzingSpeechPatterns')}
          </div>
        )}

        {status === 'COMPLETED' && (
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={togglePlayback}
              type="button"
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-sm rounded-lg transition-colors"
            >
              {isPlaying ? <Square className="w-4 h-4 text-gov-red" /> : <Play className="w-4 h-4 text-emerald-600" />}
              {isPlaying ? t('pausePlayback') : t('listenBack')}
            </button>
            <button
              onClick={resetRecording}
              type="button"
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 font-semibold text-sm rounded-lg transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              {t('reRecord')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
