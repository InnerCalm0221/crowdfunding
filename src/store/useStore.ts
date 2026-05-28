import { create } from 'zustand';
import { CheckinRecord } from '../../shared/types';
import { USERS, TOTAL_TARGET, INITIAL_FUNDS } from '../../shared/data';

interface AppState {
  currentUserId: string | null;
  records: CheckinRecord[];
  loading: boolean;
  setCurrentUser: (userId: string) => void;
  logout: () => void;
  fetchRecords: () => Promise<void>;
  submitCheckin: (date: string, taskIds: string[]) => Promise<boolean>;
  getSummary: () => { totalRaised: number; target: number; memberSummaries: { userId: string; raised: number; target: number }[] };
}

export const useStore = create<AppState>((set, get) => ({
  currentUserId: sessionStorage.getItem('currentUserId'),
  records: [],
  loading: false,

  setCurrentUser: (userId: string) => {
    sessionStorage.setItem('currentUserId', userId);
    set({ currentUserId: userId });
  },

  logout: () => {
    sessionStorage.removeItem('currentUserId');
    set({ currentUserId: null });
  },

  fetchRecords: async () => {
    set({ loading: true });
    try {
      const res = await fetch('/api/records');
      const data = await res.json();
      set({ records: data.records || [] });
    } catch (e) {
      console.error(e);
    } finally {
      set({ loading: false });
    }
  },

  submitCheckin: async (date: string, taskIds: string[]) => {
    const { currentUserId } = get();
    if (!currentUserId || taskIds.length === 0) return false;
    try {
      const res = await fetch('/api/records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUserId, date, taskIds }),
      });
      if (res.ok) {
        await get().fetchRecords();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  },

  getSummary: () => {
    const { records } = get();
    const totalRaised = records.reduce((sum, r) => sum + r.amount, 0) + INITIAL_FUNDS;
    const memberSummaries = USERS.map(user => ({
      userId: user.id,
      raised: records.filter(r => r.userId === user.id).reduce((sum, r) => sum + r.amount, 0),
      target: user.target,
    }));
    return { totalRaised, target: TOTAL_TARGET, memberSummaries };
  },
}));
