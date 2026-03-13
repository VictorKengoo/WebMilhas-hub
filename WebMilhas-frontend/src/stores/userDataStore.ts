import { create } from 'zustand';

type ListingWithSeller = Record<string, unknown> & {
  seller: Record<string, unknown> | null;
};

export type FavoriteWithListing = Record<string, unknown> & {
  listing: ListingWithSeller;
};

interface UserDataState {
  favorites: FavoriteWithListing[];
  favoritesCount: number;
  isFavoritesLoading: boolean;
  unreadNotificationsCount: number;
  fetchUserData: (userId: string) => Promise<void>;
  fetchFavorites: (userId: string) => Promise<void>;
  fetchUnreadNotifications: (userId: string) => Promise<void>;
  addFavorite: (favorite: FavoriteWithListing) => void;
  removeFavorite: (listingId: string) => void;
  isFavorited: (listingId: string) => boolean;
  clearUserData: () => void;
}

export const useUserDataStore = create<UserDataState>((set, get) => ({
  favorites: [],
  favoritesCount: 0,
  isFavoritesLoading: false,
  unreadNotificationsCount: 0,

  fetchUserData: async (userId: string) => {
    await Promise.all([
      get().fetchFavorites(userId),
      get().fetchUnreadNotifications(userId),
    ]);
  },

  fetchFavorites: async (userId: string) => {
    set({ isFavoritesLoading: true });
    try {
      const { apiFetch, apiJson } = await import('@/lib/api');
      const res = await apiFetch('/favorites');
      if (res.ok) {
        const data = (await apiJson(res)) as FavoriteWithListing[] | undefined;
        if (data) {
          set({ favorites: data, favoritesCount: data.length });
        }
      }
    } finally {
      set({ isFavoritesLoading: false });
    }
  },

  fetchUnreadNotifications: async (userId: string) => {
    try {
      const { apiFetch, apiJson } = await import('@/lib/api');
      const res = await apiFetch('/notifications/unread-count');
      if (res.ok) {
        const data = (await apiJson(res)) as { count?: number };
        if (data?.count !== undefined) set({ unreadNotificationsCount: data.count });
      }
    } catch {
      // ignore
    }
  },

  addFavorite: (favorite: FavoriteWithListing) => {
    set((state) => ({
      favorites: [favorite, ...state.favorites],
      favoritesCount: state.favoritesCount + 1,
    }));
  },

  removeFavorite: (listingId: string) => {
    set((state) => ({
      favorites: state.favorites.filter((f) => (f as { listing_id: string }).listing_id !== listingId),
      favoritesCount: Math.max(0, state.favoritesCount - 1),
    }));
  },

  isFavorited: (listingId: string) => {
    return get().favorites.some((f) => (f as { listing_id: string }).listing_id === listingId);
  },

  clearUserData: () => {
    set({
      favorites: [],
      favoritesCount: 0,
      unreadNotificationsCount: 0,
    });
  },
}));
