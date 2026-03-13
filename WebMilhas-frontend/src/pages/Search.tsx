import { useState, useMemo } from 'react';
import { Search as SearchIcon, Filter, X, Plane, User, Building2, Eye, MessageSquare, TrendingUp } from 'lucide-react';
import { AppLayout } from '@/components/AppLayout';
import { ListingCard } from '@/components/ListingCard';
import { useListings } from '@/hooks/useListings';
import { ListingFilters, Airline } from '@/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { useAirportCodes, useAirlineNames } from '@/hooks/useAirports';

const airlines: Airline[] = [
  'LATAM',
  'GOL',
  'Azul',
  'Smiles',
  'TudoAzul',
  'American Airlines',
  'TAP',
  'United',
];

const Search = () => {
  const [filters, setFilters] = useState<ListingFilters>({});
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const { data: allListings, isLoading } = useListings({ status: 'active' });
  const matchingAirportCodes = useAirportCodes(filters.search?.trim() || null);
  const matchingAirlines = useAirlineNames(filters.search?.trim() || null);

  const filteredListings = useMemo(() => {
    if (!allListings) return [];
    let results = allListings.filter((listing) => {
      if (filters.search) {
        const searchLower = filters.search.toLowerCase().trim();
        
        const matchesTitle = listing.title.toLowerCase().includes(searchLower);
        const sellerName = listing.seller.full_name || listing.seller.display_name || '';
        const matchesSeller = sellerName.toLowerCase().includes(searchLower);
        
        const matchesOriginByCity = listing.origin_code && matchingAirportCodes.includes(listing.origin_code);
        const matchesDestinationByCity = listing.destination_code && matchingAirportCodes.includes(listing.destination_code);
        const matchesOriginDirect = listing.origin_code?.toLowerCase().includes(searchLower);
        const matchesDestinationDirect = listing.destination_code?.toLowerCase().includes(searchLower);
        
        const matchesAirlineByAlias = matchingAirlines.includes(listing.airline);
        const matchesAirlineDirect = listing.airline.toLowerCase().includes(searchLower);
        
        const hasMatch = 
          matchesTitle || 
          matchesSeller || 
          matchesOriginByCity || 
          matchesDestinationByCity ||
          matchesOriginDirect ||
          matchesDestinationDirect ||
          matchesAirlineByAlias ||
          matchesAirlineDirect;
          
        if (!hasMatch) {
          return false;
        }
      }

      if (filters.listingType && listing.listing_type !== filters.listingType) {
        return false;
      }

      if (filters.airline && listing.airline !== filters.airline) {
        return false;
      }

      if (filters.sellerType && listing.seller.user_type !== filters.sellerType) {
        return false;
      }

      if (filters.minPrice && listing.price_total < filters.minPrice) {
        return false;
      }
      if (filters.maxPrice && listing.price_total > filters.maxPrice) {
        return false;
      }

      return true;
    });

    // Sort results (dependency on matchingAirportCodes/matchingAirlines is via closure)
    if (filters.sortBy) {
      results = [...results].sort((a, b) => {
        switch (filters.sortBy) {
          case 'price_asc':
            return a.price_total - b.price_total;
          case 'price_desc':
            return b.price_total - a.price_total;
          case 'views':
            return (b.views_count || 0) - (a.views_count || 0);
          case 'contacts':
            return (b.favorites_count || 0) - (a.favorites_count || 0);
          case 'recent':
          default:
            return new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime();
        }
      });
    }

    return results;
  }, [allListings, filters, matchingAirportCodes, matchingAirlines]);

  const hasActiveFilters =
    filters.listingType ||
    filters.airline ||
    filters.sellerType ||
    filters.minPrice ||
    filters.maxPrice;

  const clearFilters = () => {
    setFilters({});
    setIsFilterOpen(false);
  };

  return (
    <AppLayout>
      <div className="px-4 py-4 pb-20">
        {/* Search Header - Same style as Home */}
        <div className="relative mb-4">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="Buscar por rota, cidade ou companhia..."
            value={filters.search || ''}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="pl-12 pr-14 h-14 rounded-2xl bg-secondary/60 border-0 text-base focus:bg-card transition-colors"
          />
          <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={`absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-xl ${
                  hasActiveFilters ? 'bg-primary text-primary-foreground' : 'bg-card shadow-sm'
                }`}
              >
                <Filter className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[85vh] rounded-t-3xl">
              <SheetHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <SheetTitle>Filtros</SheetTitle>
                  {hasActiveFilters && (
                    <Button variant="ghost" size="sm" onClick={clearFilters}>
                      Limpar tudo
                    </Button>
                  )}
                </div>
              </SheetHeader>

              <div className="space-y-6 overflow-y-auto max-h-[calc(85vh-120px)] pb-8">
                {/* Listing Type */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-3 block">
                    Tipo de Anúncio
                  </label>
                  <div className="flex gap-2">
                    <Button
                      variant={filters.listingType === 'trecho' ? 'default' : 'outline'}
                      size="sm"
                      className="flex-1"
                      onClick={() =>
                        setFilters({
                          ...filters,
                          listingType: filters.listingType === 'trecho' ? undefined : 'trecho',
                        })
                      }
                    >
                      <Plane size={14} className="mr-1.5" />
                      Trechos
                    </Button>
                    <Button
                      variant={filters.listingType === 'milhas' ? 'default' : 'outline'}
                      size="sm"
                      className="flex-1"
                      onClick={() =>
                        setFilters({
                          ...filters,
                          listingType: filters.listingType === 'milhas' ? undefined : 'milhas',
                        })
                      }
                    >
                      Milhas
                    </Button>
                  </div>
                </div>

                <Separator />

                {/* Airline */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-3 block">
                    Companhia Aérea
                  </label>
                  <Select
                    value={filters.airline || 'all'}
                    onValueChange={(value) =>
                      setFilters({ ...filters, airline: (value === 'all' ? undefined : value) as Airline | undefined })
                    }
                  >
                    <SelectTrigger className="h-11 rounded-xl">
                      <SelectValue placeholder="Todas as companhias" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas</SelectItem>
                      {airlines.map((airline) => (
                        <SelectItem key={airline} value={airline}>
                          {airline}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                {/* Price Range */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-3 block">
                    Faixa de Preço
                  </label>
                  <div className="flex gap-3">
                    <div className="flex-1">
                      <Input
                        type="number"
                        placeholder="Mínimo"
                        value={filters.minPrice || ''}
                        onChange={(e) =>
                          setFilters({
                            ...filters,
                            minPrice: e.target.value
                              ? Number(e.target.value)
                              : undefined,
                          })
                        }
                        className="h-11 rounded-xl"
                      />
                    </div>
                    <div className="flex-1">
                      <Input
                        type="number"
                        placeholder="Máximo"
                        value={filters.maxPrice || ''}
                        onChange={(e) =>
                          setFilters({
                            ...filters,
                            maxPrice: e.target.value
                              ? Number(e.target.value)
                              : undefined,
                          })
                        }
                        className="h-11 rounded-xl"
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Seller Type */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-3 block">
                    Tipo de Vendedor
                  </label>
                  <div className="flex gap-2">
                    <Button
                      variant={filters.sellerType === 'PF' ? 'default' : 'outline'}
                      size="sm"
                      className="flex-1"
                      onClick={() =>
                        setFilters({
                          ...filters,
                          sellerType: filters.sellerType === 'PF' ? undefined : 'PF',
                        })
                      }
                    >
                      <User size={14} className="mr-1.5" />
                      Pessoa Física
                    </Button>
                    <Button
                      variant={filters.sellerType === 'PJ' ? 'default' : 'outline'}
                      size="sm"
                      className="flex-1"
                      onClick={() =>
                        setFilters({
                          ...filters,
                          sellerType: filters.sellerType === 'PJ' ? undefined : 'PJ',
                        })
                      }
                    >
                      <Building2 size={14} className="mr-1.5" />
                      Empresa
                    </Button>
                  </div>
                </div>

                <Separator />

                {/* Sort By */}
                <div>
                  <label className="text-sm font-medium text-foreground mb-3 block">
                    Ordenar por
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant={filters.sortBy === 'recent' || !filters.sortBy ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setFilters({ ...filters, sortBy: 'recent' })}
                    >
                      Mais recentes
                    </Button>
                    <Button
                      variant={filters.sortBy === 'price_asc' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setFilters({ ...filters, sortBy: 'price_asc' })}
                    >
                      Menor preço
                    </Button>
                    <Button
                      variant={filters.sortBy === 'price_desc' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setFilters({ ...filters, sortBy: 'price_desc' })}
                    >
                      Maior preço
                    </Button>
                    <Button
                      variant={filters.sortBy === 'views' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setFilters({ ...filters, sortBy: 'views' })}
                    >
                      <Eye size={14} className="mr-1.5" />
                      Mais vistos
                    </Button>
                  </div>
                </div>
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-4 bg-card border-t border-border">
                <Button
                  className="w-full h-12"
                  onClick={() => setIsFilterOpen(false)}
                >
                  Ver {filteredListings.length} resultados
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>

        {/* Quick Filters - Wrap to fit all */}
        <div className="flex flex-wrap gap-2 mb-4">
          <Button
            variant={filters.sortBy === 'views' ? 'default' : 'secondary'}
            size="sm"
            className="rounded-full px-4 h-9"
            onClick={() => setFilters({ ...filters, sortBy: filters.sortBy === 'views' ? undefined : 'views' })}
          >
            <Eye size={14} className="mr-1.5" />
            Mais vistos
          </Button>
          <Button
            variant={filters.sortBy === 'price_asc' ? 'default' : 'secondary'}
            size="sm"
            className="rounded-full px-4 h-9"
            onClick={() => setFilters({ ...filters, sortBy: filters.sortBy === 'price_asc' ? undefined : 'price_asc' })}
          >
            Mais baratos
          </Button>
          <Button
            variant={filters.sortBy === 'recent' ? 'default' : 'secondary'}
            size="sm"
            className="rounded-full px-4 h-9"
            onClick={() => setFilters({ ...filters, sortBy: filters.sortBy === 'recent' ? undefined : 'recent' })}
          >
            Recentes
          </Button>
        </div>

        {/* Active Filters */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-2 mb-4">
            {filters.listingType && (
              <Badge variant="secondary" className="gap-1">
                {filters.listingType === 'trecho' ? 'Trechos' : 'Milhas'}
                <X
                  size={12}
                  className="cursor-pointer"
                  onClick={() => setFilters({ ...filters, listingType: undefined })}
                />
              </Badge>
            )}
            {filters.airline && (
              <Badge variant="secondary" className="gap-1">
                {filters.airline}
                <X
                  size={12}
                  className="cursor-pointer"
                  onClick={() => setFilters({ ...filters, airline: undefined })}
                />
              </Badge>
            )}
            {filters.sellerType && (
              <Badge variant="secondary" className="gap-1">
                {filters.sellerType === 'PF' ? 'Pessoa Física' : 'Empresa'}
                <X
                  size={12}
                  className="cursor-pointer"
                  onClick={() => setFilters({ ...filters, sellerType: undefined })}
                />
              </Badge>
            )}
            {(filters.minPrice || filters.maxPrice) && (
              <Badge variant="secondary" className="gap-1">
                {filters.minPrice && filters.maxPrice
                  ? `R$${filters.minPrice} - R$${filters.maxPrice}`
                  : filters.minPrice
                  ? `A partir de R$${filters.minPrice}`
                  : `Até R$${filters.maxPrice}`}
                <X
                  size={12}
                  className="cursor-pointer"
                  onClick={() =>
                    setFilters({ ...filters, minPrice: undefined, maxPrice: undefined })
                  }
                />
              </Badge>
            )}
          </div>
        )}

        {/* Results Count */}
        <p className="text-sm text-muted-foreground mb-4">
          <span className="font-medium text-foreground">{filteredListings.length}</span> anúncios
        </p>

        {/* Listings */}
        {isLoading ? (
          <div className="flex flex-col gap-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-48 w-full rounded-xl" />
            ))}
          </div>
        ) : filteredListings.length > 0 ? (
          <div className="flex flex-col gap-6">
            {filteredListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-3">
              <SearchIcon size={24} className="text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-foreground mb-1">
              Nenhum resultado encontrado
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Tente ajustar os filtros ou buscar por outro termo
            </p>
            {hasActiveFilters && (
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Limpar filtros
              </Button>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Search;
