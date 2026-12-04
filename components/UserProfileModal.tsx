import React, { useState, useEffect } from 'react';
import { Language, LeaderboardEntry, PersonalRecords } from '../types';
import { getPersonalRecords, fetchLeaderboard } from '../contentEngine';
import { auth, signInWithGoogle, logOut } from '../firebase';
import { User } from 'firebase/auth';
import { FlagIcon } from './FlagIcon';
import { sound } from '../soundManager';
import { usePWAInstall } from '../usePWAInstall';
import { 
  Trophy, 
  Flame, 
  Zap, 
  Timer, 
  CheckCircle2, 
  BookOpen, 
  User as UserIcon, 
  LogOut, 
  Download, 
  Smartphone, 
  X, 
  RefreshCw, 
  Medal, 
  Sparkles,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

interface Props {
  language: Language;
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  onAuthChange?: (user: User | null) => void;
  onOpenInstallModal?: () => void;
  initialTab?: 'records' | 'leaderboard';
}

export const UserProfileModal: React.FC<Props> = ({
  language,
  isOpen,
  onClose,
  currentUser,
  onAuthChange,
  onOpenInstallModal,
  initialTab = 'records'
}) => {
  const [activeTab, setActiveTab] = useState<'records' | 'leaderboard'>(initialTab);
  const [records, setRecords] = useState<PersonalRecords>(getPersonalRecords());
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoadingLeaderboard, setIsLoadingLeaderboard] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const { isInstallable, isInstalled, install } = usePWAInstall();
  const isRTL = language === 'fa' || language === 'ar';

  useEffect(() => {
    if (isOpen) {
      if (initialTab) setActiveTab(initialTab);
      setRecords(getPersonalRecords());
      loadLeaderboard();
    }
  }, [isOpen, initialTab]);

  const loadLeaderboard = async () => {
    setIsLoadingLeaderboard(true);
    try {
      const data = await fetchLeaderboard();
      setLeaderboard(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingLeaderboard(false);
    }
  };

  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    sound.playClick();
    setIsSigningIn(true);
    try {
      const user = await signInWithGoogle();
      if (onAuthChange) onAuthChange(user);
      sound.playSuccess();
    } catch (err) {
      console.error('Login error:', err);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    sound.playClick();
    try {
      await logOut();
      if (onAuthChange) onAuthChange(null);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/85 backdrop-blur-sm animate-fade-in"
      dir={isRTL ? 'rtl' : 'ltr'}
      onClick={onClose}
    >
      <div 
        className="w-full max-w-md max-h-[92dvh] flex flex-col bg-[#160a29] border-[3.5px] border-[#FFE600] rounded-3xl shadow-[0_0_35px_rgba(255,230,0,0.35)] overflow-hidden text-white"
        onClick={e => e.stopPropagation()}
      >
        {/* Header with User Info */}
        <div className="bg-gradient-to-r from-[#2f1359] via-[#47178a] to-[#6d1cb3] p-4 border-b-[3px] border-[#241442] shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {currentUser?.photoURL ? (
                <img 
                  src={currentUser.photoURL} 
                  alt="Avatar" 
                  className="w-12 h-12 rounded-2xl border-2 border-[#FFE600] shadow-[2px_2px_0px_0px_#241442]" 
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-[#FFE600] text-[#120524] flex items-center justify-center border-2 border-[#241442] shadow-[2px_2px_0px_0px_#241442]">
                  <UserIcon size={24} />
                </div>
              )}
              
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="text-base sm:text-lg font-black text-white leading-tight">
                    {currentUser?.displayName || (isRTL ? 'حساب کاربری مهمان' : 'Guest Player')}
                  </h2>
                  {currentUser && (
                    <span className="bg-[#39FF14] text-[#120524] text-[9.5px] font-black px-1.5 py-0.2 rounded-md">
                      {isRTL ? 'متصل' : 'Synced'}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#00F0FF] font-bold">
                  {currentUser?.email || (isRTL ? 'رکوردهای شما روی این دستگاه ذخیره می‌شود' : 'Scores saved on this device')}
                </p>
              </div>
            </div>

            <button 
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white border border-white/20 transition-transform active:scale-95"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>

          {/* Quick Auth Action Bar */}
          <div className="mt-3 flex items-center justify-between pt-2 border-t border-white/10 text-xs">
            {currentUser ? (
              <button 
                onClick={handleSignOut}
                className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-pink-200 border border-white/20 text-[11px] font-bold transition-all"
              >
                <LogOut size={13} />
                <span>{isRTL ? 'خروج از حساب' : 'Sign Out'}</span>
              </button>
            ) : (
              <button 
                onClick={handleGoogleLogin}
                disabled={isSigningIn}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FFE600] hover:bg-[#ffd900] text-[#120524] border-2 border-[#241442] text-xs font-black shadow-[2px_2px_0px_0px_#241442] active:translate-y-0.5"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                </svg>
                <span>{isRTL ? 'ورود با گوگل برای همگام‌سازی ابری' : 'Sign in with Google'}</span>
              </button>
            )}

            <div className="flex items-center gap-1 text-[11px] text-white/80 font-bold">
              <ShieldCheck size={14} className="text-[#39FF14]" />
              <span>{currentUser ? (isRTL ? 'همگام با کلود' : 'Cloud Synced') : (isRTL ? 'حافظه محلی' : 'Local Storage')}</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation: Records & Leaderboard */}
        <div className="flex bg-[#23103d] border-b-[2px] border-[#241442] p-1.5 gap-1.5 shrink-0">
          <button
            onClick={() => {
              sound.playClick();
              setActiveTab('records');
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'records'
                ? 'bg-[#FFE600] text-[#120524] shadow-[2px_2px_0px_0px_#241442]'
                : 'text-white/80 hover:bg-white/5'
            }`}
          >
            <Sparkles size={14} />
            <span>{isRTL ? 'رکوردهای من' : 'My Records'}</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setActiveTab('leaderboard');
            }}
            className={`flex-1 py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'leaderboard'
                ? 'bg-[#00F0FF] text-[#120524] shadow-[2px_2px_0px_0px_#241442]'
                : 'text-white/80 hover:bg-white/5'
            }`}
          >
            <Trophy size={14} />
            <span>{isRTL ? '🏆 لیدربرد و رتبه‌بندی' : '🏆 Leaderboard'}</span>
          </button>
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
          
          {/* TAB 1: PERSONAL RECORDS */}
          {activeTab === 'records' && (
            <div className="space-y-3">
              <div className="bg-[#241142] p-3 rounded-2xl border-2 border-[#FFE600]/40 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-[#FFE600] font-black uppercase tracking-wider block">
                    {isRTL ? 'بهترین رکورد ثبت‌شده شما' : 'Your Personal Best'}
                  </span>
                  <div className="text-2xl font-black text-white font-display">
                    {records.highestScore} <span className="text-xs text-[#00F0FF]">PTS</span>
                  </div>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-[#FFE600] text-[#120524] flex items-center justify-center border-2 border-[#241442] shadow-[2px_2px_0px_0px_#241442]">
                  <Trophy size={26} />
                </div>
              </div>

              {/* 4-Stat Grid with WCAG AAA Contrast */}
              <div className="grid grid-cols-2 gap-2">
                
                {/* Max Streak */}
                <div className="bg-[#210d3b] p-3 rounded-2xl border-2 border-white/15">
                  <div className="flex items-center gap-1 text-[#FF007F] text-xs font-black mb-1">
                    <Flame size={15} fill="#FF007F" />
                    <span>{isRTL ? 'بیشترین کمبو' : 'Max Streak'}</span>
                  </div>
                  <div className="text-xl font-black text-white">
                    {records.longestStreak} <span className="text-xs text-white/60">پاسخ متوالی</span>
                  </div>
                </div>

                {/* Fastest Answer */}
                <div className="bg-[#210d3b] p-3 rounded-2xl border-2 border-white/15">
                  <div className="flex items-center gap-1 text-[#00F0FF] text-xs font-black mb-1">
                    <Timer size={15} />
                    <span>{isRTL ? 'سریع‌ترین پاسخ' : 'Fastest Answer'}</span>
                  </div>
                  <div className="text-xl font-black text-white">
                    {records.fastestAnswerSeconds > 0 ? `${records.fastestAnswerSeconds}s` : '---'}
                  </div>
                </div>

                {/* Best Accuracy */}
                <div className="bg-[#210d3b] p-3 rounded-2xl border-2 border-white/15">
                  <div className="flex items-center gap-1 text-[#39FF14] text-xs font-black mb-1">
                    <CheckCircle2 size={15} />
                    <span>{isRTL ? 'بالاترین دقت' : 'Best Accuracy'}</span>
                  </div>
                  <div className="text-xl font-black text-white">
                    {records.highestAccuracy}%
                  </div>
                </div>

                {/* Total Words & Sessions */}
                <div className="bg-[#210d3b] p-3 rounded-2xl border-2 border-white/15">
                  <div className="flex items-center gap-1 text-[#FFE600] text-xs font-black mb-1">
                    <BookOpen size={15} />
                    <span>{isRTL ? 'دورهای بازی‌شده' : 'Rounds Played'}</span>
                  </div>
                  <div className="text-xl font-black text-white">
                    {records.totalRoundsCompleted} <span className="text-xs text-white/60">دور</span>
                  </div>
                </div>

              </div>

              {/* Motivational Banner */}
              <div className="bg-gradient-to-r from-[#FF007F]/20 to-[#7B2CBF]/20 border-2 border-[#FF007F]/40 p-3 rounded-2xl flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-white leading-relaxed">
                  {isRTL 
                    ? '💡 برای شکستن رکورد خود وارد چالش تک‌نفره شو! در هر دور زمان کم‌تر و سرعت بیشتر می‌شود.' 
                    : '💡 Jump into Single-Player to beat your high score! Timer tightens every round.'}
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: LIVE LEADERBOARD */}
          {activeTab === 'leaderboard' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-white/80 font-bold pb-1">
                <span>{isRTL ? 'برترین بازیکنان جهان و محلی' : 'Top Global Players'}</span>
                <button
                  onClick={loadLeaderboard}
                  disabled={isLoadingLeaderboard}
                  className="flex items-center gap-1 text-[#FFE600] hover:underline"
                >
                  <RefreshCw size={12} className={isLoadingLeaderboard ? 'animate-spin' : ''} />
                  <span>{isRTL ? 'تازه‌سازی' : 'Refresh'}</span>
                </button>
              </div>

              {isLoadingLeaderboard && leaderboard.length === 0 ? (
                <div className="py-10 text-center text-white/70 text-xs font-bold flex flex-col items-center gap-2">
                  <RefreshCw size={22} className="animate-spin text-[#FFE600]" />
                  <span>{isRTL ? 'در حال دریافت رتبه‌ها...' : 'Loading ranks...'}</span>
                </div>
              ) : leaderboard.length === 0 ? (
                <div className="py-8 text-center bg-[#210d3b] rounded-2xl border border-white/10 p-4">
                  <Trophy size={32} className="mx-auto text-[#FFE600] mb-2 opacity-50" />
                  <p className="text-xs font-bold text-white/80">
                    {isRTL ? 'هنوز رکوردی ثبت نشده است. اولین نفری باشید که رکورد می‌زند!' : 'No records yet. Be the first to post a score!'}
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {leaderboard.map((entry, index) => {
                    const isTop3 = index < 3;
                    const medalColor = index === 0 ? '#FFE600' : index === 1 ? '#E0E0E0' : index === 2 ? '#CD7F32' : null;

                    return (
                      <div 
                        key={entry.id || index}
                        className={`flex items-center justify-between p-2.5 rounded-2xl border-2 transition-transform ${
                          index === 0 
                            ? 'bg-[#2f1352] border-[#FFE600] shadow-[2px_2px_0px_0px_#FFE600]' 
                            : 'bg-[#200d3b] border-white/10 hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div 
                            className="w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs shrink-0 border border-[#241442]"
                            style={{ 
                              backgroundColor: medalColor || '#241442', 
                              color: medalColor ? '#120524' : '#ffffff' 
                            }}
                          >
                            {isTop3 ? <Medal size={15} /> : `#${index + 1}`}
                          </div>

                          <div className="min-w-0">
                            <div className="text-xs font-black text-white truncate max-w-[140px]">
                              {entry.playerName}
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] text-white/70">
                              <FlagIcon language={entry.targetLanguage} size={12} />
                              <span>دقت: {entry.accuracy}%</span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="text-sm font-black text-[#FFE600] font-mono">
                            {entry.score} <span className="text-[10px] text-white/60">PTS</span>
                          </div>
                          <span className="text-[9.5px] text-white/50">{entry.date}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* MOBILE INSTALL AT THE BOTTOM OF THE LIST (ته لیست) */}
          <div className="mt-4 pt-3 border-t-2 border-white/10 space-y-2 shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-black text-[#FFE600]">
                <Smartphone size={15} />
                <span>{isRTL ? '📲 نصب روی موبایل (Android & iOS)' : '📲 Mobile App & PWA'}</span>
              </div>
              <span className="text-[9.5px] font-bold text-[#39FF14] bg-[#173820] px-2 py-0.5 rounded-md border border-[#39FF14]/40">
                {isInstalled ? (isRTL ? 'نصب شده ✓' : 'Installed ✓') : (isRTL ? 'آفلاین و سریع' : 'Offline Ready')}
              </span>
            </div>

            <div className="bg-[#210d3b] p-3 rounded-2xl border-2 border-white/10 space-y-2">
              <p className="text-[11.5px] text-slate-200 leading-relaxed font-bold">
                {isRTL 
                  ? 'برنامه را مانند یک اپلیکیشن بومی روی صفحه گوشی خود اضافه کنید تا تمام‌صفحه و با سرعت بالا اجرا شود.' 
                  : 'Install this app on Android or iOS for fast standalone launch and offline play.'}
              </p>

              {isInstalled ? (
                <div className="p-2.5 bg-[#173820] border border-[#39FF14] text-[#39FF14] rounded-xl flex items-center justify-center gap-2 font-black text-xs">
                  <CheckCircle2 size={16} />
                  <span>{isRTL ? 'اپلیکیشن روی این دستگاه نصب شده است!' : 'App is already installed!'}</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    sound.playClick();
                    if (isInstallable) {
                      await install();
                    } else if (onOpenInstallModal) {
                      onOpenInstallModal();
                    }
                  }}
                  className="w-full py-2.5 px-3 bg-[#39FF14] hover:bg-[#32e012] text-[#120524] border-2 border-[#241442] rounded-xl font-black text-xs shadow-[2px_2px_0px_0px_#241442] active:translate-y-0.5 flex items-center justify-center gap-2 transition-all"
                >
                  <Download size={15} />
                  <span>{isRTL ? 'نصب مستقیم روی گوشی (PWA / اندروید)' : 'Install on Mobile Device'}</span>
                </button>
              )}

              {/* Quick helper tip */}
              <div className="text-[10px] text-slate-300 font-bold bg-[#18092d] p-2 rounded-xl border border-white/5 leading-relaxed">
                {isRTL 
                  ? '💡 در مرورگر Chrome: منوی ۳ نقطه بالا را بزنید و گزینه «افزودن به صفحه اصلی» (Install App) را انتخاب کنید.' 
                  : '💡 In Chrome: Tap 3 dots menu and select "Install App" or "Add to Home Screen".'}
              </div>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-3 bg-[#1e0a38] border-t-2 border-[#241442] flex items-center justify-between text-[11px] text-slate-300 font-bold">
          <span>{isRTL ? 'نسخه ۳.۰ • استاندارد دسترسی WCAG AAA' : 'v3.0 • WCAG AAA Accessibility'}</span>
          <button 
            onClick={onClose}
            className="px-3 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20"
          >
            {isRTL ? 'بستن' : 'Close'}
          </button>
        </div>

      </div>
    </div>
  );
};

export default UserProfileModal;
