import React, { useState } from 'react';
import { 
  Language, 
  CEFRLevel, 
  SinglePlayerSettings, 
  SinglePlayerDisplayMode 
} from '../types';
import { SUPPORTED_LANGUAGES, CEFR_LEVELS } from '../constants';
import { FlagIcon } from './FlagIcon';
import { LanguagePickerModal } from './LanguagePickerModal';
import { sound } from '../soundManager';
import { tUI } from '../ui';
import { 
  X, 
  Play, 
  Headphones, 
  FileText, 
  Sparkles, 
  Clock, 
  Layers, 
  Volume2,
  Globe,
  Languages,
  ArrowRightLeft
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  language: Language;
  initialSettings: SinglePlayerSettings;
  onClose: () => void;
  onStart: (settings: SinglePlayerSettings) => void;
}

const SinglePlayerSetupModal: React.FC<Props> = ({
  isOpen,
  language,
  initialSettings,
  onClose,
  onStart
}) => {
  const t = tUI(language);
  const isRTL = language === 'fa' || language === 'ar';

  const [settings, setSettings] = useState<SinglePlayerSettings>(initialSettings);
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  if (!isOpen) return null;

  const currentLangInfo = SUPPORTED_LANGUAGES.find(l => l.code === settings.targetLanguage) || SUPPORTED_LANGUAGES[0];

  const handleStart = () => {
    sound.playStartGame();
    onStart(settings);
  };

  return (
    <>
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-sm animate-fade-in"
      dir={isRTL ? 'rtl' : 'ltr'}
      onClick={onClose}
    >
      <div 
        className="w-full max-w-sm max-h-[92dvh] flex flex-col bg-[#1e0e38] border-[3.5px] border-[#FFE600] rounded-3xl shadow-[0_0_30px_rgba(255,230,0,0.3)] overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#FF007F] to-[#7B2CBF] p-4 text-white flex items-center justify-between border-b-[3px] border-[#241442]">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#FFE600] text-[#1a0833] flex items-center justify-center shadow-[2px_2px_0px_0px_#241442]">
              <Sparkles size={20} />
            </div>
            <div>
              <h2 className="text-base font-black tracking-tight">{t.singlePlayer}</h2>
              <p className="text-[10.5px] text-pink-200 font-bold">{isRTL ? 'تنظیمات فلش‌کارت و چالش گفتار' : 'Flashcard & Voice Challenge Settings'}</p>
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

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 text-white">
          
          {/* Target Language Selection - Scalable Card & Picker */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-[#FFE600] flex items-center gap-1.5">
                <Globe size={14} />
                <span>{isRTL ? 'زبان مورد نظر برای تمرین:' : 'Target Practice Language:'}</span>
              </label>
              <span className="text-[10px] text-pink-300 font-bold">{SUPPORTED_LANGUAGES.length} {isRTL ? 'زبان موجود' : 'languages'}</span>
            </div>

            {/* Main Selected Language Button */}
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setIsPickerOpen(true);
              }}
              className="w-full p-2.5 rounded-2xl bg-gradient-to-r from-[#2c1352] to-[#3a186b] border-2 border-[#FFE600] text-white flex items-center justify-between shadow-[2px_2px_0px_0px_#241442] active:scale-98 transition-all group hover:border-white"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-black/30 flex items-center justify-center text-xl">
                  <FlagIcon language={settings.targetLanguage} size={24} />
                </div>
                <div className="text-start">
                  <div className="font-black text-sm text-white group-hover:text-[#FFE600] transition-colors">
                    {currentLangInfo.nativeName}
                  </div>
                  <div className="text-[10px] text-slate-300 font-bold">
                    {isRTL ? currentLangInfo.persianName : currentLangInfo.name} ({currentLangInfo.name})
                  </div>
                </div>
              </div>
              <div className="px-2.5 py-1 rounded-xl bg-[#FFE600] text-[#1a0833] font-black text-xs shadow-sm flex items-center gap-1">
                <span>{isRTL ? 'انتخاب از همه زبان‌ها ▾' : 'All 38+ Langs ▾'}</span>
              </div>
            </button>

            {/* Quick-Pick Popular Language Chips */}
            <div className="flex items-center gap-1 overflow-x-auto py-1 no-scrollbar">
              {(['en-US', 'nl', 'de', 'fr', 'es', 'it', 'fa', 'tr', 'ar', 'ru', 'zh', 'ja'] as Language[]).map(langCode => {
                const isSelected = settings.targetLanguage === langCode;
                const langInfo = SUPPORTED_LANGUAGES.find(l => l.code === langCode);
                return (
                  <button
                    key={langCode}
                    type="button"
                    onClick={() => {
                      sound.playToggle();
                      setSettings(s => ({ ...s, targetLanguage: langCode }));
                    }}
                    className={`px-2 py-1 rounded-xl border text-[11px] font-black shrink-0 flex items-center gap-1 transition-all ${
                      isSelected 
                        ? 'bg-[#FF007F] text-white border-white shadow-[1px_1px_0px_0px_#241442]' 
                        : 'bg-[#29134d] text-slate-300 border-[#241442] hover:bg-[#381a69]'
                    }`}
                  >
                    <FlagIcon language={langCode} size={14} />
                    <span>{langInfo?.nativeName.split(' ')[0] || langCode}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Display Mode: 4 Challenge Modes (Pronunciation, Translate to Target, Translate to Native, Audio Only) */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-[#00F0FF] flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Languages size={14} />
                <span>{isRTL ? 'سبک بازی و نوع تمرین:' : 'Challenge Mode:'}</span>
              </div>
              <span className="text-[10px] text-[#FFE600] font-black bg-[#140626] px-2 py-0.5 rounded-lg border border-[#FFE600]/30">
                {isRTL ? '۴ حالت تمرینی' : '4 Training Modes'}
              </span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {/* Mode 1: Pronunciation & Reading */}
              <button
                type="button"
                onClick={() => {
                  sound.playToggle();
                  setSettings(s => ({ ...s, displayMode: 'text_and_audio' }));
                }}
                className={`p-2.5 rounded-2xl border-2 flex flex-col items-center text-center gap-1 transition-all ${
                  settings.displayMode === 'text_and_audio'
                    ? 'bg-[#00F0FF] text-[#1a0833] border-white font-black shadow-[2px_2px_0px_0px_#241442]'
                    : 'bg-[#29134d] text-slate-200 border-[#241442] hover:bg-[#341864]'
                }`}
              >
                <FileText size={18} />
                <span className="text-xs font-black">{isRTL ? '🗣️ روخوانی و تلفظ' : '🗣️ Reading & Speech'}</span>
                <span className="text-[9.5px] opacity-85 leading-tight">
                  {isRTL ? 'دیدن متن اصلی + تمرین تلفظ روان' : 'See foreign text + practice speech'}
                </span>
              </button>

              {/* Mode 2: Translate to Target Language */}
              <button
                type="button"
                onClick={() => {
                  sound.playToggle();
                  setSettings(s => ({ ...s, displayMode: 'translate_to_target' }));
                }}
                className={`p-2.5 rounded-2xl border-2 flex flex-col items-center text-center gap-1 transition-all ${
                  settings.displayMode === 'translate_to_target'
                    ? 'bg-[#39FF14] text-[#1a0833] border-white font-black shadow-[2px_2px_0px_0px_#241442]'
                    : 'bg-[#29134d] text-slate-200 border-[#241442] hover:bg-[#341864]'
                }`}
              >
                <Languages size={18} />
                <span className="text-xs font-black">{isRTL ? '🔄 ترجمه به زبان هدف' : '🔄 To Target Lang'}</span>
                <span className="text-[9.5px] opacity-85 leading-tight">
                  {isRTL ? 'دیدن جمله فارسی ➔ ترجمه به زبان اصلی' : 'See native sentence ➔ speak target'}
                </span>
              </button>

              {/* Mode 3: Translate to Native (Reverse Translation) */}
              <button
                type="button"
                onClick={() => {
                  sound.playToggle();
                  setSettings(s => ({ ...s, displayMode: 'translate_to_native' }));
                }}
                className={`p-2.5 rounded-2xl border-2 flex flex-col items-center text-center gap-1 transition-all ${
                  settings.displayMode === 'translate_to_native'
                    ? 'bg-[#FFE600] text-[#1a0833] border-white font-black shadow-[2px_2px_0px_0px_#241442]'
                    : 'bg-[#29134d] text-slate-200 border-[#241442] hover:bg-[#341864]'
                }`}
              >
                <ArrowRightLeft size={18} />
                <span className="text-xs font-black">{isRTL ? '🔁 ترجمه معکوس به فارسی' : '🔁 To Native Lang'}</span>
                <span className="text-[9.5px] opacity-85 leading-tight">
                  {isRTL ? 'دیدن یا شنیدن جمله اصلی ➔ ترجمه فارسی' : 'See foreign sentence ➔ translate to native'}
                </span>
              </button>

              {/* Mode 4: Audio-Only Listening Challenge */}
              <button
                type="button"
                onClick={() => {
                  sound.playToggle();
                  setSettings(s => ({ ...s, displayMode: 'audio_only' }));
                }}
                className={`p-2.5 rounded-2xl border-2 flex flex-col items-center text-center gap-1 transition-all ${
                  settings.displayMode === 'audio_only'
                    ? 'bg-[#FF007F] text-white border-white font-black shadow-[2px_2px_0px_0px_#241442]'
                    : 'bg-[#29134d] text-slate-200 border-[#241442] hover:bg-[#341864]'
                }`}
              >
                <Headphones size={18} />
                <span className="text-xs font-black">{isRTL ? '🎧 چالش شنیداری' : '🎧 Listening Test'}</span>
                <span className="text-[9.5px] opacity-85 leading-tight">
                  {isRTL ? 'فقط شنیدن تلفظ بدون متن' : 'Audio only without text'}
                </span>
              </button>
            </div>
          </div>

          {/* CEFR Level Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-[#39FF14] flex items-center gap-1.5">
              <Layers size={14} />
              <span>{isRTL ? 'سطح تسلط (CEFR):' : 'Proficiency Level:'}</span>
            </label>
            <div className="grid grid-cols-5 gap-1 text-center">
              {(['A1', 'A2', 'B1', 'B2', 'all'] as CEFRLevel[]).map(lvl => {
                const isSelected = settings.cefrLevel === lvl;
                return (
                  <button
                    key={lvl}
                    onClick={() => {
                      sound.playToggle();
                      setSettings(s => ({ ...s, cefrLevel: lvl }));
                    }}
                    className={`py-1.5 rounded-xl border-2 font-black text-xs transition-all ${
                      isSelected 
                        ? 'bg-[#39FF14] text-[#1a0833] border-white shadow-[2px_2px_0px_0px_#241442]' 
                        : 'bg-[#29134d] border-[#241442] text-slate-300'
                    }`}
                  >
                    {lvl === 'all' ? (isRTL ? 'همه' : 'All') : lvl}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Number of Cards */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-white flex items-center gap-1.5">
              <Clock size={14} className="text-[#FFE600]" />
              <span>{isRTL ? 'تعداد کارت‌ها:' : 'Number of Cards:'}</span>
            </label>
            <div className="grid grid-cols-4 gap-1.5 text-center">
              {[5, 10, 15, 20].map(cnt => {
                const isSelected = settings.questionCount === cnt;
                return (
                  <button
                    key={cnt}
                    onClick={() => {
                      sound.playToggle();
                      setSettings(s => ({ ...s, questionCount: cnt }));
                    }}
                    className={`py-1.5 rounded-xl border-2 font-black text-xs transition-all ${
                      isSelected 
                        ? 'bg-[#FFE600] text-[#1a0833] border-white shadow-[2px_2px_0px_0px_#241442]' 
                        : 'bg-[#29134d] border-[#241442] text-slate-300'
                    }`}
                  >
                    {cnt} {isRTL ? 'کارت' : 'cards'}
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* Start Button */}
        <div className="p-3.5 bg-[#241442] border-t-2 border-[#241442]">
          <button
            onClick={handleStart}
            className="pixel-btn pixel-btn-pink w-full py-3 text-base font-display uppercase tracking-wider flex items-center justify-center gap-2"
          >
            <Play size={18} fill="#FFFFFF" />
            <span>{isRTL ? 'شروع تمرین هوشمند' : 'Start Challenge'}</span>
          </button>
        </div>

      </div>
    </div>

    {/* Full Searchable Language Picker Modal */}
    <LanguagePickerModal
      isOpen={isPickerOpen}
      onClose={() => setIsPickerOpen(false)}
      selectedLanguage={settings.targetLanguage}
      onSelectLanguage={(lang) => {
        setSettings(s => ({ ...s, targetLanguage: lang }));
      }}
      mode="single"
      title={isRTL ? 'انتخاب زبان هدف تمرین' : 'Select Target Practice Language'}
      subtitle={isRTL ? 'بیش از ۳۵ زبان زنده دنیا' : 'Over 35 supported languages'}
      isRTL={isRTL}
    />
    </>
  );
};

export default SinglePlayerSetupModal;
