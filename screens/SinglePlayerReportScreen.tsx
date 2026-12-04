import React, { useState } from 'react';
import { SinglePlayerSessionReport, Language, LanguageCard } from '../types';
import { sound } from '../soundManager';
import { tUI } from '../ui';
import { submitScoreToLeaderboard, getPersonalRecords } from '../contentEngine';
import { FlagIcon } from '../components/FlagIcon';
import { 
  Trophy, 
  Award, 
  CheckCircle, 
  RotateCcw, 
  ArrowLeft, 
  Flame, 
  Volume2, 
  Sparkles,
  Send,
  AlertCircle
} from 'lucide-react';

interface Props {
  report: SinglePlayerSessionReport;
  language: Language;
  onPlayAgain: () => void;
  onPracticeWeakCards: (cards: LanguageCard[]) => void;
  onOpenLeaderboard: () => void;
  onExit: () => void;
}

const SinglePlayerReportScreen: React.FC<Props> = ({
  report,
  language,
  onPlayAgain,
  onPracticeWeakCards,
  onOpenLeaderboard,
  onExit
}) => {
  const t = tUI(language);
  const isRTL = language === 'fa' || language === 'ar';

  const [playerName, setPlayerName] = useState(() => {
    return localStorage.getItem('dor_single_player_name') || (language === 'fa' ? 'قهرمان زبان' : 'Language Pro');
  });
  const [isScoreSubmitted, setIsScoreSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const personalRecords = getPersonalRecords();
  const isAllTimeBest = report.totalScore >= personalRecords.highestScore && report.totalScore > 0;

  // Grade calculation
  const getGrade = (acc: number) => {
    if (acc >= 95) return { grade: 'A+', color: '#39FF14', label: isRTL ? 'فوق‌العاده!' : 'Outstanding!' };
    if (acc >= 80) return { grade: 'A', color: '#00F0FF', label: isRTL ? 'بسیار عالی' : 'Great!' };
    if (acc >= 65) return { grade: 'B', color: '#FFE600', label: isRTL ? 'خوب' : 'Good' };
    return { grade: 'C', color: '#FF1058', label: isRTL ? 'نیاز به تمرین' : 'Needs Practice' };
  };

  const gradeInfo = getGrade(report.accuracy);

  const handleSpeak = (text: string, lang: Language) => {
    sound.speakNative(text, lang);
  };

  const handleSubmitScore = async () => {
    if (!playerName.trim() || isScoreSubmitted || isSubmitting) return;
    setIsSubmitting(true);
    sound.playClick();
    try {
      localStorage.setItem('dor_single_player_name', playerName.trim());
      await submitScoreToLeaderboard({
        playerName: playerName.trim(),
        score: report.totalScore,
        accuracy: report.accuracy,
        totalCards: report.totalCards,
        targetLanguage: report.settings.targetLanguage,
        cefrLevel: report.settings.cefrLevel,
        date: new Date().toLocaleDateString()
      });
      setIsScoreSubmitted(true);
      sound.playCorrect();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div 
      className="h-full min-h-0 flex-1 flex flex-col justify-between p-3.5 sm:p-4 text-white select-none overflow-y-auto overscroll-contain"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between shrink-0 mb-2">
        <button
          onClick={() => {
            sound.playClick();
            onExit();
          }}
          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#241442] border border-[#FFE600]/40 text-xs font-bold hover:bg-[#341b61]"
        >
          <ArrowLeft size={14} className={isRTL ? 'rotate-180' : ''} />
          <span>{isRTL ? 'منوی اصلی' : 'Main Menu'}</span>
        </button>

        <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#29134d] border border-[#00F0FF]/40 text-xs font-black text-[#00F0FF]">
          <FlagIcon language={report.settings.targetLanguage} size={15} />
          <span>{report.settings.cefrLevel}</span>
        </div>
      </div>

      {/* Main Card: Learning Summary */}
      <div className="w-full max-w-sm mx-auto space-y-3 shrink-0">
        <div className="pixel-card-shock bg-gradient-to-br from-[#2f1857] via-[#43167a] to-[#6b1cb0] p-4 text-center relative border-[3.5px] border-[#241442] shadow-[4px_4px_0px_0px_#241442]">
          
          <div className="inline-flex items-center gap-1 px-3 py-0.5 bg-[#FFE600] text-[#1a0833] text-[10px] font-black uppercase rounded-md shadow-[1px_1px_0px_0px_#241442] mb-1">
            <Award size={13} />
            <span>{t.reportCard}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black font-display text-white drop-shadow-[2px_2px_0px_#FF007F]">
            {gradeInfo.label}
          </h1>

          {/* Grade and Total Score Badge */}
          <div className="my-3 flex items-center justify-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#1a0833] border-2 border-[#FFE600] flex flex-col items-center justify-center shadow-[3px_3px_0px_0px_#241442]">
              <span className="text-2xl font-black font-display" style={{ color: gradeInfo.color }}>
                {gradeInfo.grade}
              </span>
              <span className="text-[9px] text-slate-400 font-bold">{isRTL ? 'رتبه' : 'Grade'}</span>
            </div>

            <div className="text-left rtl:text-right">
              <div className="text-3xl sm:text-4xl font-black font-display text-[#FFE600] drop-shadow-[2px_2px_0px_#241442]">
                {report.totalScore.toLocaleString()}
              </div>
              <div className="text-xs font-bold text-[#00F0FF] flex items-center gap-1">
                <Sparkles size={12} />
                <span>{isRTL ? 'مجموع امتیاز مسابقه' : 'Total Score Earned'}</span>
              </div>
            </div>
          </div>

          {/* Personal Record Indicator */}
          <div className="my-2 p-2 rounded-xl bg-[#120524]/90 border border-[#FFE600]/40 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-white font-bold">
              <Trophy size={14} className="text-[#FFE600]" />
              <span>{isRTL ? 'بهترین رکورد شما:' : 'Your Personal Best:'}</span>
            </div>
            <div className="font-mono font-black text-[#FFE600] text-sm">
              {Math.max(personalRecords.highestScore, report.totalScore).toLocaleString()} PTS
            </div>
          </div>

          {isAllTimeBest && (
            <div className="mb-2 p-2 rounded-xl bg-gradient-to-r from-[#39FF14]/20 to-[#00F0FF]/20 border border-[#39FF14] text-[#39FF14] text-xs font-black text-center animate-pulse">
              🎉 {isRTL ? 'رکورد شخصی جدید! شما بهترین امتیاز خود را ثبت کردید!' : 'New Personal Record! You achieved your highest score ever!'}
            </div>
          )}

          {/* Detailed Metric Grid */}
          <div className="grid grid-cols-3 gap-1.5 text-center mt-2">
            <div className="bg-[#1b0933]/80 p-2 rounded-xl border border-white/10">
              <div className="text-base font-black text-[#39FF14]">{report.accuracy}%</div>
              <div className="text-[10px] text-slate-300 font-bold">{t.accuracy}</div>
            </div>
            <div className="bg-[#1b0933]/80 p-2 rounded-xl border border-white/10">
              <div className="text-base font-black text-[#00F0FF]">{report.correctFirstTry} / {report.totalCards}</div>
              <div className="text-[10px] text-slate-300 font-bold">{isRTL ? 'درست بار اول' : 'First Try'}</div>
            </div>
            <div className="bg-[#1b0933]/80 p-2 rounded-xl border border-white/10">
              <div className="text-base font-black text-[#FFE600]">{report.correctedCount}</div>
              <div className="text-[10px] text-slate-300 font-bold">{isRTL ? 'تصحیح‌شده' : 'Corrected'}</div>
            </div>
          </div>
        </div>

        {/* Submit to Leaderboard Form */}
        <div className="bg-[#241442] p-3 rounded-2xl border-2 border-[#FFE600]/40 shadow-[3px_3px_0px_0px_#170B2C]">
          <div className="text-xs font-black text-[#FFE600] mb-1.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Trophy size={14} />
              <span>{isRTL ? 'ثبت رکورد در لیدربرد' : 'Post to Leaderboard'}</span>
            </div>
            <button 
              onClick={() => {
                sound.playClick();
                onOpenLeaderboard();
              }}
              className="text-[10px] text-[#00F0FF] hover:underline"
            >
              {isRTL ? 'مشاهده لیدربرد' : 'View Ranks'}
            </button>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={playerName}
              onChange={e => setPlayerName(e.target.value)}
              disabled={isScoreSubmitted || isSubmitting}
              placeholder={isRTL ? 'نام خود را وارد کنید...' : 'Enter player name...'}
              className="flex-1 bg-[#15072b] text-white px-3 py-2 rounded-xl border border-[#FFE600]/30 text-xs font-bold focus:outline-none focus:border-[#FFE600]"
            />
            <button
              onClick={handleSubmitScore}
              disabled={isScoreSubmitted || isSubmitting || !playerName.trim()}
              className={`px-3 py-2 rounded-xl font-black text-xs border-2 border-[#241442] flex items-center gap-1 shadow-[2px_2px_0px_0px_#241442] transition-transform active:scale-95 ${
                isScoreSubmitted 
                  ? 'bg-[#39FF14] text-[#1a0833]' 
                  : 'bg-[#FFE600] text-[#1a0833] hover:bg-[#ebd300]'
              }`}
            >
              {isScoreSubmitted ? (
                <>
                  <CheckCircle size={14} />
                  <span>{isRTL ? 'ثبت شد' : 'Posted'}</span>
                </>
              ) : (
                <>
                  <Send size={14} />
                  <span>{isRTL ? 'ثبت' : 'Submit'}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Weak Cards Section */}
        {report.weakCards.length > 0 && (
          <div className="bg-[#2a124a] p-3 rounded-2xl border-2 border-[#FF1058] shadow-[3px_3px_0px_0px_#241442]">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5 text-xs font-black text-[#FF1058]">
                <AlertCircle size={15} />
                <span>{t.weakCards} ({report.weakCards.length})</span>
              </div>
              <button
                onClick={() => {
                  sound.playClick();
                  onPracticeWeakCards(report.weakCards);
                }}
                className="px-2.5 py-1 bg-[#FF1058] text-white rounded-lg text-[10px] font-black flex items-center gap-1 hover:bg-[#e00e4e]"
              >
                <RotateCcw size={11} />
                <span>{t.practiceWeakCards}</span>
              </button>
            </div>

            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {report.weakCards.map((card, idx) => (
                <div 
                  key={card.id || idx}
                  className="bg-[#1b0933] p-2 rounded-xl border border-white/10 flex items-center justify-between text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-white truncate">{card.targetText}</div>
                    <div className="text-[10.5px] text-slate-400 truncate">{card.translation}</div>
                  </div>
                  <button
                    onClick={() => handleSpeak(card.targetText, card.targetLanguage)}
                    className="p-1.5 rounded-lg bg-[#3d186b] text-[#FFE600] hover:bg-[#4e208a] shrink-0 ml-2 rtl:mr-2 rtl:ml-0"
                  >
                    <Volume2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer Action Buttons */}
      <div className="w-full max-w-sm mx-auto space-y-2 mt-3 shrink-0">
        <button
          onClick={() => {
            sound.playClick();
            onPlayAgain();
          }}
          className="pixel-btn pixel-btn-pink w-full py-3 text-sm sm:text-base font-display uppercase tracking-wider flex items-center justify-center gap-2"
        >
          <RotateCcw size={18} />
          <span>{isRTL ? 'تمرین مجدد با همین تنظیمات' : 'Play Again'}</span>
          <Flame size={16} color="#FFE600" />
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => {
              sound.playClick();
              onOpenLeaderboard();
            }}
            className="pixel-btn pixel-btn-cyan py-2 text-xs font-black flex items-center justify-center gap-1.5"
          >
            <Trophy size={15} color="#1a0833" />
            <span>{t.leaderboard}</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              onExit();
            }}
            className="pixel-btn pixel-btn-yellow py-2 text-xs font-black flex items-center justify-center gap-1.5"
          >
            <ArrowLeft size={15} color="#1a0833" className={isRTL ? 'rotate-180' : ''} />
            <span>{isRTL ? 'منوی اصلی' : 'Main Menu'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SinglePlayerReportScreen;
