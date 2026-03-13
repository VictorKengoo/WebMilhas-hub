import { useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { useUserDataStore } from '@/stores/userDataStore';
import { useAppModeStore } from '@/stores/appModeStore';
import { apiFetch, apiJson } from '@/lib/api';

export const useAuth = () => {
  const {
    user,
    session,
    profile,
    isLoading,
    isInitialized,
    setUser,
    setSession,
    setProfile,
    setIsLoading,
    setIsInitialized,
    fetchProfile,
    signIn,
    signUp,
    signOut: authSignOut,
    resetPassword,
    submitAuth,
    updateProfile,
  } = useAuthStore();

  const { fetchUserData, clearUserData } = useUserDataStore();
  const { setMode } = useAppModeStore();

  const signOut = async () => {
    clearUserData();
    await authSignOut();
  };

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const response = await apiFetch('/auth/me');
        const data = await apiJson<{ user?: { id: string; email: string } | null; profile?: unknown }>(response);

        if (response.ok && data) {
          setSession(data.user ? 'active' : null);
          setUser(data.user ?? null);
          if (data.profile) setProfile(data.profile as Record<string, unknown> | null);

          if (data.user) {
            await fetchProfile(data.user.id);
            await fetchUserData(data.user.id);
            const { profile: p } = useAuthStore.getState();
            if (p?.preferred_mode) setMode((p as { preferred_mode?: string }).preferred_mode);
          } else {
            clearUserData();
          }
        }
      } finally {
        setIsLoading(false);
        setIsInitialized(true);
      }
    };

    initializeAuth();
  }, []);

  return {
    user,
    session,
    profile,
    isLoading,
    isInitialized,
    isAuthenticated: !!session,
    signIn,
    signUp,
    signOut,
    resetPassword,
    submitAuth,
    updateProfile,
  };
};
