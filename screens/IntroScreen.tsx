import React, { useState, useEffect } from 'react';
import { Language } from '../types';
import { TRANSLATIONS, NATIVE_LANGUAGE_NAMES } from '../translations';
import { TeamMascot } from '../components/Mascots';
import { sound } from '../soundManager';
import { auth, signInWithGoogle, logOut } from '../firebase';
import { User, onAuthStateChanged } from 'firebase/auth';
import InstallPromptModal from '../components/InstallPromptModal';
import { FlagIcon } from '../components/FlagIcon';
import { SUPPORTED_LANGUAGES } from '../constants';
import { LanguagePickerModal } from '../components/LanguagePickerModal';
import { UserProfileModal } from '../components/UserProfileModal';
import { SoundHeaderButton } from '../components/SoundHeaderButton';
import { 
  Gamepad2, 
  Trophy, 
  BookOpen, 
  Sparkles, 
  Zap, 
  LogIn, 
  LogOut as LogOutIcon, 
  Globe, 
  CheckCircle,
  CloudCheck,
  Smartphone,
  Download,
  Mic,
  History,
  Lock,
  X,
  ChevronRight,
  ChevronLeft,
  Users,
  User as UserIcon
} from 'lucide-react';
import { tUI } from '../ui';

interface Props {
  language: Language;
  onLanguageChange: (l: Language) => void;
  onNext: () => void;
  onOpenSinglePlayer: () => void;
  onOpenOnline: () => void;
  onOpenHistory: () => void;
  onOpenLeaderboard: () => void;
  onOpenHelp: () => void;
}

const IntroScreen: React.FC<Props> = ({ 
  language, 
  onLanguageChange, 
  onNext, 
  onOpenSinglePlayer,
  onOpenOnline,
  onOpenHistory, 
  onOpenLeaderboard,
  onOpenHelp 
}) => {
  const t = tUI(language);
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);
  const [mascotBounce, setMascotBounce] = useState(false);
  const [partyEmote, setPartyEmote] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isAppInstalled, setIsAppInstalled] = useState(false);
  const [isGameModeModalOpen, setIsGameModeModalOpen] = useState(false);
  const [isHistoryLoginModalOpen, setIsHistoryLoginModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileInitialTab, setProfileInitialTab] = useState<'records' | 'leaderboard'>('records');

  const currentLangInfo = SUPPORTED_LANGUAGES.find(l => l.code === language) || SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Listen for PWA beforeinstallprompt
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setIsAppInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    // Check if running in standalone PWA mode
    if (typeof window !== 'undefined') {
      const isStandaloneMedia = typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches;
      if (isStandaloneMedia || (navigator as any)?.standalone) {
        setIsAppInstalled(true);
      }
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const isRTL = language === 'fa' || language === 'ar';

  const handleMascotClick = () => {
    sound.playCorrect();
    setMascotBounce(true);
    const emotes = ['⚡', '✨', '🎉', '💖', '⭐', '🌟', '🚀', '🔥'];
    setPartyEmote(emotes[Math.floor(Math.random() * emotes.length)]);
    setTimeout(() => setMascotBounce(false), 400);
    setTimeout(() => setPartyEmote(null), 900);
  };

  const handleGoogleAuth = async () => {
    sound.playClick();
    if (user) {
      await logOut();
    } else {
      setIsAuthLoading(true);
      try {
        await signInWithGoogle();
      } catch (e) {
        console.error(e);
      } finally {
        setIsAuthLoading(false);
      }
    }
  };

  const handleOpenInstall = () => {
    sound.playClick();
    setIsInstallModalOpen(true);
  };

  const handleHistoryClick = () => {
    sound.playClick();
    onOpenHistory();
  };

  const handleLoginForHistory = async () => {
    setIsAuthLoading(true);
    try {
      const loggedUser = await signInWithGoogle();
      if (loggedUser) {
        setIsHistoryLoginModalOpen(false);
        onOpenHistory();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsAuthLoading(false);
    }
  };

  return (
    <div className="h-full min-h-0 flex-1 flex flex-col items-center justify-between p-3.5 sm:p-4 text-center select-none overflow-y-auto overscroll-contain" dir={isRTL ? 'rtl' : 'ltr'}>
      
      {/* Top Bar: Brand Icon, Sound, History, Help & Profile (Leaderboard + Install inside Profile) */}
      <div className="w-full max-w-sm flex items-center justify-between px-1 mb-1 shrink-0 gap-1.5">
        <div 
          className="w-9 h-9 flex items-center justify-center bg-[#241442] text-[#FFE600] rounded-xl border-2 border-[#FFE600]/40 shadow-[2px_2px_0px_0px_#120524] shrink-0"
          title={language === 'fa' ? 'بازی دور' : 'DOŪR'}
        >
          <Gamepad2 size={18} color="#FFE600" />
        </div>

        {/* Top Controls: Sound, History, Help & Profile - ALL ICON-ONLY FOR PURE ARCADE FEEL */}
        <div className="flex items-center gap-1.5">
          {/* Sound Mute / Unmute Button */}
          <SoundHeaderButton variant="icon-only" language={language} className="w-9 h-9 p-0 justify-center" />

          {/* History Button - Icon Only */}
          <button
            id="header-history-btn"
            onClick={handleHistoryClick}
            aria-label={t.history || 'تاریخچه'}
            className="w-9 h-9 p-0 flex items-center justify-center rounded-xl border-2 border-[#241442] bg-white hover:bg-slate-100 text-[#1a0833] shadow-[2px_2px_0px_0px_#120524] active:translate-y-0.5 transition-transform shrink-0"
            title={language === 'fa' ? 'تاریخچه بازی‌ها' : 'Game History'}
          >
            <History size={16} color="#1a0833" />
          </button>

          {/* Help / Guide button - Icon Only */}
          <button
            id="header-guide-btn"
            onClick={() => {
              sound.playClick();
              onOpenHelp();
            }}
            aria-label={t.guide || 'راهنما'}
            className="w-9 h-9 p-0 flex items-center justify-center rounded-xl border-2 border-[#241442] bg-[#FFE600] hover:bg-yellow-300 text-[#1a0833] shadow-[2px_2px_0px_0px_#120524] active:translate-y-0.5 transition-transform shrink-0"
            title={language === 'fa' ? 'راهنمای بازی و قوانین' : 'Game Rules & Guide'}
          >
            <BookOpen size={16} color="#1a0833" />
          </button>

          {/* User Profile, Personal Records & Leaderboard button - Icon Only */}
          <button
            id="header-profile-btn"
            onClick={() => {
              sound.playClick();
              setProfileInitialTab('records');
              setIsProfileModalOpen(true);
            }}
            aria-label={language === 'fa' ? 'پروفایل و لیدربرد' : 'Profile & Leaderboard'}
            className={`w-9 h-9 p-0 flex items-center justify-center rounded-xl border-2 border-[#241442] shadow-[2px_2px_0px_0px_#120524] transition-transform active:translate-y-0.5 shrink-0 ${
              user 
                ? 'bg-[#00F0FF] text-[#120524]' 
                : 'bg-white hover:bg-slate-100 text-[#120524]'
            }`}
            title={language === 'fa' ? 'پروفایل، رکوردهای من و لیدربرد' : 'Profile, Records & Leaderboard'}
          >
            {user?.photoURL ? (
              <img src={user.photoURL} alt="avatar" className="w-5 h-5 rounded-md border border-[#241442] object-cover" referrerPolicy="no-referrer" />
            ) : (
              <UserIcon size={16} color="#120524" />
            )}
          </button>
        </div>
      </div>

      {/* Brand Title Area */}
      <div className="w-full max-w-sm mt-0.5 shrink-0">
        <div className="pixel-card-shock bg-gradient-to-br from-[#2f1857] via-[#43167a] to-[#6b1cb0] text-white p-3.5 sm:p-4 mx-0.5 relative overflow-hidden border-[3.5px] border-[#241442]">
          <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#FFE600_1px,transparent_1px)] [background-size:12px_12px]" />
          
          {/* Top Tag - Unique and Catchy */}
          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-[#FFE600] text-[#1a0833] text-[9.5px] font-black uppercase rounded-md tracking-wider mb-1 shadow-[1px_1px_0px_0px_#241442]">
            <Sparkles size={11} color="#1a0833" />
            <span>{language === 'fa' ? 'نسخه ۳.۰ • چالش سرعتی کلمات و تقویت مکالمه' : 'SPEEDRUN VOCAB & CONVERSATION CHALLENGE'}</span>
          </div>

          {/* Main Title */}
          <h1 className="text-4xl sm:text-5xl font-black mb-1.5 font-display tracking-tight text-white drop-shadow-[3px_3px_0px_#FF007F] leading-tight">
            {t.title}
          </h1>

          {/* Subtitle - High Contrast */}
          <div className="inline-block bg-[#00F0FF] text-[#1a0833] px-3 py-1 rounded-xl border-2 border-[#241442] font-black text-xs uppercase tracking-wider shadow-[2px_2px_0px_0px_#241442]">
            {t.subtitle}
          </div>
        </div>
      </div>

      {/* Center Mascot Character */}
      <div 
        className="my-2 flex flex-col items-center cursor-pointer relative shrink-0"
        onClick={handleMascotClick}
      >
        {partyEmote && (
          <div className="absolute -top-7 text-3xl animate-float-up pointer-events-none z-20">
            {partyEmote}
          </div>
        )}
        
        <div className="relative">
          <div className="absolute inset-0 bg-[#FF007F]/20 rounded-full blur-xl transform scale-125 pointer-events-none" />
          <div className={`transition-transform duration-200 ${mascotBounce ? 'scale-110 rotate-6' : 'hover:scale-105 active:scale-95'}`}>
            <TeamMascot color="PARTY" size={120} className="drop-shadow-[0_0_15px_rgba(255,0,127,0.8)]" />
          </div>
        </div>

        <div 
          className="mt-1.5 px-3 py-0.5 border-2 border-[#241442] bg-[#FFE600] rounded-full text-[11px] font-black text-[#1a0833] shadow-[2px_2px_0px_0px_#241442] flex items-center gap-1.5"
        >
          <Sparkles size={13} color="#1a0833" />
          <span>{language === 'fa' ? 'بزن رو من شاد شی!' : 'Ready to Party! Tap Me!'}</span>
        </div>
      </div>

      {/* Interactive Controls & Language Selection Area */}
      <div className="w-full max-w-sm space-y-2.5 shrink-0">
        
        {/* Simple & Clean Language Selector */}
        <div className="bg-[#241442] p-2.5 rounded-2xl border-2 border-[#FFE600]/60 shadow-[3px_3px_0px_0px_#170B2C] flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#170B2C] border border-[#FFE600]/40 flex items-center justify-center shrink-0">
              <FlagIcon language={language} size={20} />
            </div>
            <div className="text-start min-w-0">
              <div className="text-xs sm:text-sm font-black text-white flex items-center gap-1.5 truncate">
                <span>{currentLangInfo.nativeName}</span>
                <span className="text-[10px] text-[#00F0FF] font-bold">({currentLangInfo.name})</span>
              </div>
              <div className="text-[10px] text-slate-300 font-bold truncate">
                {language === 'fa' ? 'زبان برنامه و کارت‌ها' : 'App & Game Language'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setIsLanguageModalOpen(true);
            }}
            className="px-3 py-1.5 rounded-xl bg-[#FFE600] hover:bg-[#ffd900] text-[#120524] text-xs font-black border-2 border-[#241442] shadow-[1.5px_1.5px_0px_0px_#241442] shrink-0 flex items-center gap-1.5 active:scale-95 transition-all"
          >
            <Globe size={13} />
            <span>{language === 'fa' ? 'تغییر زبان ▾' : 'Change ▾'}</span>
          </button>
        </div>

        {/* Primary Action Area */}
        <div className="flex flex-col gap-2.5">
          {/* Main Play Button -> Starts Group Party Game Directly */}
          <button 
            type="button"
            id="intro-play-button"
            onClick={() => {
              sound.playStartGame();
              onNext();
            }}
            className="pixel-btn pixel-btn-pink w-full py-3.5 sm:py-4 text-base sm:text-lg font-display uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-[4px_4px_0px_0px_#120524] active:translate-y-0.5 transition-transform"
          >
            <Users size={22} color="#FFFFFF" />
            <span className="flex items-center gap-1.5">
              <span>{language === 'fa' ? 'شروع بازی جدید' : (t.newGame || 'Start Game')}</span>
              <span className="text-xs opacity-90 font-bold">{language === 'fa' ? '(گروهی دورهمی)' : '(Party)'}</span>
            </span>
            <Sparkles size={18} color="#FFE600" />
          </button>

          {/* Secondary Game Modes: 2 Dedicated Arcade Buttons (تک‌نفره & آنلاین) */}
          <div className="grid grid-cols-2 gap-2">
            {/* 1. Single Player Mode */}
            <button
              type="button"
              id="intro-single-player-btn"
              onClick={() => {
                sound.playClick();
                onOpenSinglePlayer();
              }}
              className="py-2.5 px-3 bg-[#241442] hover:bg-[#341861] text-white border-2 border-[#00F0FF] rounded-2xl font-black text-xs shadow-[2.5px_2.5px_0px_0px_#120524] active:translate-y-0.5 transition-all flex items-center justify-center gap-1.5 group"
            >
              <Mic size={16} className="text-[#00F0FF] group-hover:scale-110 transition-transform" />
              <span className="text-white group-hover:text-[#00F0FF]">
                {language === 'fa' ? 'تک‌نفره' : 'Single Player'}
              </span>
            </button>

            {/* 2. Online Multiplayer Mode */}
            <button
              type="button"
              id="intro-online-btn"
              onClick={() => {
                sound.playClick();
                onOpenOnline();
              }}
              className="py-2.5 px-3 bg-[#241442] hover:bg-[#341861] text-white border-2 border-[#FFE600] rounded-2xl font-black text-xs shadow-[2.5px_2.5px_0px_0px_#120524] active:translate-y-0.5 transition-all flex items-center justify-center gap-1.5 group"
            >
              <Globe size={16} className="text-[#FFE600] group-hover:scale-110 transition-transform" />
              <span className="text-white group-hover:text-[#FFE600]">
                {language === 'fa' ? 'آنلاین' : 'Online Room'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Install Prompt & Guide Modal */}
      <InstallPromptModal
        language={language}
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        deferredPrompt={deferredPrompt}
        onInstalled={() => setIsAppInstalled(true)}
      />

      {/* User Profile, Personal Records & Leaderboard Modal */}
      <UserProfileModal
        language={language}
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        currentUser={user}
        onAuthChange={(u) => setUser(u)}
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
        initialTab={profileInitialTab}
      />

      {/* Full 38+ Language Picker Modal */}
      <LanguagePickerModal
        isOpen={isLanguageModalOpen}
        onClose={() => setIsLanguageModalOpen(false)}
        selectedLanguage={language}
        onSelectLanguage={(lang) => {
          onLanguageChange(lang);
          setIsLanguageModalOpen(false);
        }}
        mode="single"
        title={language === 'fa' ? 'انتخاب زبان برنامه و بازی' : 'Select App & Game Language'}
        subtitle={language === 'fa' ? 'پشتیبانی از بیش از ۳۵ زبان دنیا' : 'Over 35 supported languages'}
        isRTL={language === 'fa' || language === 'ar'}
      />

      {/* Game Mode Selection Modal */}
      {isGameModeModalOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
          dir={isRTL ? 'rtl' : 'ltr'}
          onClick={() => setIsGameModeModalOpen(false)}
        >
          <div 
            className="w-full max-w-md bg-[#1d0d38] border-[3.5px] border-[#FFE600] rounded-3xl shadow-[0_0_30px_rgba(255,230,0,0.3)] overflow-hidden text-white flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#FF007F] via-[#7B2CBF] to-[#241442] p-4 flex items-center justify-between border-b-[3px] border-[#241442]">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-[#FFE600] text-[#1a0833] flex items-center justify-center font-black shadow-[2px_2px_0px_0px_#241442]">
                  <Gamepad2 size={20} />
                </div>
                <div className="text-start">
                  <h2 className="text-base sm:text-lg font-black tracking-tight">
                    {language === 'fa' ? 'نوع بازی را انتخاب کنید' : 'Choose Game Mode'}
                  </h2>
                  <p className="text-[11px] text-pink-200 font-bold">
                    {language === 'fa' ? 'حالت مسابقه مورد نظر خود را آغاز نمایید' : 'Select your preferred challenge mode'}
                  </p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => {
                  sound.playClick();
                  setIsGameModeModalOpen(false);
                }}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-transform active:scale-95"
              >
                <X size={18} />
              </button>
            </div>

            {/* Mode Cards */}
            <div className="p-3.5 space-y-2.5 max-h-[75vh] overflow-y-auto">
              
              {/* Option 1: Pass & Play / Local Party */}
              <div 
                onClick={() => {
                  sound.playStartGame();
                  setIsGameModeModalOpen(false);
                  onNext();
                }}
                className="p-3 bg-[#2a134f] hover:bg-[#341861] border-2 border-[#FFE600] rounded-2xl cursor-pointer transition-all active:scale-[0.98] shadow-[3px_3px_0px_0px_#241442] flex flex-col gap-2 group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-[#FFE600] text-[#1a0833] flex items-center justify-center font-black">
                      <Users size={18} />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-[#FFE600] group-hover:text-yellow-200">
                        {language === 'fa' ? '۱. بازی دورهمی حضوری (Pass & Play)' : '1. Local Party (Pass & Play)'}
                      </h3>
                      <span className="text-[10px] text-[#00F0FF] font-bold">
                        {language === 'fa' ? '۲ تا ۸ بازیکن • مسابقه با یک گوشی' : '2 to 8 players • One shared phone'}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-black bg-[#FFE600] text-[#1a0833] px-2.5 py-1 rounded-xl shadow-[1px_1px_0px_0px_#241442]">
                    {language === 'fa' ? 'شروع ➔' : 'Start ➔'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 font-medium leading-relaxed text-start">
                  {language === 'fa' 
                    ? 'گوشی بین تیم‌ها می‌چرخد! تایمر زنگ‌دار، چرخ شانس موضوعات و کارت‌های واژگان برای یک مسابقه دورهمی پرشور.'
                    : 'Pass the phone between teams! Buzzer timer, category wheel, and vocabulary cards for an energetic party.'}
                </p>
              </div>

              {/* Option 2: Single Player Flashcard & Voice Challenge */}
              <div 
                onClick={() => {
                  sound.playClick();
                  setIsGameModeModalOpen(false);
                  onOpenSinglePlayer();
                }}
                className="p-3 bg-[#2a134f] hover:bg-[#341861] border-2 border-[#FF007F] rounded-2xl cursor-pointer transition-all active:scale-[0.98] shadow-[3px_3px_0px_0px_#241442] flex flex-col gap-2 group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-[#FF007F] text-white flex items-center justify-center font-black">
                      <Mic size={18} />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-[#FF007F] group-hover:text-pink-300">
                        {language === 'fa' ? '۲. چالش تک‌نفره و سنجش تلفظ' : '2. Single-Player & Voice Challenge'}
                      </h3>
                      <span className="text-[10px] text-[#39FF14] font-bold">
                        {language === 'fa' ? 'تمرین گفتار با میکروفون • ثبت در لیدربرد' : 'Voice pronunciation • Leaderboard records'}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-black bg-[#FF007F] text-white px-2.5 py-1 rounded-xl shadow-[1px_1px_0px_0px_#241442]">
                    {language === 'fa' ? 'شروع ➔' : 'Start ➔'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 font-medium leading-relaxed text-start">
                  {language === 'fa' 
                    ? 'فلش‌کارت‌های تخصصی در بیش از ۳۸ زبان، تمرین با هوش مصنوعی و میکروفون و ثبت رکوردهای برتر در لیدربرد تک‌نفره.'
                    : 'Curated CEFR flashcards in 38+ languages, AI pronunciation score via mic, and top scores on the solo leaderboard.'}
                </p>
              </div>

              {/* Option 3: Online Multiplayer */}
              <div 
                onClick={() => {
                  sound.playClick();
                  setIsGameModeModalOpen(false);
                  onOpenOnline();
                }}
                className="p-3 bg-[#2a134f] hover:bg-[#341861] border-2 border-[#00F0FF] rounded-2xl cursor-pointer transition-all active:scale-[0.98] shadow-[3px_3px_0px_0px_#241442] flex flex-col gap-2 group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-[#00F0FF] text-[#1a0833] flex items-center justify-center font-black">
                      <Globe size={18} />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-[#00F0FF] group-hover:text-cyan-200">
                        {language === 'fa' ? '۳. بازی آنلاین چندنفره (از راه دور)' : '3. Online Multiplayer (Remote Rooms)'}
                      </h3>
                      <span className="text-[10px] text-purple-300 font-bold">
                        {language === 'fa' ? 'اتاق‌های مجازی • کد دعوت ۶ رقمی' : 'Virtual rooms • 6-digit invite code'}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-black bg-[#00F0FF] text-[#1a0833] px-2.5 py-1 rounded-xl shadow-[1px_1px_0px_0px_#241442]">
                    {language === 'fa' ? 'ورود ➔' : 'Join ➔'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 font-medium leading-relaxed text-start">
                  {language === 'fa' 
                    ? 'از هر فاصله‌ای با دوستان خود بازی کنید! ساخت اتاق اختصاصی یا ورود با کد دعوت جهت مسابقه آنلاین تیمی.'
                    : 'Play with friends from anywhere! Host a custom room or join via invite code for real-time multiplayer.'}
                </p>
              </div>

            </div>

            {/* Footer */}
            <div className="p-3 bg-[#17092c] border-t border-[#241442] text-center">
              <button
                type="button"
                onClick={() => setIsGameModeModalOpen(false)}
                className="text-xs font-bold text-slate-400 hover:text-white"
              >
                {language === 'fa' ? 'بستن پنجره' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Login Required Modal */}
      {isHistoryLoginModalOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
          dir={isRTL ? 'rtl' : 'ltr'}
          onClick={() => setIsHistoryLoginModalOpen(false)}
        >
          <div 
            className="w-full max-w-sm bg-[#1e0e38] border-[3.5px] border-[#FFE600] rounded-3xl shadow-[0_0_30px_rgba(255,230,0,0.3)] overflow-hidden text-white"
            onClick={e => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-[#FF007F] to-[#7B2CBF] p-4 text-center border-b-2 border-[#241442]">
              <div className="w-12 h-12 rounded-2xl bg-[#FFE600] text-[#1a0833] flex items-center justify-center mx-auto mb-2 shadow-[2px_2px_0px_0px_#241442]">
                <History size={24} />
              </div>
              <h3 className="text-base font-black">
                {language === 'fa' ? 'ورود به حساب برای مشاهده تاریخچه' : 'Sign in to access Game History'}
              </h3>
            </div>

            <div className="p-4 space-y-3 text-center">
              <p className="text-xs text-slate-300 font-medium leading-relaxed">
                {language === 'fa' 
                  ? 'سوابق مسابقات، امتیازات تیمی، کلمات یادگرفته‌شده و رکوردهای شما به صورت ابری ذخیره می‌شوند. برای مشاهده تاریخچه و ادامه، با حساب گوگل خود وارد شوید.'
                  : 'Your match logs, scores, learned vocabulary, and records are saved to the cloud. Please sign in with your Google account to access your history.'}
              </p>

              <button
                type="button"
                onClick={handleLoginForHistory}
                disabled={isAuthLoading}
                className="w-full py-3 bg-[#39FF14] hover:bg-[#32e012] text-[#1a0833] font-black text-sm rounded-xl border-2 border-[#241442] shadow-[3px_3px_0px_0px_#241442] active:translate-y-0.5 flex items-center justify-center gap-2"
              >
                <LogIn size={16} />
                <span>{isAuthLoading ? (language === 'fa' ? 'در حال اتصال...' : 'Connecting...') : (language === 'fa' ? 'ورود با حساب گوگل' : 'Sign in with Google')}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsHistoryLoginModalOpen(false)}
                className="w-full py-2 text-xs font-bold text-slate-400 hover:text-white"
              >
                {language === 'fa' ? 'انصراف' : 'Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IntroScreen;
