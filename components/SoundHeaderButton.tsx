import React, { useState, useEffect } from 'react';
import { sound } from '../soundManager';
import { Volume2, VolumeX } from 'lucide-react';

interface Props {
  className?: string;
  language?: string;
  onToggle?: (muted: boolean) => void;
  variant?: 'compact' | 'badge' | 'icon-only';
}

export const SoundHeaderButton: React.FC<Props> = ({
  className = '',
  language = 'fa',
  onToggle,
  variant = 'compact'
}) => {
  const [isMuted, setIsMuted] = useState<boolean>(sound.getMuted());

  // Keep state in sync with sound manager
  useEffect(() => {
    setIsMuted(sound.getMuted());
  }, []);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextMuted = !isMuted;
    sound.setMuted(nextMuted);
    setIsMuted(nextMuted);
    if (nextMuted) {
      // stopped sound
    } else {
      sound.playClick();
    }
    if (onToggle) {
      onToggle(nextMuted);
    }
  };

  const isFa = language === 'fa';
  const label = isMuted 
    ? (isFa ? 'بی‌صدا' : 'Muted') 
    : (isFa ? 'صدا' : 'Sound');

  const titleText = isMuted ? (isFa ? 'وصل کردن صدای بازی' : 'Unmute sound') : (isFa ? 'قطع کردن صدای بازی' : 'Mute sound');

  return (
    <button
      type="button"
      onClick={handleToggle}
      title={titleText}
      aria-label={label}
      className={`flex items-center justify-center rounded-xl border-2 border-[#241442] font-black text-xs shadow-[2px_2px_0px_0px_#241442] active:translate-y-0.5 transition-all shrink-0 select-none ${
        variant === 'icon-only' ? 'w-9 h-9 p-0' : 'gap-1 px-2.5 py-1.5'
      } ${
        isMuted
          ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-[0_0_8px_rgba(244,63,94,0.6)]'
          : 'bg-[#39FF14] hover:bg-lime-400 text-[#120524]'
      } ${className}`}
    >
      {isMuted ? (
        <VolumeX size={16} className="text-white shrink-0 animate-pulse" />
      ) : (
        <Volume2 size={16} className="text-[#120524] shrink-0" />
      )}
      {variant !== 'icon-only' && (
        <span className="text-[11px] leading-none">
          {label}
        </span>
      )}
    </button>
  );
};
