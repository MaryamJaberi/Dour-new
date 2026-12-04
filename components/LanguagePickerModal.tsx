import React, { useState, useMemo } from 'react';
import { Search, X, Check, Globe, Sparkles } from 'lucide-react';
import { Language } from '../types';
import { SUPPORTED_LANGUAGES, LanguageInfo, LanguageRegion } from '../constants';
import { FlagIcon } from './FlagIcon';
import { sound } from '../soundManager';

const DEFAULT_SELECTED_LANGUAGES: Language[] = [];

interface LanguagePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedLanguage?: Language;
  selectedLanguages?: Language[];
  onSelectLanguage?: (lang: Language) => void;
  onSelectLanguages?: (langs: Language[]) => void;
  mode?: 'single' | 'multi';
  title?: string;
  subtitle?: string;
  isRTL?: boolean;
}

export const LanguagePickerModal: React.FC<LanguagePickerModalProps> = ({
  isOpen,
  onClose,
  selectedLanguage,
  selectedLanguages = DEFAULT_SELECTED_LANGUAGES,
  onSelectLanguage,
  onSelectLanguages,
  mode = 'single',
  title,
  subtitle,
  isRTL = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeRegion, setActiveRegion] = useState<LanguageRegion | 'all'>('all');
  const [tempMultiSelected, setTempMultiSelected] = useState<Language[]>(selectedLanguages);

  // Synchronize when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setTempMultiSelected(selectedLanguages || DEFAULT_SELECTED_LANGUAGES);
      setSearchQuery('');
    }
  }, [isOpen]);

  const regionTabs: { id: LanguageRegion | 'all'; labelFa: string; labelEn: string; icon: string }[] = [
    { id: 'all', labelFa: 'همه زبان‌ها', labelEn: 'All', icon: '🌍' },
    { id: 'popular', labelFa: 'پرطرفدار', labelEn: 'Popular', icon: '🌟' },
    { id: 'middle_east', labelFa: 'خاورمیانه', labelEn: 'Middle East', icon: '🕌' },
    { id: 'europe', labelFa: 'اروپا', labelEn: 'Europe', icon: '🏛️' },
    { id: 'asia', labelFa: 'آسیا', labelEn: 'Asia', icon: '⛩️' },
    { id: 'americas', labelFa: 'آمریکا', labelEn: 'Americas', icon: '🌎' },
  ];

  const filteredLanguages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SUPPORTED_LANGUAGES.filter(lang => {
      // Region filter
      if (activeRegion !== 'all') {
        if (activeRegion === 'popular') {
          if (!lang.popular) return false;
        } else if (lang.region !== activeRegion) {
          return false;
        }
      }

      // Search filter
      if (!q) return true;
      const inPersian = lang.persianName.toLowerCase().includes(q);
      const inName = lang.name.toLowerCase().includes(q);
      const inNative = lang.nativeName.toLowerCase().includes(q);
      const inCode = lang.code.toLowerCase().includes(q);
      return inPersian || inName || inNative || inCode;
    });
  }, [searchQuery, activeRegion]);

  if (!isOpen) return null;

  const handleSingleSelect = (code: Language) => {
    sound.playClick();
    if (onSelectLanguage) {
      onSelectLanguage(code);
    }
    onClose();
  };

  const handleToggleMulti = (code: Language) => {
    sound.playToggle();
    setTempMultiSelected(prev => {
      if (prev.includes(code)) {
        // Prevent deselecting the last language
        if (prev.length <= 1) return prev;
        return prev.filter(c => c !== code);
      } else {
        return [...prev, code];
      }
    });
  };

  const handleConfirmMulti = () => {
    sound.playClick();
    if (onSelectLanguages) {
      onSelectLanguages(tempMultiSelected);
    }
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/75 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div 
        className="bg-[#241442] border-[3px] border-[#39FF14] rounded-3xl w-full max-w-lg max-h-[90vh] flex flex-col shadow-[6px_6px_0px_0px_#1a0833] overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-[#7B2CBF] via-[#FF007F] to-[#FF2E93] p-3.5 sm:p-4 text-white flex items-center justify-between border-b-2 border-[#1a0833] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#FFE600] border-2 border-[#241442] text-[#1a0833] flex items-center justify-center shadow-[2px_2px_0px_0px_#241442]">
              <Globe size={22} />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black tracking-tight leading-tight">
                {title || (isRTL ? 'انتخاب زبان' : 'Select Language')}
              </h2>
              <p className="text-[11px] text-pink-100 font-bold">
                {subtitle || (isRTL ? `${SUPPORTED_LANGUAGES.length} زبان زنده دنیا` : `${SUPPORTED_LANGUAGES.length} supported languages`)}
              </p>
            </div>
          </div>
          <button 
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-xl bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-transform active:scale-90"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search & Region Filter Bar */}
        <div className="p-3 bg-[#1e0f37] border-b-2 border-[#1a0833] space-y-2 shrink-0">
          {/* Search Box */}
          <div className="relative">
            <div className={`absolute top-1/2 -translate-y-1/2 ${isRTL ? 'right-3' : 'left-3'} text-[#FFE600] pointer-events-none`}>
              <Search size={16} />
            </div>
            <input 
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={isRTL ? 'جستجوی نام زبان (فارسی، انگلیسی، بومی)...' : 'Search language (e.g. Spanish, فارسی, Français)...'}
              className={`w-full py-2 bg-[#2d1752] text-white placeholder:text-slate-400 font-bold text-xs rounded-xl border-2 border-[#FFE600]/40 focus:border-[#FFE600] focus:outline-none transition-colors ${
                isRTL ? 'pr-9 pl-8' : 'pl-9 pr-8'
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className={`absolute top-1/2 -translate-y-1/2 ${isRTL ? 'left-2.5' : 'right-2.5'} text-slate-400 hover:text-white`}
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Region Tabs (Horizontal Scrollable) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
            {regionTabs.map(tab => {
              const isActive = activeRegion === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    sound.playToggle();
                    setActiveRegion(tab.id);
                  }}
                  className={`px-2.5 py-1 rounded-xl font-black text-[11px] whitespace-nowrap transition-all border shrink-0 flex items-center gap-1 ${
                    isActive
                      ? 'bg-[#39FF14] text-[#1a0833] border-white shadow-[2px_2px_0px_0px_#1a0833]'
                      : 'bg-[#2d1752] text-slate-300 border-[#FFE600]/20 hover:bg-[#391d69]'
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span>{isRTL ? tab.labelFa : tab.labelEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Language Grid (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5 min-h-0 overscroll-contain">
          {filteredLanguages.length === 0 ? (
            <div className="text-center py-8 text-slate-400 space-y-2">
              <Globe size={32} className="mx-auto text-slate-500" />
              <p className="font-bold text-xs">
                {isRTL ? 'هیچ زبانی با این عبارت پیدا نشد.' : 'No languages found matching your query.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveRegion('all');
                }}
                className="px-3 py-1 bg-[#FF007F] text-white text-xs font-black rounded-lg"
              >
                {isRTL ? 'نمایش همه زبان‌ها' : 'Show all languages'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5" dir="ltr">
              {filteredLanguages.map(lang => {
                const isSelected = mode === 'single' 
                  ? selectedLanguage === lang.code 
                  : tempMultiSelected.includes(lang.code);

                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => {
                      if (mode === 'single') {
                        handleSingleSelect(lang.code);
                      } else {
                        handleToggleMulti(lang.code);
                      }
                    }}
                    className={`p-2 rounded-2xl border-2 transition-all flex items-center justify-between text-start active:scale-98 relative group ${
                      isSelected
                        ? 'bg-gradient-to-r from-[#FFE600] to-[#FFF033] text-[#1a0833] border-white shadow-[3px_3px_0px_0px_#1a0833]'
                        : 'bg-[#2e1754] text-white border-[#FFE600]/15 hover:bg-[#3b1d6b] hover:border-[#FFE600]/40'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-black/20 flex items-center justify-center shrink-0 border border-white/10">
                        <FlagIcon language={lang.code} size={22} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className={`font-black text-xs truncate ${isSelected ? 'text-[#1a0833]' : 'text-white'}`}>
                            {lang.nativeName}
                          </span>
                          {lang.popular && (
                            <span className="text-[9px] px-1 rounded bg-[#FF007F] text-white font-black leading-tight">
                              ★
                            </span>
                          )}
                        </div>
                        <p className={`text-[10px] truncate ${isSelected ? 'text-slate-800 font-bold' : 'text-slate-400 font-medium'}`}>
                          {lang.name} • {lang.persianName}
                        </p>
                      </div>
                    </div>

                    {/* Indicator */}
                    <div className="shrink-0 ml-2">
                      {isSelected ? (
                        <div className="w-5 h-5 rounded-full bg-[#1a0833] text-[#39FF14] flex items-center justify-center shadow-sm">
                          <Check size={12} strokeWidth={3.5} />
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-white/20 group-hover:border-white/40" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Footer (for multi-select or quick stats) */}
        {mode === 'multi' ? (
          <div className="p-3 bg-[#1e0f37] border-t-2 border-[#1a0833] flex items-center justify-between gap-3 shrink-0">
            <div className="text-white text-xs font-black flex items-center gap-1.5">
              <Sparkles size={16} className="text-[#FFE600]" />
              <span>
                {isRTL 
                  ? `${tempMultiSelected.length} زبان انتخاب شده` 
                  : `${tempMultiSelected.length} languages selected`}
              </span>
            </div>
            <button
              type="button"
              onClick={handleConfirmMulti}
              className="px-5 py-2 bg-[#39FF14] hover:bg-[#32e012] text-[#1a0833] font-black text-xs uppercase tracking-wider rounded-xl border-2 border-[#1a0833] shadow-[2px_2px_0px_0px_#1a0833] active:scale-95 flex items-center gap-1.5"
            >
              <Check size={15} strokeWidth={3} />
              <span>{isRTL ? 'تایید و ذخیره زبان‌ها' : 'Apply Languages'}</span>
            </button>
          </div>
        ) : (
          <div className="p-2.5 bg-[#1e0f37] border-t-2 border-[#1a0833] flex items-center justify-between text-[11px] text-slate-400 px-4 shrink-0">
            <span>{isRTL ? 'برای انتخاب کافیست روی هر زبان ضربه بزنید' : 'Tap any language to select instantly'}</span>
            <span className="text-[#FFE600] font-black">{SUPPORTED_LANGUAGES.length} {isRTL ? 'زبان' : 'languages'}</span>
          </div>
        )}
      </div>
    </div>
  );
};
