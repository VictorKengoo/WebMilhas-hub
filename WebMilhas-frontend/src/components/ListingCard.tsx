import { memo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Plane, 
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Coins,
  Eye
} from 'lucide-react';
import { cabinClassLabels, CabinClass } from '@/types';
import { ReputationBadge } from './ReputationBadge';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { Tables } from '@/integrations/supabase/types';

type ListingWithSeller = Tables<'listings'> & {
  seller: Tables<'profiles'> | null;
};

interface ListingCardProps {
  listing: ListingWithSeller;
}

const airlineColors: Record<string, { bg: string; text: string; icon: string }> = {
  LATAM: { bg: 'bg-[#E7004C]/10', text: 'text-[#E7004C]', icon: 'bg-[#E7004C]' },
  GOL: { bg: 'bg-[#FF6600]/10', text: 'text-[#FF6600]', icon: 'bg-[#FF6600]' },
  Azul: { bg: 'bg-[#2080C0]/10', text: 'text-[#1A6BA8]', icon: 'bg-[#2080C0]' },
  Smiles: { bg: 'bg-[#FF6600]/10', text: 'text-[#FF6600]', icon: 'bg-[#FF6600]' },
  TudoAzul: { bg: 'bg-[#2080C0]/10', text: 'text-[#1A6BA8]', icon: 'bg-[#2080C0]' },
  'American Airlines': { bg: 'bg-[#0D6EFD]/10', text: 'text-[#0D6EFD]', icon: 'bg-[#0D6EFD]' },
  TAP: { bg: 'bg-[#00A651]/10', text: 'text-[#00A651]', icon: 'bg-[#00A651]' },
  United: { bg: 'bg-[#002244]/10', text: 'text-[#002244]', icon: 'bg-[#002244]' },
};

const cabinClassColors: Record<string, string> = {
  economy: 'bg-secondary text-secondary-foreground',
  premium_economy: 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300',
  business: 'bg-primary/10 text-primary',
  first: 'bg-gradient-to-r from-amber-100 to-yellow-50 text-amber-700 border border-amber-200 dark:from-amber-900/30 dark:to-yellow-900/20 dark:text-amber-400 dark:border-amber-700/30',
};

export const ListingCard = memo(function ListingCard({ listing }: ListingCardProps) {
  const navigate = useNavigate();
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatMiles = (value: number) => {
    return new Intl.NumberFormat('pt-BR').format(value);
  };

  const pricePerMilheiroDisplay =
    listing.price_per_milheiro != null
      ? listing.price_per_milheiro.toFixed(2)
      : listing.price_per_mile != null
        ? (listing.price_per_mile * 1000).toFixed(2)
        : null;

  const isTrecho = listing.listing_type === 'trecho';
  const cabinClass = listing.cabin_class as CabinClass | null;
  const seller = listing.seller;
  const sellerName = seller?.full_name || seller?.display_name || 'Usuário';
  const airlineStyle = airlineColors[listing.airline] || { bg: 'bg-secondary', text: 'text-secondary-foreground', icon: 'bg-primary' };

  return (
    <Link to={`/listing/${listing.id}`}>
      <div className="group relative bg-card rounded-3xl overflow-hidden transition-all duration-300 hover:translate-y-[-4px]" style={{ boxShadow: 'var(--shadow-soft)' }}>
        {/* Hover glow effect */}
        <div className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" style={{ boxShadow: 'var(--shadow-glow)' }} />
        
        <div className="relative p-5">
          {/* Header with Airline Badge, Cabin Class & Round Trip - evenly distributed */}
          <div className="flex items-center gap-2 mb-4">
            {/* Airline Badge - fixed */}
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${airlineStyle.bg} flex-shrink-0`}>
              <div className={`w-5 h-5 rounded-full ${airlineStyle.icon} flex items-center justify-center`}>
                <Plane size={10} className="text-white" />
              </div>
              <span className={`text-sm font-semibold ${airlineStyle.text}`}>{listing.airline}</span>
            </div>
            
            {/* Trip Type - grows to fill space, centered */}
            {isTrecho && (
              <div className="flex-1 flex justify-center">
                {listing.is_round_trip ? (
                  <div className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-primary/10 rounded-full">
                    <ArrowRight size={12} className="text-primary" />
                    <span className="text-primary font-medium text-xs whitespace-nowrap">Ida e volta</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-secondary rounded-full">
                    <ArrowRight size={12} className="text-muted-foreground" />
                    <span className="text-muted-foreground font-medium text-xs whitespace-nowrap">Só ida</span>
                  </div>
                )}
              </div>
            )}
            
            {/* Cabin Class - fixed */}
            {cabinClass && (
              <Badge variant="secondary" className={`${cabinClassColors[cabinClass]} rounded-full px-3 py-1.5 text-xs flex-shrink-0`}>
                {cabinClassLabels[cabinClass]}
              </Badge>
            )}
          </div>

          {/* Route or Miles Info */}
          {isTrecho ? (
            <div className="mb-4">
              {/* Route Display - Fixed grid layout for consistent alignment */}
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                {/* Origin */}
                <div className="flex flex-col items-start min-w-0">
                  <span className="text-2xl font-bold text-foreground tracking-tight">{listing.origin_code}</span>
                  <span className="text-xs text-muted-foreground mt-0.5 truncate w-full">{listing.origin_name}</span>
                </div>
                
                {/* Center icon - fixed width with arrows */}
                <div className="flex items-center w-28 flex-shrink-0">
                  {/* Left arrow for round trip */}
                  {listing.is_round_trip && (
                    <ChevronLeft size={14} className="text-primary flex-shrink-0 -mr-1" />
                  )}
                  <div className="flex-1 h-[2px] bg-gradient-to-r from-primary/30 to-primary rounded-full" />
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mx-1">
                    <Plane size={14} className="text-primary rotate-90" />
                  </div>
                  <div className="flex-1 h-[2px] bg-gradient-to-l from-primary/30 to-primary rounded-full" />
                  {/* Right arrow always present */}
                  <ChevronRight size={14} className="text-primary flex-shrink-0 -ml-1" />
                </div>
                
                {/* Destination */}
                <div className="flex flex-col items-end min-w-0">
                  <span className="text-2xl font-bold text-foreground tracking-tight">{listing.destination_code}</span>
                  <span className="text-xs text-muted-foreground mt-0.5 truncate w-full text-right">{listing.destination_name}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="mb-4">
              <h3 className="font-bold text-lg text-foreground line-clamp-2 group-hover:text-primary transition-colors mb-2">
                {listing.title}
              </h3>
              {listing.mileage_quantity && (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-full">
                    <Coins size={14} className="text-primary" />
                    <span className="text-sm font-semibold text-primary">
                      {formatMiles(listing.mileage_quantity)} milhas
                    </span>
                  </div>
                  {pricePerMilheiroDisplay && (
                    <span className="text-xs text-muted-foreground bg-secondary px-3 py-1.5 rounded-full font-medium text-center leading-tight">
                      R$ {pricePerMilheiroDisplay.replace('.', ',')}<br />por milheiro
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Price */}
          <div className="flex items-center justify-between mb-4 py-3 px-4 bg-gradient-to-r from-primary/5 to-transparent rounded-2xl">
            <div className="text-2xl font-bold text-primary tracking-tight">
              {formatCurrency(listing.price_total)}
            </div>
          </div>

          {/* Seller Info with rating on left, views on right */}
          <div className="flex items-center justify-between pt-4">
            <div className="flex items-center gap-3">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (seller) navigate(`/seller/${seller.id}`);
                }}
                className="flex items-center gap-3 hover:opacity-80 transition-opacity"
              >
                <Avatar className="h-9 w-9 border-2 border-background shadow-md">
                  <AvatarImage src={seller?.avatar_url || ''} />
                  <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-primary-foreground text-xs font-semibold">
                    {sellerName.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-semibold text-foreground truncate max-w-[100px]">
                  {sellerName}
                </span>
              </button>
              {seller && (
                <ReputationBadge
                  score={seller.reputation_score || 0}
                  reviews={[]}
                  sellerName={sellerName}
                  sellerId={seller.id}
                  size="sm"
                />
              )}
            </div>
            {listing.views_count !== null && listing.views_count > 0 && (
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Eye size={14} />
                <span className="font-medium">{listing.views_count}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
});
