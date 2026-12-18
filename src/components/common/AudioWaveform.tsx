import React from 'react';

interface AudioWaveformProps {
  isRecording: boolean;
  barCount?: number;
}

export const AudioWaveform: React.FC<AudioWaveformProps> = ({ isRecording, barCount = 28 }) => {
  return (
    <div className="flex items-center justify-center gap-1.5 h-16 px-4 py-2 bg-slate-900 rounded-xl border border-slate-800">
      {Array.from({ length: barCount }).map((_, index) => {
        const heightPercent = isRecording 
          ? Math.max(15, Math.floor(Math.sin((index + Date.now() / 100) * 0.5) * 45 + 50)) 
          : (index % 4 === 0 ? 30 : index % 2 === 0 ? 45 : 20);

        return (
          <div
            key={index}
            style={{
              height: `${isRecording ? heightPercent : 20}%`,
              transition: isRecording ? 'height 0.15s ease-in-out' : 'height 0.3s ease',
            }}
            className={`w-1.5 rounded-full ${
              isRecording ? 'bg-red-500 shadow-sm shadow-red-500/50 animate-pulse' : 'bg-slate-700'
            }`}
          />
        );
      })}
    </div>
  );
};
