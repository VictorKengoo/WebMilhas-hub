import { useState, useMemo } from 'react';
import { Search, Filter, X, Plane, User, Building2 } from 'lucide-react';
import { ListingFilters, Airline } from '@/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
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
import { useListingFilterOptions } from '@/hooks/useListingFilterOptions';

interface SearchFiltersProps {
  filters: ListingFilters;
  onFiltersChange: (filters: ListingFilters) => void;
  totalResults: number;
}

export function SearchFilters({
  filters,
  onFiltersChange,
  totalResults,
}: SearchFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { data: options } = useListingFilterOptions();
  const airlines = useMemo(() => options?.airlines ?? options?.all_airlines ?? [], [options]);
  const minPriceBound = options?.min_price ?? 0;
  const maxPriceBound = options?.max_price ?? 10000;
  const [priceRange, setPriceRange] = useState<[number, number]>([
    filters.minPrice ?? minPriceBound,
    filters.maxPrice ?? maxPriceBound,
  ]);

  const hasActiveFilters =
    filters.airline ||
    filters.sellerType ||
    filters.minPrice ||
    filters.maxPrice;

  const clearFilters = () => {
    onFiltersChange({ search: filters.search });
    setPriceRange([minPriceBound, maxPriceBound]);
  };

  const handlePriceChange = (value: number[]) => {
    setPriceRange([value[0], value[1]]);
  };

  const applyPriceFilter = () => {
    onFiltersChange({
      ...filters,
      minPrice: priceRange[0] > minPriceBound ? priceRange[0] : undefined,
      maxPrice: priceRange[1] < maxPriceBound ? priceRange[1] : undefined,
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Airline Filter */}
      <div>
        <label className="text-sm font-medium text-foreground mb-2 block">
          Companhia Aérea
        </label>
        <Select
          value={filters.airline || 'all'}
          onValueChange={(value) =>
            onFiltersChange({
              ...filters,
              airline: value === 'all' ? undefined : (value as Airline),
            })
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Todas as companhias" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as companhias</SelectItem>
            {airlines.map((airline) => (
              <SelectItem key={airline} value={airline}>
                <div className="flex items-center gap-2">
                  <Plane size={14} />
                  {airline}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Separator />

      {/* Seller Type Filter */}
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
              onFiltersChange({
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
              onFiltersChange({
                ...filters,
                sellerType: filters.sellerType === 'PJ' ? undefined : 'PJ',
              })
            }
          >
            <Building2 size={14} className="mr-1.5" />
            Pessoa Jurídica
          </Button>
        </div>
      </div>

      <Separator />

      {/* Price Range Filter */}
      <div>
        <label className="text-sm font-medium text-foreground mb-3 block">
          Faixa de Preço
        </label>
        <div className="px-2">
          <Slider
            value={priceRange}
            onValueChange={handlePriceChange}
            onValueCommit={applyPriceFilter}
            min={minPriceBound}
            max={maxPriceBound}
            step={100}
            className="mb-4"
          />
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>{formatCurrency(priceRange[0])}</span>
            <span>{formatCurrency(priceRange[1])}</span>
          </div>
        </div>
      </div>

      {hasActiveFilters && (
        <>
          <Separator />
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-destructive hover:text-destructive"
            onClick={clearFilters}
          >
            <X size={14} className="mr-1.5" />
            Limpar filtros
          </Button>
        </>
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            placeholder="Buscar anúncios de milhas..."
            value={filters.search || ''}
            onChange={(e) =>
              onFiltersChange({ ...filters, search: e.target.value })
            }
            className="pl-10 h-11"
          />
        </div>

        {/* Mobile Filter Button */}
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="h-11 w-11 shrink-0 lg:hidden relative"
            >
              <Filter size={18} />
              {hasActiveFilters && (
                <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-primary text-[10px] text-primary-foreground flex items-center justify-center">
                  !
                </span>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[300px]">
            <SheetHeader>
              <SheetTitle>Filtros</SheetTitle>
            </SheetHeader>
            <div className="mt-6">
              <FilterContent />
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Filters + Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{totalResults}</span>{' '}
          anúncios encontrados
        </p>

        {/* Active Filter Badges */}
        {hasActiveFilters && (
          <div className="hidden lg:flex items-center gap-2">
            {filters.airline && (
              <Badge variant="secondary" className="gap-1">
                <Plane size={12} />
                {filters.airline}
                <button
                  onClick={() =>
                    onFiltersChange({ ...filters, airline: undefined })
                  }
                  className="ml-1 hover:text-destructive"
                >
                  <X size={12} />
                </button>
              </Badge>
            )}
            {filters.sellerType && (
              <Badge variant="secondary" className="gap-1">
                {filters.sellerType === 'PF' ? (
                  <User size={12} />
                ) : (
                  <Building2 size={12} />
                )}
                {filters.sellerType === 'PF' ? 'Pessoa Física' : 'Pessoa Jurídica'}
                <button
                  onClick={() =>
                    onFiltersChange({ ...filters, sellerType: undefined })
                  }
                  className="ml-1 hover:text-destructive"
                >
                  <X size={12} />
                </button>
              </Badge>
            )}
            {(filters.minPrice || filters.maxPrice) && (
              <Badge variant="secondary" className="gap-1">
                {filters.minPrice && filters.maxPrice
                  ? `${formatCurrency(filters.minPrice)} - ${formatCurrency(
                      filters.maxPrice
                    )}`
                  : filters.minPrice
                  ? `A partir de ${formatCurrency(filters.minPrice)}`
                  : `Até ${formatCurrency(filters.maxPrice!)}`}
                <button
                  onClick={() =>
                    onFiltersChange({
                      ...filters,
                      minPrice: undefined,
                      maxPrice: undefined,
                    })
                  }
                  className="ml-1 hover:text-destructive"
                >
                  <X size={12} />
                </button>
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-muted-foreground hover:text-destructive"
              onClick={clearFilters}
            >
              Limpar todos
            </Button>
          </div>
        )}
      </div>

      {/* Desktop Sidebar Filters */}
      <div className="hidden lg:block fixed left-0 top-[180px] w-[280px] p-6 border-r border-border bg-card h-[calc(100vh-180px)] overflow-y-auto">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <Filter size={16} />
          Filtros
        </h3>
        <FilterContent />
      </div>
    </div>
  );
}
