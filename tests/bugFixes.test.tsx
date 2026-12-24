import React from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from '../App';
import { WORD_BANK } from '../words';
import {
  dbRepo,
  decodeCustomPackToken,
  encodeCustomPackToken,
  getCurrentDailyStreak,
  getDateKey,
  MAX_PACK_WORDS
} from '../database';
import type { GameHistoryEntry } from '../types';

const NAMES = ['سارا', 'رضا', 'مریم', 'علی'];
const baseSettings = {
  playerCount: 4,
  roundsCount: 3,
  roundDuration: 90,
  difficulty: 'easy',
  selectedCategories: ['CAT_SPORTS'],
  selectedCustomPackIds: [],
  playerNames: [...NAMES, '', '', '', ''],
  language: 'fa'
};

const saved = (key: string) => JSON.parse(localStorage.getItem(key) || 'null');
const activeGame = () => saved('dour_db_active_game_v1');
const guess = () => fireEvent.click(screen.getByRole('button', { name: /درسته!/ }));
const startFromNames = () => {
  fireEvent.click(screen.getByRole('button', { name: /شروع بازی/ }));
  fireEvent.click(screen.getByRole('button', { name: /شروع دور ۱/ }));
};
const startGame = () => {
  fireEvent.click(screen.getByText('شروع بازی جدید'));
  fireEvent.click(screen.getByRole('button', { name: /مرحله بعد/ }));
  fireEvent.click(screen.getByRole('button', { name: /مرحله بعد/ }));
  startFromNames();
};
const finishGame = () => {
  // Each round costs 30 seconds; run the clock until the winner screen
  for (let i = 0; i < 400 && !screen.queryByText(/بازگشت به منو/); i++) {
    act(() => { vi.advanceTimersByTime(1000); });
    const next = screen.queryByRole('button', { name: /شروع دور|ادامه/ });
    if (next) fireEvent.click(next);
  }
};
const dailyMatch = (dateKey: string): GameHistoryEntry => ({
  id: `m_${dateKey}`, date: dateKey, players: NAMES, winnerColor: 'TIE', winnerNames: [],
  language: 'fa', mode: 'daily', dailyDateKey: dateKey, wordsGuessed: 3
});

describe('Bug fixes: running game', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    localStorage.setItem('dor_settings', JSON.stringify(baseSettings));
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  test('a refresh keeps the game, paused, with the same turn, clock and settings', () => {
    const first = render(<App />);
    startGame();
    guess();
    act(() => { vi.advanceTimersByTime(5000); });
    const before = activeGame();
    first.unmount();
    // Settings from another device must not change a running game
    localStorage.setItem('dor_settings', JSON.stringify({ ...baseSettings, roundsCount: 9 }));

    render(<App />);
    expect(screen.getAllByText(/بازی متوقف شد/).length).toBeGreaterThan(0);
    act(() => { vi.advanceTimersByTime(10000); });
    expect(activeGame().roundTimer).toBe(before.roundTimer);
    expect(activeGame().activePlayerIndex).toBe(1);
    fireEvent.click(screen.getByRole('button', { name: /ادامه بازی/ }));
    expect(screen.getAllByText(/از 3/).length).toBeGreaterThan(0);
    expect(saved('dor_settings').roundsCount).toBe(9);
  });

  test('leaving a game or an old unfinished game starts at the home screen', () => {
    const first = render(<App />);
    startGame();
    const old = activeGame();
    fireEvent.click(screen.getByLabelText('Pause'));
    fireEvent.click(screen.getByRole('button', { name: /خروج از بازی/ }));
    expect(activeGame()).toBeNull();
    first.unmount();

    localStorage.setItem('dour_db_active_game_v1', JSON.stringify({ ...old, savedAt: Date.now() - 13 * 3600 * 1000 }));
    render(<App />);
    expect(screen.getByText('شروع بازی جدید')).toBeInTheDocument();
  });

  test('opening Help keeps the word count of the match', () => {
    render(<App />);
    startGame();
    guess();
    guess();
    fireEvent.click(screen.getByLabelText('Help'));
    fireEvent.click(screen.getByText('✕'));
    guess();
    finishGame();
    expect(dbRepo.getHistory()).toHaveLength(1);
    expect(dbRepo.getHistory()[0].wordsGuessed).toBe(3);
    expect(activeGame()).toBeNull();
  });

  test('undo brings back the same word and takes the guess off', () => {
    render(<App />);
    startGame();
    const first = activeGame().currentWordId;
    guess();
    const second = activeGame().currentWordId;
    fireEvent.click(screen.getByRole('button', { name: /لغو حدس/ }));
    expect(activeGame().currentWordId).toBe(first);
    expect(activeGame().teams[0].wordsGuessed).toBe(0);
    guess();
    expect(activeGame().currentWordId).toBe(second);
  });

  test('a guess cannot be undone after its round has ended', () => {
    localStorage.setItem('dor_settings', JSON.stringify({ ...baseSettings, roundsCount: 6, roundDuration: 60 }));
    render(<App />);
    startGame();
    act(() => { vi.advanceTimersByTime(59000); });
    guess();
    act(() => { vi.advanceTimersByTime(1100); });
    fireEvent.click(screen.getByRole('button', { name: /شروع دور/ }));
    expect(screen.queryByRole('button', { name: /لغو حدس/ })).not.toBeInTheDocument();
  });

  test('the daily challenge leaves the saved choices alone', () => {
    render(<App />);
    fireEvent.click(screen.getAllByText(/چالش/)[0].closest('button')!);
    startFromNames();
    expect(activeGame().mode).toBe('daily');
    fireEvent.click(screen.getByLabelText('Sound Toggle'));
    expect(saved('dor_settings')).toMatchObject({
      selectedCategories: ['CAT_SPORTS'], difficulty: 'easy', soundEnabled: false
    });
  });

  test('a small selection is topped up from its own categories only, exact level first', () => {
    render(<App />);
    startGame();
    const byId = new Map(WORD_BANK.map((w, i) => [w.id || `w_${i}`, w]));
    const words = activeGame().sessionWords.map((w: { id: string }) => byId.get(w.id)!);
    expect(words.every((w: { category: string }) => w.category === 'CAT_SPORTS')).toBe(true);
    const easy = WORD_BANK.filter(w => w.category === 'CAT_SPORTS' && w.difficulty === 'easy').length;
    expect(words.slice(0, easy).every((w: { difficulty: string }) => w.difficulty === 'easy')).toBe(true);
    expect(words.length).toBe(WORD_BANK.filter(w => w.category === 'CAT_SPORTS').length);
  });

  test('a game with only a custom pack uses only its words', () => {
    const { pack } = dbRepo.createCustomPack({ title: 'ما', language: 'fa', difficulty: 'easy', words: ['یک', 'دو', 'سه'] });
    localStorage.setItem('dor_settings', JSON.stringify({ ...baseSettings, selectedCategories: [], selectedCustomPackIds: [pack.id] }));
    render(<App />);
    startGame();
    expect(activeGame().sessionWords.map((w: { text: string }) => w.text).sort()).toEqual(['یک', 'دو', 'سه'].sort());
  });
});

describe('Bug fixes: data', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => { vi.useRealTimers(); });

  test('a daily challenge finished after midnight keeps the streak', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 10, 20));
    dbRepo.recordMatch(dailyMatch('2026-12-10'));
    vi.setSystemTime(new Date(2026, 11, 12, 0, 10));
    dbRepo.recordMatch(dailyMatch('2026-12-11'));
    expect(dbRepo.getStats().dailyStreak).toBe(2);
    dbRepo.recordMatch(dailyMatch('2026-12-12'));
    expect(dbRepo.getStats().dailyStreak).toBe(3);
  });

  test('a missed day ends the streak that is shown', () => {
    const stats = { ...dbRepo.getStats(), dailyStreak: 4, lastDailyDateKey: '2026-12-31' };
    expect(getCurrentDailyStreak(stats, '2027-01-01')).toBe(4);
    expect(getCurrentDailyStreak(stats, '2027-01-02')).toBe(0);
    expect(getCurrentDailyStreak(dbRepo.getStats(), getDateKey())).toBe(0);
  });

  test('sharing keeps every word of the largest pack', () => {
    const words = Array.from({ length: MAX_PACK_WORDS }, (_, i) => `واژه ${i}`);
    const token = encodeCustomPackToken({ title: 'بزرگ', language: 'fa', difficulty: 'easy', words });
    expect(decodeCustomPackToken(token)?.words).toEqual(words);
  });
});
