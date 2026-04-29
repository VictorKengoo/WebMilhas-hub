import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface SavedAccount {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  /** Contas salvas exigem novo login (sessão só no servidor / cookie). */
  backendSession?: boolean;
  savedAt: string;
}

interface SavedAccountsState {
  savedAccounts: SavedAccount[];
  
  // Actions
  addAccount: (account: SavedAccount) => void;
  removeAccount: (id: string) => void;
  updateAccount: (id: string, updates: Partial<SavedAccount>) => void;
  getAccountById: (id: string) => SavedAccount | undefined;
  switchToAccount: (id: string) => Promise<{ error: Error | null; requiresReLogin?: boolean }>;
  clearAllAccounts: () => void;
}

export const useSavedAccountsStore = create<SavedAccountsState>()(
  persist(
    (set, get) => ({
      savedAccounts: [],

      addAccount: (account) => {
        set((state) => {
          // Remove existing account with same ID to avoid duplicates
          const filteredAccounts = state.savedAccounts.filter(a => a.id !== account.id);
          return {
            savedAccounts: [...filteredAccounts, account],
          };
        });
      },

      removeAccount: (id) => {
        set((state) => ({
          savedAccounts: state.savedAccounts.filter((a) => a.id !== id),
        }));
      },

      updateAccount: (id, updates) => {
        set((state) => ({
          savedAccounts: state.savedAccounts.map((a) =>
            a.id === id ? { ...a, ...updates } : a
          ),
        }));
      },

      getAccountById: (id) => {
        return get().savedAccounts.find((a) => a.id === id);
      },

      switchToAccount: async (id) => {
        const account = get().getAccountById(id);
        if (!account) {
          return { error: new Error('Conta não encontrada') };
        }
        return { error: null, requiresReLogin: true };
      },

      clearAllAccounts: () => {
        set({ savedAccounts: [] });
      },
    }),
    {
      name: 'webmilhas-saved-accounts',
    }
  )
);
