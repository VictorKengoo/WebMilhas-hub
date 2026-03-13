import { useMemo, useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useListings } from '@/hooks/useListings';
import { useFiltersStore } from '@/stores/filtersStore';
import { AppLayout } from '@/components/AppLayout';
import { ListingCard } from '@/components/ListingCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, Plane, Eye, Clock, DollarSign, Star, Coins, SlidersHorizontal } from 'lucide-react';
import type { Database } from '@/integrations/supabase/types';
import { useAirportCodes } from '@/hooks/useAirports';

type ListingType = Database['public']['Enums']['listing_type'];
type SortBy = 'recent' | 'views' | 'price_asc' | 'milheiro_asc' | 'top_rated';

type TypeFilterId = 'all' | 'trechos' | 'milhas';

type TypeFilter = {
  id: TypeFilterId;
  label: string;
  value?: ListingType;
};

const typeFilters: TypeFilter[] = [
  { id: 'all', label: 'Todos' },
  { id: 'trechos', label: 'Trechos', value: 'trecho' },
  { id: 'milhas', label: 'Milhas', value: 'milhas' },
];

type SortFilter = {
  id: SortBy;
  label: string;
  icon: React.ReactNode;
};

const sortFilters: SortFilter[] = [
  { id: 'recent', label: 'Recentes', icon: <Clock size={12} /> },
  { id: 'views', label: 'Mais vistos', icon: <Eye size={12} /> },
  { id: 'price_asc', label: 'Mais baratos', icon: <DollarSign size={12} /> },
  { id: 'milheiro_asc', label: 'Milheiro barato', icon: <Coins size={12} /> },
  { id: 'top_rated', label: 'Melhores avaliados', icon: <Star size={12} /> },
];

const Home = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { profile, isAuthenticated } = useAuth();
  const { data: listings, isLoading } = useListings({ status: 'active' });
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  
  // Use persisted filters from store
  const { 
    activeTypeFilter, 
    activeSortFilter, 
    searchQuery,
    advancedFilters,
    setActiveTypeFilter,
    setActiveSortFilter,
    setSearchQuery,
    hasActiveAdvancedFilters
  } = useFiltersStore();

  const hasAdvancedFiltersActive = hasActiveAdvancedFilters();
  const matchingAirportCodes = useAirportCodes(searchQuery.trim() || null);

  // Apply filters and sorting (airport/airline search from backend via hook)
  const filteredListings = useMemo(() => {
    if (!listings) return [];
    const query = searchQuery.toLowerCase().trim();
    let results = listings.filter((listing) => {
      // Type filter
      const typeFilter = typeFilters.find(f => f.id === activeTypeFilter);
      if (typeFilter?.value && listing.listing_type !== typeFilter.value) {
        return false;
      }
      
      // Search filter
      if (query) {
        const matchesTitle = listing.title.toLowerCase().includes(query);
        const matchesAirline = listing.airline.toLowerCase().includes(query);
        const matchesOrigin = listing.origin_code && (
          matchingAirportCodes.includes(listing.origin_code) ||
          listing.origin_code.toLowerCase().includes(query)
        );
        const matchesDestination = listing.destination_code && (
          matchingAirportCodes.includes(listing.destination_code) ||
          listing.destination_code.toLowerCase().includes(query)
        );
        
        if (!matchesTitle && !matchesAirline && !matchesOrigin && !matchesDestination) {
          return false;
        }
      }

      // Advanced filters
      if (advancedFilters.airline && listing.airline !== advancedFilters.airline) {
        return false;
      }
      if (advancedFilters.originCode && listing.origin_code !== advancedFilters.originCode) {
        return false;
      }
      if (advancedFilters.destinationCode && listing.destination_code !== advancedFilters.destinationCode) {
        return false;
      }
      if (advancedFilters.isRoundTrip !== undefined && listing.is_round_trip !== advancedFilters.isRoundTrip) {
        return false;
      }
      if (advancedFilters.cabinClass && listing.cabin_class !== advancedFilters.cabinClass) {
        return false;
      }
      if (advancedFilters.minPrice && listing.price_total < advancedFilters.minPrice) {
        return false;
      }
      if (advancedFilters.maxPrice && listing.price_total > advancedFilters.maxPrice) {
        return false;
      }
      if (advancedFilters.minMileageQuantity && (listing.mileage_quantity || 0) < advancedFilters.minMileageQuantity) {
        return false;
      }
      if (advancedFilters.maxMileageQuantity && (listing.mileage_quantity || 0) > advancedFilters.maxMileageQuantity) {
        return false;
      }
      if (advancedFilters.sellerType && listing.seller?.user_type !== advancedFilters.sellerType) {
        return false;
      }
      if (advancedFilters.sellerVerified && !listing.seller?.is_verified) {
        return false;
      }
      if (advancedFilters.minSellerRating && (listing.seller?.reputation_score || 0) < advancedFilters.minSellerRating) {
        return false;
      }
      
      return true;
    });
    
    // Sort
    results = [...results].sort((a, b) => {
      switch (activeSortFilter) {
        case 'price_asc':
          return a.price_total - b.price_total;
        case 'milheiro_asc':
          // Sort by price per mile (only for listings with price_per_mile)
          const aPricePerMile = a.price_per_mile ?? Infinity;
          const bPricePerMile = b.price_per_mile ?? Infinity;
          return aPricePerMile - bPricePerMile;
        case 'views':
          return (b.views_count || 0) - (a.views_count || 0);
        case 'top_rated':
          // Sort by seller reputation (will need to join with profiles)
          return 0; // For now, maintain order - actual implementation would need seller data
        case 'recent':
        default:
          return new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime();
      }
    });
    
    return results;
  }, [listings, activeTypeFilter, activeSortFilter, searchQuery, matchingAirportCodes, advancedFilters]);

  return (
    <AppLayout>
      {/* Search bar + filters */}
      <div className="px-4 py-3" ref={searchContainerRef}>
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder={t('search.placeholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={(e) => {
              // Don't close if clicking inside the filter area
              if (searchContainerRef.current?.contains(e.relatedTarget as Node)) return;
              setIsSearchFocused(false);
            }}
            className="pl-12 pr-14 h-14 rounded-2xl bg-secondary/60 border-0 text-base focus:bg-card transition-colors"
          />
          <Button
            variant="ghost"
            size="icon"
            className={`absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-xl transition-all ${
              hasAdvancedFiltersActive 
                ? 'bg-primary text-primary-foreground shadow-md' 
                : 'bg-card shadow-sm hover:bg-secondary'
            }`}
            style={hasAdvancedFiltersActive ? { boxShadow: '0 4px 12px -4px hsl(199 89% 48% / 0.4)' } : {}}
            onClick={() => navigate('/filters')}
          >
            <SlidersHorizontal className="h-5 w-5" />
            {hasAdvancedFiltersActive && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-destructive rounded-full border-2 border-background" />
            )}
          </Button>
        </div>

        {/* Quick filters - shown on search focus */}
        {isSearchFocused && (
          <div 
            className="mt-3 animate-in fade-in slide-in-from-top-2 duration-200"
            onMouseDown={(e) => e.preventDefault()}
          >
            {/* Type filters */}
            <div className="flex flex-wrap gap-2 mb-3">
              {typeFilters.map((filter) => (
                <Button
                  key={filter.id}
                  variant={activeTypeFilter === filter.id ? 'default' : 'secondary'}
                  size="sm"
                  className={`rounded-full px-4 h-9 font-semibold transition-all duration-200 ${
                    activeTypeFilter === filter.id 
                      ? 'shadow-md' 
                      : 'hover:scale-105'
                  }`}
                  style={activeTypeFilter === filter.id ? { boxShadow: '0 4px 12px -4px hsl(199 89% 48% / 0.4)' } : {}}
                  onClick={() => setActiveTypeFilter(filter.id)}
                >
                  {filter.label}
                </Button>
              ))}
            </div>

            {/* Sort filters */}
            <div className="flex flex-wrap gap-2">
              {sortFilters.map((filter) => (
                <Button
                  key={filter.id}
                  variant={activeSortFilter === filter.id ? 'default' : 'outline'}
                  size="sm"
                  className={`rounded-full px-3 h-8 text-xs font-medium ${
                    activeSortFilter === filter.id ? '' : 'border-border/50'
                  }`}
                  onClick={() => setActiveSortFilter(filter.id)}
                >
                  {filter.icon}
                  <span className="ml-1">{filter.label}</span>
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main content */}
      <main className="px-4 py-5">
        {/* Welcome message */}
        {isAuthenticated && profile && (
          <div className="mb-6 p-4 rounded-3xl bg-gradient-to-r from-primary/10 via-primary/5 to-transparent">
            <h2 className="text-xl font-bold text-foreground">
              Olá, {profile.full_name?.split(' ')[0] || 'Viajante'}! 👋
            </h2>
            <p className="text-muted-foreground text-sm">
              Encontre as melhores ofertas de milhas
            </p>
          </div>
        )}

        {/* Results section */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-lg font-bold text-foreground">
                {activeTypeFilter === 'all' ? 'Todas as ofertas' : `${typeFilters.find(f => f.id === activeTypeFilter)?.label}`}
              </h3>
              <p className="text-sm text-muted-foreground">{filteredListings.length} anúncios encontrados</p>
            </div>
          </div>

          {isLoading ? (
            <div className="flex flex-col gap-5">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-56 w-full rounded-3xl" />
              ))}
            </div>
          ) : filteredListings.length === 0 ? (
            <div className="text-center py-16 px-6 rounded-3xl bg-secondary/30">
              <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                <Plane className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground font-medium">Nenhum anúncio encontrado</p>
              <p className="text-sm text-muted-foreground mt-1">Tente ajustar os filtros</p>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              {filteredListings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}
        </section>
      </main>
    </AppLayout>
  );
};

export default Home;
