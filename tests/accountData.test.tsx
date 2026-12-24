import React from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import * as authSdk from 'firebase/auth';
import * as firestore from 'firebase/firestore';
import { dbRepo } from '../database';
import { TRANSLATIONS } from '../translations';
import HistoryScreen from '../screens/HistoryScreen';
import { auth, getCloudUser, logOut, signInWithGoogle } from '../firebase';

const path = (...parts: any[]) => parts.filter(p => typeof p === 'string').join('/');
const signedIn = { uid: 'alice', isAnonymous: false, displayName: 'Alice' } as any;
const words = ['one', 'two', 'three'];
const packInput = { title: 'Pack', language: 'en' as const, difficulty: 'easy' as const, words };
const match = (id: string, name: string) => ({
  id, date: '2026-12-24', winnerNames: [name], winnerColor: 'BLUE', players: [name, 'Guest'], language: 'en'
}) as any;

const written = () => vi.mocked(firestore.setDoc).mock.calls.map(call => String(call[0]));
const deleted = () => vi.mocked(firestore.deleteDoc).mock.calls.map(call => String(call[0]));

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  vi.mocked(firestore.doc).mockImplementation(((...a: any[]) => path(...a)) as any);
  vi.mocked(firestore.collection).mockImplementation(((...a: any[]) => path(...a)) as any);
  vi.mocked(firestore.query).mockImplementation(((base: any) => base) as any);
  vi.mocked(firestore.getDocsFromServer).mockResolvedValue({ docs: [] } as any);
  (auth as any).currentUser = null;
});

describe('Cloud sync is opt-in for this game', () => {
  test('a session started in another game on the same site is ignored', () => {
    (auth as any).currentUser = signedIn;
    expect(getCloudUser()).toBeNull();
  });

  test('signing in here turns it on, signing out turns it off even if sign-out fails', async () => {
    vi.mocked(authSdk.signInWithPopup).mockResolvedValueOnce({ user: signedIn } as any);
    await signInWithGoogle();
    (auth as any).currentUser = signedIn;
    expect(getCloudUser()?.uid).toBe('alice');
    vi.mocked(authSdk.signOut).mockRejectedValueOnce(new Error('offline'));
    await expect(logOut()).rejects.toThrow();
    expect(getCloudUser()).toBeNull();
  });

  test('an anonymous session never syncs', () => {
    localStorage.setItem('dour_cloud_uid', 'anon');
    (auth as any).currentUser = { uid: 'anon', isAnonymous: true };
    expect(getCloudUser()).toBeNull();
  });
});

describe('Word packs stay private', () => {
  test('creating or importing a pack while signed in writes only under the user', async () => {
    dbRepo.createCustomPack(packInput, 'alice');
    await waitFor(() => expect(written().length).toBeGreaterThan(0));
    expect(written().every(p => p.startsWith('users/alice'))).toBe(true);
  });

  test('a pack deleted while signed out is deleted at the next sync and does not return', async () => {
    const { pack } = dbRepo.createCustomPack(packInput);
    dbRepo.deleteCustomPack(pack.id);
    await dbRepo.syncWithCloud('alice');
    expect(deleted()).toContain(`users/alice/customPacks/${pack.id}`);
    expect(dbRepo.getCustomPacks()).toHaveLength(0);
  });

  test('a failed cloud deletion is queued and retried', async () => {
    const { pack } = dbRepo.createCustomPack(packInput, 'alice');
    vi.mocked(firestore.getDocsFromServer).mockRejectedValueOnce(new Error('offline'));
    dbRepo.deleteCustomPack(pack.id, 'alice');
    await waitFor(() => expect(dbRepo.getPendingSyncCount()).toBe(1));
    await dbRepo.syncWithCloud('alice');
    expect(deleted()).toContain(`users/alice/customPacks/${pack.id}`);
    expect(dbRepo.getPendingSyncCount()).toBe(0);
  });
});

describe('Accounts on a shared device', () => {
  test('data is not mixed, and comes back when the first account returns', async () => {
    dbRepo.recordMatch(match('m1', 'Sara'));
    await dbRepo.syncWithCloud('alice');
    dbRepo.recordMatch(match('m2', 'Sara')); // still queued when Bob signs in

    vi.mocked(firestore.setDoc).mockClear();
    const { localReplaced } = await dbRepo.syncWithCloud('bob');
    expect(localReplaced).toBe(true);
    expect(dbRepo.getHistory()).toHaveLength(0);
    expect(dbRepo.getPlayerProfiles()).toHaveLength(0);
    expect(written().some(p => p.includes('matches'))).toBe(false);

    await dbRepo.syncWithCloud('alice');
    expect(dbRepo.getHistory().map(m => m.id)).toEqual(['m2', 'm1']);
    expect(written()).toContain('users/alice/matches/m2');
  });

  test('a sync that finishes after the account changed does not touch the new data', async () => {
    let release: (v: any) => void = () => {};
    vi.mocked(firestore.getDocs).mockReturnValueOnce(new Promise(r => { release = r; }) as any);
    const slow = dbRepo.syncWithCloud('alice');
    await dbRepo.syncWithCloud('bob');
    release([{ id: 'p', data: () => ({ id: 'p', words }) }]);
    await slow;
    expect(dbRepo.getCustomPacks()).toHaveLength(0);
  });
});

describe('Deleting account data', () => {
  test('removes every cloud location and the local data', async () => {
    dbRepo.recordMatch(match('m1', 'Sara'));
    vi.mocked(firestore.getDocsFromServer).mockImplementation((async (p: any) => ({ docs: [{ ref: `${p}/x` }] })) as any);
    await dbRepo.deleteAccountData('alice');
    expect(deleted().sort()).toEqual([
      'publicPacks/x', 'users/alice', 'users/alice/customPacks/x', 'users/alice/dailyChallenges/x',
      'users/alice/matches/x', 'users/alice/playerProfiles/x', 'users/alice/wordMemory/x'
    ]);
    expect(dbRepo.getHistory()).toHaveLength(0);
    expect(dbRepo.getPendingSyncCount()).toBe(0);
  });

  test('keeps local data and says so when the cloud cannot be reached', async () => {
    const t = TRANSLATIONS.en;
    dbRepo.recordMatch(match('m1', 'Sara'));
    localStorage.setItem('dour_cloud_uid', 'alice');
    vi.mocked(authSdk.onAuthStateChanged).mockImplementation(((_: any, cb: any) => { cb(signedIn); return () => {}; }) as any);
    const onDataDeleted = vi.fn();
    render(<HistoryScreen language="en" history={dbRepo.getHistory()} onBack={() => {}} onDataDeleted={onDataDeleted} />);
    fireEvent.click(await screen.findByText(new RegExp(`^${t.cloudMatchesTab}`)));
    fireEvent.click(await screen.findByText(t.deleteDataBtn));
    expect(firestore.deleteDoc).not.toHaveBeenCalled();

    vi.mocked(firestore.getDocsFromServer).mockRejectedValue(new Error('offline'));
    fireEvent.click(screen.getByText(t.deleteDataConfirm));
    await screen.findByText(t.deleteDataError);
    expect(dbRepo.getHistory()).toHaveLength(1);
    expect(onDataDeleted).not.toHaveBeenCalled();

    vi.mocked(firestore.getDocsFromServer).mockResolvedValue({ docs: [] } as any);
    fireEvent.click(screen.getByText(t.deleteDataConfirm));
    await screen.findByText(t.deleteDataDone);
    expect(screen.getByText(t.gotItClose)).toBeInTheDocument();
    expect(onDataDeleted).toHaveBeenCalledOnce();
    expect(authSdk.signOut).toHaveBeenCalled();
    expect(dbRepo.getHistory()).toHaveLength(0);
  });
});
