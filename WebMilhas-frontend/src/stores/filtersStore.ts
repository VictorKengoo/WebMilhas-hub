import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type SortBy = 'recent' | 'views' | 'price_asc' | 'milheiro_asc' | 'top_rated';
type TypeFilterId = 'all' | 'trechos' | 'milhas';

interface AdvancedFilters {
  airline?: string;
  originCode?: string;
  destinationCode?: string;
  isRoundTrip?: boolean;
  cabinClass?: string;
  minPrice?: number;
  maxPrice?: number;
  minMileageQuantity?: number;
  maxMileageQuantity?: number;
  sellerType?: 'PF' | 'PJ';
  sellerVerified?: boolean;
  minSellerRating?: number;
}

interface FiltersState {
  // Home filters
  activeTypeFilter: TypeFilterId;
  activeSortFilter: SortBy;
  searchQuery: string;
  
  // Advanced filters
  advancedFilters: AdvancedFilters;
  
  // Actions
  setActiveTypeFilter: (filter: TypeFilterId) => void;
  setActiveSortFilter: (filter: SortBy) => void;
  setSearchQuery: (query: string) => void;
  setAdvancedFilters: (filters: AdvancedFilters) => void;
  updateAdvancedFilter: <K extends keyof AdvancedFilters>(key: K, value: AdvancedFilters[K]) => void;
  clearAdvancedFilters: () => void;
  resetFilters: () => void;
  hasActiveAdvancedFilters: () => boolean;
}

const initialAdvancedFilters: AdvancedFilters = {};

export const useFiltersStore = create<FiltersState>()(
  persist(
    (set, get) => ({
      activeTypeFilter: 'all',
      activeSortFilter: 'recent',
      searchQuery: '',
      advancedFilters: initialAdvancedFilters,
      
      setActiveTypeFilter: (filter) => set({ activeTypeFilter: filter }),
      setActiveSortFilter: (filter) => {
        // When selecting "milheiro_asc", auto-switch to "milhas" type
        if (filter === 'milheiro_asc') {
          set({ activeSortFilter: filter, activeTypeFilter: 'milhas' });
        } else {
          set({ activeSortFilter: filter });
        }
      },
      setSearchQuery: (query) => set({ searchQuery: query }),
      setAdvancedFilters: (filters) => set({ advancedFilters: filters }),
      updateAdvancedFilter: (key, value) => set((state) => ({
        advancedFilters: { ...state.advancedFilters, [key]: value }
      })),
      clearAdvancedFilters: () => set({ advancedFilters: initialAdvancedFilters }),
      resetFilters: () => set({
        activeTypeFilter: 'all',
        activeSortFilter: 'recent',
        searchQuery: '',
        advancedFilters: initialAdvancedFilters,
      }),
      hasActiveAdvancedFilters: () => {
        const filters = get().advancedFilters;
        return Object.values(filters).some(v => v !== undefined && v !== '');
      },
    }),
    {
      name: 'webmilhas-filters',
    }
  )
);
