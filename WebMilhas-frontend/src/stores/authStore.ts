import { create } from 'zustand';
import { z } from 'zod';

interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  display_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  bio: string | null;
  user_type: 'PF' | 'PJ';
  is_verified: boolean;
  reputation_score: number;
  total_reviews: number;
  total_sales: number;
  total_purchases: number;
  preferred_language: string;
  preferred_theme: string;
  preferred_mode: 'buyer' | 'seller';
  subscription_plan: string;
  credits: number;
  has_used_free_ad: boolean;
  notification_preferences: {
    email?: boolean;
    push?: boolean;
    sms?: boolean;
  } | null;
}

// Validation schema for profile updates - only allow safe fields
const profileUpdateSchema = z.object({
  full_name: z.string().max(100, 'Nome deve ter no máximo 100 caracteres').optional(),
  display_name: z.string().max(50, 'Nome de exibição deve ter no máximo 50 caracteres').optional(),
  bio: z.string().max(500, 'Bio deve ter no máximo 500 caracteres').optional(),
  phone: z.string().max(20, 'Telefone deve ter no máximo 20 caracteres').optional(),
  avatar_url: z.string().url('URL de avatar inválida').optional().nullable(),
  preferred_language: z.enum(['pt-BR', 'en-US']).optional(),
  preferred_theme: z.enum(['light', 'dark', 'system']).optional(),
  preferred_mode: z.enum(['buyer', 'seller']).optional(),
  notification_preferences: z.object({
    email: z.boolean().optional(),
    push: z.boolean().optional(),
    sms: z.boolean().optional(),
  }).optional(),
}).strict(); // Reject any fields not in the schema

// List of allowed fields for updates (prevents updating protected fields like reputation_score)
type AllowedProfileUpdate = z.infer<typeof profileUpdateSchema>;

interface AuthUser {
  id: string;
  email: string;
}

interface AuthState {
  user: AuthUser | null;
  session: string | null;
  profile: Profile | null;
  isLoading: boolean;
  isInitialized: boolean;

  // Actions
  setUser: (user: User | null) => void;
  setSession: (session: Session | null) => void;
  setProfile: (profile: Profile | null) => void;
  setIsLoading: (loading: boolean) => void;
  setIsInitialized: (initialized: boolean) => void;

  // Auth methods
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (
    email: string,
    password: string,
    fullName: string,
    userType: 'PF' | 'PJ',
    preferredMode?: 'buyer' | 'seller',
    confirmPassword?: string,
    termsAccepted?: boolean
  ) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: Error | null }>;
  /** Single entry: backend decides by action. Returns error or data (user/profile for signin/signup). */
  submitAuth: (
    action: 'signin' | 'signup' | 'reset-password',
    payload: Record<string, unknown>
  ) => Promise<{ error: Error | null; data?: { action: string; user?: AuthUser; profile?: Profile | null; token?: string; message?: string } }>;

  // Profile methods
  fetchProfile: (userId: string) => Promise<void>;
  updateProfile: (updates: AllowedProfileUpdate) => Promise<{ error: Error | null }>;
}

import { getApiUrl } from '@/lib/api';

const API_BASE_URL = getApiUrl();

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  session: null,
  profile: null,
  isLoading: true,
  isInitialized: false,
  
  setUser: (user) => set({ user }),
  setSession: (session) => set({ session }),
  setProfile: (profile) => set({ profile }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setIsInitialized: (isInitialized) => set({ isInitialized }),
  
  signIn: async (email, password) => {
    set({ isLoading: true });
    try {
      const response = await fetch(`${API_BASE_URL}/auth/signin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body?.message || 'Erro ao entrar');
      }

      const data = await response.json();
      set({
        user: data.user,
        profile: data.profile ?? null,
        session: 'active',
        isLoading: false,
      });

      return { error: null };
    } catch (err: any) {
      set({ isLoading: false });
      return { error: err instanceof Error ? err : new Error('Erro ao entrar') };
    }
  },
  
  signUp: async (email, password, fullName, userType, preferredMode = 'buyer', confirmPassword, termsAccepted) => {
    set({ isLoading: true });
    try {
      const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email,
          password,
          fullName: fullName?.trim(),
          userType,
          preferredMode,
          ...(confirmPassword !== undefined && { confirmPassword }),
          ...(termsAccepted !== undefined && { termsAccepted }),
        }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body?.message || 'Erro ao cadastrar');
      }

      const data = await response.json();
      set({
        user: data.user,
        profile: data.profile ?? null,
        session: 'active',
        isLoading: false,
      });
      return { error: null };
    } catch (err: unknown) {
      set({ isLoading: false });
      return { error: err instanceof Error ? err : new Error('Erro ao cadastrar') };
    }
  },
  
  signOut: async () => {
    set({ isLoading: true });
    try {
      await fetch(`${API_BASE_URL}/auth/signout`, {
        method: 'POST',
        credentials: 'include',
      });
    } finally {
      set({ user: null, session: null, profile: null, isLoading: false });
    }
  },
  
  resetPassword: async (email) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body?.message ?? 'Erro ao solicitar redefinição de senha');
      }
      return { error: null };
    } catch (err: unknown) {
      return { error: err instanceof Error ? err : new Error('Erro ao solicitar redefinição de senha') };
    }
  },

  submitAuth: async (action, payload) => {
    set({ isLoading: true });
    try {
      const response = await fetch(`${API_BASE_URL}/auth/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action, ...payload }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        set({ isLoading: false });
        return { error: new Error(data?.message ?? 'Erro na autenticação') };
      }
      if (data.user != null) {
        set({
          user: data.user,
          profile: data.profile ?? null,
          session: 'active',
          isLoading: false,
        });
      } else {
        set({ isLoading: false });
      }
      return { error: null, data };
    } catch (err: unknown) {
      set({ isLoading: false });
      return {
        error: err instanceof Error ? err : new Error('Erro na autenticação'),
      };
    }
  },

  fetchProfile: async (userId) => {
    try {
      const { apiFetch, apiJson } = await import('@/lib/api');
      const response = await apiFetch(`/profile/${userId}`);
      if (response.ok) {
        const profileData = await apiJson(response);
        set({ profile: profileData });
      }
    } catch {
      // ignore
    }
  },

  updateProfile: async (updates) => {
    const { user } = get();
    if (!user) return { error: new Error('No user logged in') };
    
    // Validate and filter updates - prevents updating protected fields
    let validatedUpdates: AllowedProfileUpdate;
    try {
      validatedUpdates = profileUpdateSchema.parse(updates);
    } catch (zodError) {
      if (zodError instanceof z.ZodError) {
        return { error: new Error(zodError.errors[0]?.message || 'Dados inválidos') };
      }
      return { error: new Error('Erro de validação') };
    }
    
    // Only proceed if there are valid fields to update
    if (Object.keys(validatedUpdates).length === 0) {
      return { error: new Error('Nenhum campo válido para atualizar') };
    }
    
    try {
      const { apiFetch, apiJson } = await import('@/lib/api');
      const response = await apiFetch('/profile/me', {
        method: 'PATCH',
        body: JSON.stringify(validatedUpdates),
      });
      if (!response.ok) return { error: new Error('Erro ao atualizar perfil') };
      const updated = await apiJson(response);
      set({ profile: updated });
    } catch (e) {
      return { error: e instanceof Error ? e : new Error('Erro ao atualizar perfil') };
    }
    return { error: null };
  },
}));
