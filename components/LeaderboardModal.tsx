import React, { useState, useEffect } from 'react';
import { Language, LeaderboardEntry } from '../types';
import { fetchLeaderboard } from '../contentEngine';
import { FlagIcon } from './FlagIcon';
import { sound } from '../soundManager';
import { tUI } from '../ui';
import { Trophy, Medal, Flame, X, RefreshCw, Star } from 'lucide-react';

interface Props {
  language: Language;
  isOpen: boolean;
  onClose: () => void;
}

const LeaderboardModal: React.FC<Props> = ({ language, isOpen, onClose }) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const t = tUI(language);
  const isRTL = language === 'fa' || language === 'ar';

  const loadData = async () => {
    setIsLoading(true);
    try {
      const data = await fetchLeaderboard();
      setEntries(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-sm animate-fade-in"
      dir={isRTL ? 'rtl' : 'ltr'}
      onClick={onClose}
    >
      <div 
        className="w-full max-w-md max-h-[90dvh] flex flex-col bg-[#1e0e38] border-[3.5px] border-[#FFE600] rounded-3xl shadow-[0_0_30px_rgba(255,230,0,0.3)] overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#FF007F] to-[#7B2CBF] p-4 text-white flex items-center justify-between border-b-[3px] border-[#241442]">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#FFE600] text-[#1a0833] flex items-center justify-center shadow-[2px_2px_0px_0px_#241442]">
              <Trophy size={20} />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight">{isRTL ? 'لیدربرد چالش تک‌نفره' : 'Single-Player Leaderboard'}</h2>
              <p className="text-[11px] text-pink-200 font-bold">{isRTL ? 'رتبه‌بندی برترین امتیازهای چالش واژگان و تلفظ' : 'Top single-player vocabulary & speech scores'}</p>
            </div>
          </div>
          <button 
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-transform active:scale-95"
          >
            <X size={18} />
          </button>
        </div>

        {/* Subheader & Refresh */}
        <div className="px-4 py-2 bg-[#29134d] flex items-center justify-between border-b border-[#241442] text-xs font-bold text-white/80">
          <div className="flex items-center gap-1.5 text-[#00F0FF]">
            <Flame size={15} color="#FF007F" />
            <span>{isRTL ? 'برترین رکوردهای ثبت‌شده' : 'Global & Local Top Scores'}</span>
          </div>
          <button 
            onClick={() => {
              sound.playClick();
              loadData();
            }}
            disabled={isLoading}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#3d1a70] text-[#FFE600] hover:bg-[#4d228c] text-[11px]"
          >
            <RefreshCw size={12} className={isLoading ? 'animate-spin' : ''} />
            <span>{isRTL ? 'تازه‌سازی' : 'Refresh'}</span>
          </button>
        </div>

        {/* Table Content */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {isLoading && entries.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-sm font-bold flex flex-col items-center gap-2">
              <RefreshCw size={24} className="animate-spin text-[#FFE600]" />
              <span>{isRTL ? 'در حال دریافت رتبه‌ها...' : 'Loading ranks...'}</span>
            </div>
          ) : entries.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-sm font-bold">
              <Star size={32} className="mx-auto mb-2 text-[#FFE600] opacity-60" />
              <span>{isRTL ? 'هنوز رکوردی ثبت نشده! اولین نفری باش که رکورد می‌زنه.' : 'No records yet! Be the first to claim the top spot.'}</span>
            </div>
          ) : (
            entries.map((entry, idx) => {
              const isTop1 = idx === 0;
              const isTop2 = idx === 1;
              const isTop3 = idx === 2;

              let rankBadge = (
                <span className="w-6 text-center text-xs font-black text-slate-400">
                  #{idx + 1}
                </span>
              );

              if (isTop1) {
                rankBadge = (
                  <div className="w-7 h-7 rounded-full bg-[#FFE600] text-[#1a0833] flex items-center justify-center font-black text-xs shadow-[0_0_10px_#FFE600]">
                    🥇
                  </div>
                );
              } else if (isTop2) {
                rankBadge = (
                  <div className="w-7 h-7 rounded-full bg-slate-300 text-[#1a0833] flex items-center justify-center font-black text-xs">
                    🥈
                  </div>
                );
              } else if (isTop3) {
                rankBadge = (
                  <div className="w-7 h-7 rounded-full bg-amber-600 text-white flex items-center justify-center font-black text-xs">
                    🥉
                  </div>
                );
              }

              return (
                <div 
                  key={entry.id || idx}
                  className={`flex items-center justify-between p-2.5 rounded-2xl border-2 transition-all ${
                    isTop1 
                      ? 'bg-gradient-to-r from-[#ffe600]/20 to-[#ff007f]/20 border-[#FFE600]' 
                      : 'bg-[#29134d]/70 border-[#241442] hover:border-[#00F0FF]/40'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {rankBadge}
                    <div className="min-w-0">
                      <div className="text-white font-black text-sm truncate flex items-center gap-1.5">
                        <span>{entry.playerName}</span>
                        {entry.targetLanguage && (
                          <span className="inline-block scale-90">
                            <FlagIcon language={entry.targetLanguage} size={14} />
                          </span>
                        )}
                      </div>
                      <div className="text-[10.5px] text-slate-400 font-bold flex items-center gap-2 mt-0.5">
                        <span className="px-1.5 py-0.2 bg-[#1b0a33] text-[#00F0FF] rounded-md border border-[#00F0FF]/30">
                          {entry.cefrLevel || 'A1'}
                        </span>
                        <span>{entry.accuracy}% {isRTL ? 'دقت' : 'accuracy'}</span>
                        <span className="text-slate-500">•</span>
                        <span>{entry.date}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-[#FFE600] font-black text-base font-display">
                      {entry.score.toLocaleString()}
                    </div>
                    <div className="text-[9.5px] text-slate-400 font-bold">
                      {isRTL ? 'امتیاز' : 'PTS'}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-[#241442] text-center">
          <button 
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="pixel-btn pixel-btn-yellow w-full py-2.5 text-xs font-black uppercase tracking-wider"
          >
            {isRTL ? 'بستن' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LeaderboardModal;
