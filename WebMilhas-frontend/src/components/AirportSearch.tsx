import { useState, useRef, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { MapPin, Search, X, Plane, TrendingUp } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAirportsSearch, usePopularAirports, useAirportByCode } from '@/hooks/useAirports';
import type { Airport } from '@/services/airportsApi';

interface AirportSearchProps {
  value: string;
  onSelect: (code: string, name: string) => void;
  placeholder?: string;
  className?: string;
}

export function AirportSearch({ value, onSelect, placeholder = "Buscar aeroporto...", className }: AirportSearchProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const modalInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();

  const { airports: filteredAirports, isLoading } = useAirportsSearch(query, 8);
  const popularAirports = usePopularAirports();
  const selectedAirport = useAirportByCode(value || null);
  const displayValue = selectedAirport
    ? `${selectedAirport.city} (${selectedAirport.code})`
    : '';

  useEffect(() => {
    if (!isMobile) {
      const handleClickOutside = (event: MouseEvent) => {
        if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
          setIsOpen(false);
          if (!value) setQuery('');
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [value, isMobile]);

  useEffect(() => {
    if (isMobile && isOpen) {
      setTimeout(() => modalInputRef.current?.focus(), 100);
    }
  }, [isMobile, isOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    setQuery(inputValue);
    if (!isMobile) setIsOpen(true);
  };

  const handleSelect = (airport: Airport) => {
    onSelect(airport.code, airport.city);
    setQuery('');
    setIsOpen(false);
  };

  const handleFocus = () => {
    if (isMobile) {
      setIsOpen(true);
      setQuery('');
    } else {
      setIsOpen(true);
      if (value) setQuery('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const handleCloseModal = () => {
    setIsOpen(false);
    setQuery('');
  };

  const AirportList = () => (
    <>
      {isLoading && (
        <div className="p-4 text-center text-sm text-muted-foreground">Buscando...</div>
      )}
      {!isLoading && filteredAirports.length > 0 && (
        <div className={cn(
          "overflow-y-auto",
          isMobile ? "max-h-[60vh]" : "max-h-60"
        )}>
          {filteredAirports.map((airport) => (
            <button
              key={airport.code}
              type="button"
              onClick={() => handleSelect(airport)}
              className="w-full px-3 py-3 text-left hover:bg-accent/50 transition-colors flex items-center gap-3 border-b border-border/50 last:border-b-0"
            >
              <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <span className="text-sm font-bold text-primary">{airport.code}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-base font-medium text-foreground">
                  {airport.city} ({airport.code})
                </p>
                <p className="text-sm text-muted-foreground">
                  {airport.country}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
      
      {!isLoading && query && filteredAirports.length === 0 && (
        <div className="p-6 text-center">
          <p className="text-sm text-muted-foreground">Nenhum aeroporto encontrado</p>
        </div>
      )}
    </>
  );

  // Mobile: Show a clickable input that opens a modal
  if (isMobile) {
    return (
      <>
        <div className={cn("relative", className)}>
          <div
            onClick={handleFocus}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base cursor-pointer items-center"
          >
            <span className={cn(
              "flex-1 truncate",
              displayValue ? "text-foreground" : "text-muted-foreground"
            )}>
              {displayValue || placeholder}
            </span>
            {value ? (
              <MapPin size={14} className="text-muted-foreground flex-shrink-0" />
            ) : (
              <Search size={14} className="text-muted-foreground flex-shrink-0" />
            )}
          </div>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogContent className="max-w-md h-[80vh] flex flex-col p-0">
            <DialogHeader className="px-4 pt-4 pb-2 border-b border-border">
              <DialogTitle className="text-lg">Selecionar Aeroporto</DialogTitle>
            </DialogHeader>
            
            <div className="px-4 py-3">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  ref={modalInputRef}
                  type="text"
                  value={query}
                  onChange={handleInputChange}
                  placeholder="Digite cidade ou código..."
                  className="pl-9 pr-9"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      modalInputRef.current?.focus();
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              <AirportList />
              
              {!query && popularAirports.length > 0 && (
                <div className="px-4 py-2">
                  <div className="flex items-center gap-2 mb-3">
                    <TrendingUp size={16} className="text-primary" />
                    <span className="text-sm font-medium text-foreground">Destinos populares</span>
                  </div>
                  <div className="space-y-1">
                    {popularAirports.slice(0, 8).map((airport) => (
                      <button
                        key={airport.code}
                        type="button"
                        onClick={() => handleSelect(airport)}
                        className="w-full px-3 py-3 text-left hover:bg-accent/50 transition-colors flex items-center gap-3 rounded-lg"
                      >
                        <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Plane size={16} className="text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground">
                            {airport.city} ({airport.code})
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {airport.country}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  // Desktop: Original inline dropdown
  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <Input
        ref={inputRef}
        type="text"
        value={isOpen ? query : displayValue}
        onChange={handleInputChange}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="pr-8"
      />
      {value && !isOpen && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
          <MapPin size={14} />
        </div>
      )}
      
      {isOpen && filteredAirports.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-card border border-border rounded-lg shadow-lg max-h-60 overflow-y-auto">
          <AirportList />
        </div>
      )}
      
      {isOpen && query && filteredAirports.length === 0 && (
        <div className="absolute z-50 w-full mt-1 bg-card border border-border rounded-lg shadow-lg p-4 text-center">
          <p className="text-sm text-muted-foreground">Nenhum aeroporto encontrado</p>
        </div>
      )}
    </div>
  );
}