import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { GameSettings, GameStatus, GameHistoryEntry, Team, Player, TeamColor, GameMode, WordDifficulty, SessionWordItem } from './types';
import { WORD_BANK } from './words';
import { TRANSLATIONS } from './translations';
import { formatTemplate, isRTLLanguage, syncDocumentLanguage } from './i18n';
import { dbRepo, getDailyChallengeForDate } from './database';
import IntroScreen from './screens/IntroScreen';
import SetupScreen from './screens/SetupScreen';
import CategoryScreen from './screens/CategoryScreen';
import PlayerNameScreen from './screens/PlayerNameScreen';
import SeatingConfirmScreen from './screens/SeatingConfirmScreen';
import GameplayScreen from './screens/GameplayScreen';
import HistoryScreen from './screens/HistoryScreen';
import HelpScreen from './screens/HelpScreen';
import { sound } from './soundManager';
import { getCloudUser, onCloudUserChanged, syncSettingsToCloud } from './firebase';

const DEFAULT_SETTINGS: GameSettings = {
  playerCount: 4,
  roundsCount: 3,
  roundDuration: 90,
  difficulty: 'easy',
  selectedCategories: ["CAT_OBJECTS", "CAT_ANIMALS", "CAT_FOOD"],
  selectedCustomPackIds: [],
  playerNames: Array(8).fill(''),
  language: 'fa',
  passPhoneScreenEnabled: false,
  soundEnabled: true,
  sfxEnabled: true,
  bgmEnabled: true
};

// Choices that must not change while a game is running, whatever happens to the saved settings
const freezeGameSettings = (s: GameSettings): Partial<GameSettings> => ({
  playerCount: s.playerCount,
  roundsCount: s.roundsCount,
  roundDuration: s.roundDuration,
  difficulty: s.difficulty,
  selectedCategories: s.selectedCategories,
  selectedCustomPackIds: s.selectedCustomPackIds,
  playerNames: s.playerNames,
  language: s.language,
  passPhoneScreenEnabled: s.passPhoneScreenEnabled
});

const App: React.FC = () => {
  // A game that was still running when the page was closed or refreshed
  const [restored] = useState(() => dbRepo.getActiveGame());

  const [currentScreen, setCurrentScreen] = useState<'INTRO' | 'SETUP' | 'CATEGORIES' | 'PLAYERS' | 'SEATING_CONFIRM' | 'GAME' | 'HISTORY' | 'HELP'>(restored ? 'GAME' : 'INTRO');
  const [prevScreen, setPrevScreen] = useState<'INTRO' | 'SETUP' | 'CATEGORIES' | 'PLAYERS' | 'SEATING_CONFIRM' | 'GAME' | 'HISTORY' | 'HELP'>('INTRO');
  const [activeHelpSection, setActiveHelpSection] = useState<string>('intro');
  const [savedSettings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  // Values for this game only (daily challenge, running game); never written to the saved settings
  const [gameOverrides, setGameOverrides] = useState<Partial<GameSettings> | null>(restored?.overrides ?? null);
  const settings = useMemo<GameSettings>(
    () => (gameOverrides ? { ...savedSettings, ...gameOverrides } : savedSettings),
    [savedSettings, gameOverrides]
  );
  const [history, setHistory] = useState<GameHistoryEntry[]>([]);
  const [activeMode, setActiveMode] = useState<GameMode>(restored?.mode ?? 'classic');
  const [activeDailyDateKey, setActiveDailyDateKey] = useState<string | undefined>(restored?.dailyDateKey);

  // Gameplay State
  const [gameStatus, setGameStatus] = useState<GameStatus>(() =>
    !restored ? GameStatus.Setup : restored.status === GameStatus.ActiveTurn ? GameStatus.Paused : restored.status
  );
  const [teams, setTeams] = useState<Team[]>(restored?.teams ?? []);
  const [players, setPlayers] = useState<Player[]>(restored?.players ?? []);
  const [currentRound, setCurrentRound] = useState(restored?.currentRound ?? 1);
  const [activePlayerIndex, setActivePlayerIndex] = useState(restored?.activePlayerIndex ?? 0);
  const [roundTimer, setRoundTimer] = useState(restored?.roundTimer ?? 0);
  const [wordsSwapped, setWordsSwapped] = useState(restored?.wordsSwapped ?? 0);

  // SESSION WORD POOL (supports built-in + custom word packs + anti-repeat memory)
  const [sessionWords, setSessionWords] = useState<SessionWordItem[]>(restored?.sessionWords ?? []);
  const [poolPointer, setPoolPointer] = useState(restored?.poolPointer ?? 0);
  const [currentWord, setCurrentWord] = useState(restored?.currentWord ?? '');
  const [currentWordId, setCurrentWordId] = useState(restored?.currentWordId ?? '');
  const [currentWordDifficulty, setCurrentWordDifficulty] = useState<WordDifficulty>(restored?.currentWordDifficulty ?? 'easy');
  const [swapCooldown, setSwapCooldown] = useState(restored?.swapCooldown ?? 20000);
  const [isPoolExhausted, setIsPoolExhausted] = useState(false);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const storedSettings = localStorage.getItem('dor_settings');
    if (storedSettings) {
      try {
        const parsed = JSON.parse(storedSettings) || {};
        if (parsed.language === 'en-US') parsed.language = 'en';
        if (!(parsed.language in TRANSLATIONS)) delete parsed.language;
        setSettings(prev => ({ ...prev, ...parsed }));
      } catch {
        // Fallback
      }
    }
    setHistory(dbRepo.getHistory());
  }, []);

  // Sync HTML document lang & dir whenever language changes
  useEffect(() => {
    syncDocumentLanguage(settings.language);
  }, [settings.language]);

  // Subscribe once to Firebase Auth & hydrate/sync cloud database cleanly
  useEffect(() => {
    const unsubscribe = onCloudUserChanged(async (user) => {
      if (user) {
        try {
          const { cloudSettings, localReplaced } = await dbRepo.syncWithCloud(user.uid);
          if (localReplaced) {
            // Another account used this device: do not carry over its names and choices
            setSettings(prev => ({ ...DEFAULT_SETTINGS, language: prev.language, ...dbRepo.getSettings() }));
          }
          if (cloudSettings && cloudSettings.language in TRANSLATIONS) {
            setSettings(prev => {
              const merged = { ...prev, ...cloudSettings };
              localStorage.setItem('dor_settings', JSON.stringify(merged));
              return merged;
            });
          }
          setHistory(dbRepo.getHistory());
        } catch (err) {
          console.error('Cloud sync error:', err);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const isMasterOn = settings.soundEnabled ?? true;
    const isSfxOn = settings.sfxEnabled ?? true;
    const isBgmOn = settings.bgmEnabled ?? true;

    sound.setSoundEnabled(isMasterOn);
    sound.setSfxEnabled(isSfxOn);
    sound.setBgmEnabled(isBgmOn);
  }, [settings.soundEnabled, settings.sfxEnabled, settings.bgmEnabled]);

  // Background music plays ONLY on the first (INTRO) screen and stops on all other screens
  useEffect(() => {
    if (currentScreen === 'INTRO') {
      sound.startMenuBGM();
    } else {
      sound.stopBGM();
    }
  }, [currentScreen]);

  const saveSettings = (changed: GameSettings) => {
    const newSettings = { ...changed };
    if (gameOverrides) {
      (Object.keys(gameOverrides) as (keyof GameSettings)[]).forEach(key => {
        Object.assign(newSettings, { [key]: savedSettings[key] });
      });
    }
    setSettings(newSettings);
    localStorage.setItem('dor_settings', JSON.stringify(newSettings));
    const cloudUser = getCloudUser();
    if (cloudUser) {
      syncSettingsToCloud(cloudUser.uid, newSettings).catch(console.error);
    }
  };

  /**
   * Word Selection from session pool with auto-recycling & seen-word tracking
   */
  const getNextWord = useCallback((outcome?: 'guessed' | 'swapped') => {
    if (outcome && currentWordId) {
      dbRepo.recordWordOutcome(currentWordId, outcome);
    }
    if (outcome === 'swapped') setWordsSwapped(c => c + 1);

    let pool = sessionWords;
    if (!pool || pool.length === 0) {
      pool = WORD_BANK.map((w, idx) => ({
        id: w.id || `w_${idx}`,
        text: w.words[settings.language] || w.words.en,
        difficulty: w.difficulty
      }));
    }

    let nextPtr = poolPointer;
    if (nextPtr >= pool.length) {
      const reshuffled = [...pool].sort(() => Math.random() - 0.5);
      // The word just shown must not come straight back
      if (reshuffled.length > 1 && reshuffled[0].id === currentWordId) reshuffled.push(reshuffled.shift()!);
      setSessionWords(reshuffled);
      pool = reshuffled;
      nextPtr = 0;
    }

    const item = pool[nextPtr] || pool[0];
    if (item) {
      setCurrentWord(item.text);
      setCurrentWordId(item.id);
      setCurrentWordDifficulty(item.difficulty || 'easy');
    }

    setSwapCooldown(20000);
    setIsPoolExhausted(false);
    setPoolPointer(nextPtr + 1);
  }, [sessionWords, poolPointer, settings.language, currentWordId]);

  /** Puts a word back on screen after an undone guess; the word drawn meanwhile comes next. */
  const restoreWord = (word: SessionWordItem) => {
    setCurrentWord(word.text);
    setCurrentWordId(word.id);
    setCurrentWordDifficulty(word.difficulty);
    setPoolPointer(ptr => Math.max(0, ptr - 1));
  };

  /**
   * Builds the session word pool from selected categories + custom word packs,
   * prioritizing unseen words from the local-first word memory.
   */
  const buildSessionPool = (cfg: GameSettings): SessionWordItem[] => {
    const targetDifficulty = cfg.difficulty || 'easy';
    const selectedPackIds = cfg.selectedCustomPackIds || [];
    const selectedPacks = dbRepo.getCustomPacks().filter(p => selectedPackIds.includes(p.id) && p.words.length > 0);

    const inCategories = WORD_BANK.map((_, i) => i).filter(i => cfg.selectedCategories.includes(WORD_BANK[i].category));
    const exact = inCategories.filter(i => targetDifficulty === 'all' || WORD_BANK[i].difficulty === targetDifficulty);

    const unseenFirst = (indices: number[]) =>
      dbRepo.prioritizeUnseenIndices(indices, idx => WORD_BANK[idx]?.id || `w_${idx}`);

    // Exact matches come first. A small selection is topped up with other levels of the same
    // categories, never with categories the players did not choose.
    let orderedIndices = unseenFirst(exact);
    if (exact.length < 25) {
      orderedIndices = [...orderedIndices, ...unseenFirst(inCategories.filter(i => !exact.includes(i)))];
    }
    if (orderedIndices.length === 0 && selectedPacks.length === 0) {
      orderedIndices = unseenFirst(WORD_BANK.map((_, i) => i));
    }

    const builtInItems: SessionWordItem[] = orderedIndices.map(idx => {
      const w = WORD_BANK[idx];
      return {
        id: w.id || `w_${idx}`,
        text: w.words[cfg.language] || w.words.en,
        difficulty: w.difficulty
      };
    });

    // Mix in selected custom word packs (placed near the front so players see their own words!)
    const customItems: SessionWordItem[] = selectedPacks.flatMap(pack =>
      pack.words.map((word, wIdx) => ({ id: `${pack.id}_${wIdx}`, text: word, difficulty: pack.difficulty }))
    );

    if (customItems.length > 0) {
      const shuffledCustom = [...customItems].sort(() => Math.random() - 0.5);
      return [...shuffledCustom, ...builtInItems];
    }

    return builtInItems;
  };

  /**
   * Prepares Teams, Seating, and Word Bank, then shows SEATING_CONFIRM
   */
  const prepareGameSeating = (overrideSettings?: GameSettings, mode?: GameMode) => {
    const cfg = overrideSettings || settings;
    const t = TRANSLATIONS[cfg.language];
    const teamColors = [TeamColor.Blue, TeamColor.Red, TeamColor.Green, TeamColor.Yellow];
    const teamCount = cfg.playerCount / 2;
    const totalGameTime = cfg.roundsCount * cfg.roundDuration * 1000;
    const timePerTeam = totalGameTime / teamCount;

    const initialTeams: Team[] = Array.from({ length: teamCount }).map((_, i) => ({
      id: i,
      color: teamColors[i],
      timeRemaining: timePerTeam,
      isEliminated: false,
      playerIds: [i, i + teamCount],
      wordsGuessed: 0
    }));

    const initialPlayers: Player[] = Array.from({ length: cfg.playerCount }).map((_, i) => {
      const teamId = i % teamCount;
      const defaultName = formatTemplate(t.playerPlaceholder, { n: i + 1 });
      return {
        id: i,
        name: cfg.playerNames[i]?.trim() || defaultName,
        teamId,
        teamColor: teamColors[teamId]
      };
    });

    const pool = buildSessionPool(cfg);
    setSessionWords(pool);
    setPoolPointer(0);
    setIsPoolExhausted(false);

    const resolvedMode: GameMode =
      mode || ((cfg.selectedCustomPackIds?.length || 0) > 0 ? 'custom' : 'classic');
    setActiveMode(resolvedMode);

    setTeams(initialTeams);
    setPlayers(initialPlayers);
    setCurrentRound(1);
    setActivePlayerIndex(0);
    setRoundTimer(cfg.roundDuration * 1000);
    setWordsSwapped(0);
    setSwapCooldown(20000);

    if (pool.length > 0) {
      setCurrentWord(pool[0].text);
      setCurrentWordId(pool[0].id);
      setCurrentWordDifficulty(pool[0].difficulty || 'easy');
      setPoolPointer(1);
    }

    setGameStatus(GameStatus.SeatingConfirm);
    setCurrentScreen('SEATING_CONFIRM');
  };

  /**
   * Launches today's deterministic Daily Challenge
   */
  const handleStartDailyChallenge = () => {
    const daily = getDailyChallengeForDate();
    setGameOverrides({
      selectedCategories: daily.categories,
      difficulty: daily.difficulty,
      selectedCustomPackIds: []
    });
    setActiveDailyDateKey(daily.dateKey);
    setActiveMode('daily');
    setCurrentScreen('PLAYERS');
  };

  const startConfirmedGame = () => {
    setGameOverrides(freezeGameSettings(settings));
    setGameStatus(GameStatus.ActiveTurn);
    setCurrentScreen('GAME');
  };

  const leaveGame = () => {
    dbRepo.clearActiveGame();
    setGameOverrides(null);
    setGameStatus(GameStatus.Setup);
    setCurrentScreen('INTRO');
  };

  // Keep the running game on the device: once a second, and at every change of turn, word or status
  const gameIsOpen = currentScreen === 'GAME' || (currentScreen === 'HELP' && prevScreen === 'GAME');
  const timerSecond = Math.ceil(roundTimer / 1000);
  useEffect(() => {
    if (!gameIsOpen || gameStatus === GameStatus.GameOver || players.length === 0) return;
    dbRepo.saveActiveGame({
      savedAt: Date.now(),
      overrides: gameOverrides || {},
      mode: activeMode,
      dailyDateKey: activeDailyDateKey,
      status: gameStatus,
      teams,
      players,
      currentRound,
      activePlayerIndex,
      roundTimer,
      sessionWords,
      poolPointer,
      currentWord,
      currentWordId,
      currentWordDifficulty,
      swapCooldown,
      wordsSwapped
    });
    // teams and the timer change 20 times a second; timerSecond stands in for them
  }, [gameIsOpen, gameStatus, timerSecond, currentRound, activePlayerIndex, currentWordId, wordsSwapped, gameOverrides]);

  const handleResume = () => {
    getNextWord();
    setGameStatus(prev => (prev === GameStatus.WinnerScreen || prev === GameStatus.GameEnded ? prev : GameStatus.ActiveTurn));
  };

  const openHelp = (section: string) => {
    setActiveHelpSection(section);
    if (currentScreen === 'GAME') setGameStatus(GameStatus.Paused);
    setPrevScreen(currentScreen);
    setCurrentScreen('HELP');
  };

  const closeHelp = () => {
    setCurrentScreen(prevScreen);
    if (prevScreen === 'GAME') {
      handleResume();
    }
  };

  // Millisecond Timer loop for ACTIVE_TURN with robust delta-time
  useEffect(() => {
    if (gameStatus === GameStatus.ActiveTurn) {
      let lastTime = Date.now();

      timerRef.current = window.setInterval(() => {
        const now = Date.now();
        const delta = Math.min(now - lastTime, 200);
        lastTime = now;

        setRoundTimer(prev => (prev <= delta ? 0 : prev - delta));

        const activePlayer = players[activePlayerIndex];
        if (activePlayer) {
          setTeams(prev =>
            prev.map(t => {
              if (t.id === activePlayer.teamId && !t.isEliminated) {
                const newTime = t.timeRemaining - delta;
                return { ...t, timeRemaining: Math.max(0, newTime) };
              }
              return t;
            })
          );
        }

        setSwapCooldown(prev => Math.max(0, prev - delta));
      }, 50);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameStatus, players, activePlayerIndex]);

  const isRTL = isRTLLanguage(settings.language);

  return (
    <div
      className="h-[100dvh] min-h-[100dvh] max-h-[100dvh] md:h-[880px] md:max-h-[92vh] md:my-auto max-w-md mx-auto bg-pixel-grid relative flex flex-col overflow-hidden border-0 md:border-[5px] md:border-[#241442] shadow-2xl md:shadow-[8px_8px_0px_0px_#241442] rounded-none md:rounded-[28px]"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* 1. SPLASH / INTRO */}
      {currentScreen === 'INTRO' && (
        <IntroScreen
          language={settings.language}
          onLanguageChange={(l) => saveSettings({ ...settings, language: l })}
          onNext={() => {
            setGameOverrides(null);
            setActiveMode('classic');
            setActiveDailyDateKey(undefined);
            setGameStatus(GameStatus.Setup);
            setCurrentScreen('SETUP');
          }}
          onStartDailyChallenge={handleStartDailyChallenge}
          onOpenHistory={() => setCurrentScreen('HISTORY')}
          onOpenHelp={() => openHelp('rules')}
        />
      )}

      {/* 2. SETUP */}
      {currentScreen === 'SETUP' && (
        <SetupScreen
          settings={settings}
          onSave={saveSettings}
          onNext={() => setCurrentScreen('CATEGORIES')}
          onBack={() => { setGameStatus(GameStatus.Splash); setCurrentScreen('INTRO'); }}
          onOpenHelp={() => openHelp('setup')}
        />
      )}

      {/* CATEGORIES & CUSTOM PACKS */}
      {currentScreen === 'CATEGORIES' && (
        <CategoryScreen
          settings={settings}
          onSave={saveSettings}
          onNext={() => setCurrentScreen('PLAYERS')}
          onBack={() => setCurrentScreen('SETUP')}
          onOpenHelp={() => openHelp('categories')}
        />
      )}

      {/* PLAYERS */}
      {currentScreen === 'PLAYERS' && (
        <PlayerNameScreen
          settings={settings}
          onSave={saveSettings}
          onStart={() => prepareGameSeating(settings, activeMode)}
          onBack={() => {
            if (activeMode === 'daily') setGameOverrides(null);
            setCurrentScreen(activeMode === 'daily' ? 'INTRO' : 'CATEGORIES');
          }}
          onOpenHelp={() => openHelp('players')}
        />
      )}

      {/* 3. SEATING_CONFIRM */}
      {currentScreen === 'SEATING_CONFIRM' && (
        <SeatingConfirmScreen
          settings={settings}
          teams={teams}
          players={players}
          onConfirm={startConfirmedGame}
          onBack={() => setCurrentScreen('PLAYERS')}
          onOpenHelp={() => openHelp('seating')}
        />
      )}

      {/* 4. ACTIVE GAMEPLAY */}
      {currentScreen === 'GAME' && (
        <GameplayScreen
          settings={settings}
          onUpdateSettings={saveSettings}
          gameStatus={gameStatus}
          setGameStatus={setGameStatus}
          teams={teams}
          setTeams={setTeams}
          players={players}
          currentRound={currentRound}
          setCurrentRound={setCurrentRound}
          activePlayerIndex={activePlayerIndex}
          setActivePlayerIndex={setActivePlayerIndex}
          roundTimer={roundTimer}
          setRoundTimer={setRoundTimer}
          currentWord={currentWord}
          currentWordDifficulty={currentWordDifficulty}
          currentWordId={currentWordId}
          onRestoreWord={restoreWord}
          wordsSwapped={wordsSwapped}
          swapCooldown={swapCooldown}
          onGetNextWord={getNextWord}
          onResume={handleResume}
          isPoolExhausted={isPoolExhausted}
          gameMode={activeMode}
          dailyDateKey={activeDailyDateKey}
          onFinish={(entry) => {
            const { history: updated } = dbRepo.recordMatch(entry, settings, getCloudUser()?.uid);
            dbRepo.clearActiveGame();
            setHistory(updated);
          }}
          onExit={leaveGame}
          onOpenHelp={() => openHelp('gameplay')}
        />
      )}

      {/* MATCH HISTORY, LEADERBOARD & ACHIEVEMENTS */}
      {currentScreen === 'HISTORY' && (
        <HistoryScreen
          language={settings.language}
          history={history}
          onBack={() => setCurrentScreen('INTRO')}
          onDataDeleted={() => {
            setSettings({ ...DEFAULT_SETTINGS, language: settings.language });
            setHistory([]);
          }}
        />
      )}

      {/* RULES / HELP GUIDE */}
      {currentScreen === 'HELP' && (
        <HelpScreen
          language={settings.language}
          onClose={closeHelp}
          initialSection={activeHelpSection}
        />
      )}
    </div>
  );
};

export default App;
