import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface SavedAccount {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  /** Present when account was saved from Supabase OAuth (legacy). */
  accessToken?: string;
  refreshToken?: string;
  /** True when account is from backend email login (no token switch; user must re-login). */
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
        if (account.backendSession) {
          return { error: null, requiresReLogin: true };
        }
        if (!account.accessToken || !account.refreshToken) {
          get().removeAccount(id);
          return { error: new Error('Sessão desta conta expirou') };
        }
        try {
          const { supabase } = await import('@/integrations/supabase/client');
          const { error } = await supabase.auth.setSession({
            access_token: account.accessToken,
            refresh_token: account.refreshToken,
          });
          if (error) {
            if (error.message.includes('invalid') || error.message.includes('expired')) {
              get().removeAccount(id);
            }
            return { error };
          }
          return { error: null };
        } catch (err) {
          return { error: err as Error };
        }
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
