import React, { useState, useMemo } from 'react';
import { GameSettings, Language, CEFRLevel } from '../types';
import { SUPPORTED_LANGUAGES, CEFR_LEVELS } from '../constants';
import { NATIVE_LANGUAGE_NAMES } from '../translations';
import { FlagIcon } from './FlagIcon';
import { LanguagePickerModal } from './LanguagePickerModal';
import { sound } from '../soundManager';
import { 
  Globe, 
  Award, 
  BookOpen, 
  Check, 
  Sparkles,
  Search,
  X,
  Plus
} from 'lucide-react';

interface Props {
  settings: GameSettings;
  onSave: (s: GameSettings) => void;
  defaultOpenSection?: 'target' | 'cefr' | 'native' | null;
}

export const LanguageAndCefrDropdowns: React.FC<Props> = ({
  settings,
  onSave,
}) => {
  const isRTL = settings.language === 'fa' || settings.language === 'ar';
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [pickerMode, setPickerMode] = useState<'target' | 'native' | null>(null);

  const nativeLang = settings.nativeLanguage || settings.language || 'fa';
  const targetLangs = settings.targetLanguages && settings.targetLanguages.length > 0
    ? settings.targetLanguages
    : ['nl', 'en-US'];
  const currentCefr = settings.cefrLevel || 'all';

  const nativeLangInfo = SUPPORTED_LANGUAGES.find(l => l.code === nativeLang) || SUPPORTED_LANGUAGES[0];
  const activeCefrInfo = CEFR_LEVELS.find(l => l.id === currentCefr) || CEFR_LEVELS[CEFR_LEVELS.length - 1];

  // In-place search filtering for languages
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return SUPPORTED_LANGUAGES.filter(lang => 
      lang.name.toLowerCase().includes(q) ||
      lang.nativeName.toLowerCase().includes(q) ||
      lang.persianName.toLowerCase().includes(q) ||
      lang.code.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [searchQuery]);

  const setNativeLang = (lang: Language) => {
    sound.playToggle();
    onSave({
      ...settings,
      language: lang,
      nativeLanguage: lang
    });
  };

  const addTargetLang = (lang: Language) => {
    sound.playPowerUp();
    if (!targetLangs.includes(lang)) {
      onSave({
        ...settings,
        targetLanguages: [...targetLangs, lang]
      });
    }
    setSearchQuery('');
    setIsSearchFocused(false);
  };

  const removeTargetLang = (lang: Language) => {
    sound.playToggle();
    if (targetLangs.length > 1) {
      onSave({
        ...settings,
        targetLanguages: targetLangs.filter(l => l !== lang)
      });
    }
  };

  const selectCefrLevel = (level: CEFRLevel) => {
    sound.playToggle();
    onSave({
      ...settings,
      cefrLevel: level
    });
  };

  return (
    <div className="space-y-3 select-none" dir={isRTL ? 'rtl' : 'ltr'}>
      
      {/* 1. TARGET LANGUAGES: In-Place Search & Tagged Chips (No Dropdown, No Clutter) */}
      <div className="bg-white border-[2.5px] border-[#120524] shadow-[3px_3px_0px_0px_#120524] rounded-2xl p-3 sm:p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-[#39FF14] border-2 border-[#120524] flex items-center justify-center text-[#120524] shrink-0 shadow-[1px_1px_0px_0px_#120524]">
              <BookOpen size={15} />
            </div>
            <div>
              <span className="text-xs sm:text-sm font-black text-[#120524] block leading-tight">
                {isRTL ? 'زبان‌های هدف مسابقه (در حال یادگیری)' : 'Target Languages (Learning)'}
              </span>
              <span className="text-[10px] text-slate-500 font-bold block">
                {isRTL ? 'کلمات کارت‌ها به این زبان‌ها نمایش داده می‌شوند' : 'Cards will test words in these languages'}
              </span>
            </div>
          </div>

          {/* 38 Languages Modal Opener */}
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setPickerMode('target');
            }}
            className="px-2 py-1 rounded-xl bg-[#241442] hover:bg-[#341b5e] text-[#FFE600] border-2 border-[#120524] text-[10px] font-black shrink-0 flex items-center gap-1 shadow-[1px_1px_0px_0px_#120524] active:scale-95 transition-all"
            title="فهرست کامل ۳۸ زبان"
          >
            <Globe size={12} />
            <span>{isRTL ? '۳۸ زبان ▾' : 'All 38 ▾'}</span>
          </button>
        </div>

        {/* Active Language Tags (جلوش تگ بشه) */}
        <div>
          <div className="flex flex-wrap gap-1.5 items-center">
            {targetLangs.map(code => {
              const lang = SUPPORTED_LANGUAGES.find(l => l.code === code);
              return (
                <div 
                  key={code}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#FFE600] border-2 border-[#120524] text-[#120524] font-black text-xs shadow-[2px_2px_0px_0px_#120524] animate-fadeIn transition-transform"
                >
                  <FlagIcon language={code} size={16} />
                  <span>{lang?.nativeName || code}</span>
                  <span className="text-[9px] opacity-75 font-mono uppercase bg-black/10 px-1 rounded">
                    {code}
                  </span>
                  {targetLangs.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeTargetLang(code)}
                      className="w-4 h-4 rounded-full bg-[#120524]/20 hover:bg-rose-500 hover:text-white flex items-center justify-center text-[10px] ml-0.5 transition-colors cursor-pointer"
                      title={isRTL ? 'حذف این زبان' : 'Remove language'}
                    >
                      <X size={10} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* In-Place Search Box for Fast Tagging */}
        <div className="relative">
          <div className="flex items-center gap-2 bg-[#f8fafc] border-2 border-[#120524] rounded-xl px-2.5 py-1.5 shadow-[1.5px_1.5px_0px_0px_#120524] focus-within:border-[#7B2CBF] focus-within:bg-white transition-all">
            <Search size={14} className="text-slate-500 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              placeholder={isRTL ? 'جستجوی زبان جدید برای تگ شدن (مثلاً انگلیسی، فرانسوی...)' : 'Search language to tag (e.g. Spanish, German)...'}
              className="w-full bg-transparent text-xs font-bold text-[#120524] placeholder-slate-400 outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-slate-400 hover:text-slate-600 p-0.5"
              >
                <X size={12} />
              </button>
            )}
          </div>

          {/* Autocomplete Search Dropdown */}
          {searchQuery.trim().length > 0 && (
            <div className="absolute top-full mt-1.5 left-0 right-0 bg-white border-2 border-[#120524] rounded-xl shadow-[3px_3px_0px_0px_#120524] z-30 overflow-hidden divide-y divide-slate-100 max-h-48 overflow-y-auto">
              {searchResults.length === 0 ? (
                <div className="p-2.5 text-center text-xs font-bold text-slate-500">
                  {isRTL ? 'زبان مورد نظر پیدا نشد. برای دیدن همه ۳۸ زبان دکمه بالا را بزنید.' : 'No matching language found.'}
                </div>
              ) : (
                searchResults.map(lang => {
                  const isAlreadyAdded = targetLangs.includes(lang.code);
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => addTargetLang(lang.code)}
                      disabled={isAlreadyAdded}
                      className={`w-full p-2 flex items-center justify-between text-start text-xs font-bold transition-colors ${
                        isAlreadyAdded 
                          ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          : 'hover:bg-[#FFE600]/30 active:bg-[#FFE600] text-[#120524]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <FlagIcon language={lang.code} size={16} />
                        <span className="font-black">{lang.nativeName}</span>
                        <span className="text-[10px] text-slate-500 font-medium">({lang.name} • {lang.persianName})</span>
                      </div>
                      <span className="text-[10px] px-1.5 py-0.5 rounded font-black border border-[#120524]/20">
                        {isAlreadyAdded ? (isRTL ? 'تگ شده ✓' : 'Added ✓') : (isRTL ? '+ افزودن' : '+ Add')}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>

      {/* 2. CEFR LEVEL SELECTOR: Direct Horizontal Row of Pills (No Accordion Dropdown) */}
      <div className="bg-white border-[2.5px] border-[#120524] shadow-[3px_3px_0px_0px_#120524] rounded-2xl p-3 sm:p-3.5 space-y-2">
        <button
          type="button"
          onClick={() => sound.playClick()}
          className="w-full flex items-center justify-between gap-2 text-right cursor-default"
          aria-label={isRTL ? 'سطح دشواری و تسلط (CEFR)' : 'Proficiency Level (CEFR)'}
        >
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-[#00F0FF] border-2 border-[#120524] flex items-center justify-center text-[#120524] shrink-0 shadow-[1px_1px_0px_0px_#120524]">
              <Award size={15} />
            </div>
            <div>
              <span className="text-xs sm:text-sm font-black text-[#120524] block leading-tight">
                {isRTL ? 'سطح دشواری و تسلط (CEFR)' : 'Proficiency Level (CEFR)'}
              </span>
              <span className="text-[10px] text-slate-500 font-bold block truncate">
                {activeCefrInfo?.name[settings.language] || activeCefrInfo?.name.en}
              </span>
            </div>
          </div>

          <span className="text-[10px] bg-[#00F0FF] text-[#120524] px-2 py-0.5 border-2 border-[#120524] rounded-lg font-black shadow-[1px_1px_0px_0px_#120524]">
            {activeCefrInfo?.badge}
          </span>
        </button>

        {/* Directly visible CEFR Pills */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pt-1">
          {CEFR_LEVELS.map(level => {
            const isSelected = currentCefr === level.id;
            const levelName = level.name[settings.language] || level.name.en || level.id;

            return (
              <button
                key={level.id}
                type="button"
                onClick={() => selectCefrLevel(level.id)}
                className={`py-2 px-1 rounded-xl border-2 border-[#120524] flex flex-col items-center justify-center transition-all touch-manipulation active:scale-95 ${
                  isSelected
                    ? 'bg-[#00F0FF] text-[#120524] shadow-[2px_2px_0px_0px_#120524] -translate-y-0.5 font-black'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold'
                }`}
              >
                <span className="font-black text-xs leading-none mb-0.5">{level.code}</span>
                <span className="text-[9px] leading-tight truncate max-w-[95%] opacity-90">{levelName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. NATIVE LANGUAGE: Compact Card with Direct Tap */}
      <div className="bg-white border-[2.5px] border-[#120524] shadow-[3px_3px_0px_0px_#120524] rounded-2xl p-2.5 sm:p-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-xl bg-[#FF007F] border-2 border-[#120524] flex items-center justify-center text-white shrink-0 shadow-[1px_1px_0px_0px_#120524]">
            <Globe size={15} />
          </div>
          <div className="truncate">
            <span className="text-xs sm:text-sm font-black text-[#120524] block leading-tight">
              {isRTL ? 'زبان مادری و راهنما (Native Language)' : 'Native / Support Language'}
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <FlagIcon language={nativeLang} size={14} />
              <span className="text-[10px] text-slate-600 font-black truncate">
                {nativeLangInfo.nativeName} ({NATIVE_LANGUAGE_NAMES[nativeLang] || nativeLang})
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setPickerMode('native');
          }}
          className="px-2.5 py-1.5 rounded-xl bg-[#FF007F] text-white text-xs font-black border-2 border-[#120524] shadow-[1.5px_1.5px_0px_0px_#120524] hover:bg-[#ff1a8c] active:scale-95 shrink-0"
        >
          {isRTL ? 'تغییر زبان ▾' : 'Change ▾'}
        </button>
      </div>

      {/* Language Picker Full Modal (If user wants to browse by region) */}
      {pickerMode && (
        <LanguagePickerModal
          isOpen={true}
          onClose={() => setPickerMode(null)}
          onSelectLanguage={(lang) => {
            if (pickerMode === 'target') {
              addTargetLang(lang);
            } else {
              setNativeLang(lang);
            }
          }}
          selectedLanguage={pickerMode === 'native' ? nativeLang : undefined}
          multiSelect={pickerMode === 'target'}
          selectedLanguages={pickerMode === 'target' ? targetLangs : undefined}
          onSelectMultipleLanguages={pickerMode === 'target' ? (langs) => onSave({ ...settings, targetLanguages: langs }) : undefined}
          title={pickerMode === 'target' 
            ? (isRTL ? 'انتخاب زبان‌های هدف مسابقه' : 'Select Target Languages')
            : (isRTL ? 'انتخاب زبان مادری و راهنما' : 'Select Native Language')}
          currentAppLanguage={settings.language}
        />
      )}

    </div>
  );
};

