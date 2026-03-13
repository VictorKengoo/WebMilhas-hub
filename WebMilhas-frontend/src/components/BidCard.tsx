import { Clock, Star, Trophy, ShoppingBag, MessageCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useNavigate } from 'react-router-dom';
import type { Bid } from '@/hooks/useBids';

interface BidCardProps {
  bid: Bid;
  rank: number;
  onAccept: (bid: Bid) => void;
  isAccepting?: boolean;
}

const rankStyles: Record<number, { bg: string; text: string; icon: string; label: string }> = {
  1: { bg: 'bg-warning/15 border-warning/30', text: 'text-warning', icon: '🥇', label: 'Melhor oferta' },
  2: { bg: 'bg-muted/40 border-muted-foreground/20', text: 'text-muted-foreground', icon: '🥈', label: '2º lugar' },
  3: { bg: 'bg-amber-900/10 border-amber-700/20', text: 'text-amber-600', icon: '🥉', label: '3º lugar' },
};

export function BidCard({ bid, rank, onAccept, isAccepting }: BidCardProps) {
  const navigate = useNavigate();
  const sellerName = bid.seller?.display_name || bid.seller?.full_name || 'Vendedor';
  const rating = bid.seller?.reputation_score || 0;
  const totalSales = bid.seller?.total_sales || 0;
  const totalReviews = bid.seller?.total_reviews || 0;
  const isExpired = (bid as { is_expired?: boolean }).is_expired ?? new Date(bid.expires_at) < new Date();
  const timeLeft =
    isExpired
      ? ''
      : formatDistanceToNow(new Date(bid.expires_at), { locale: ptBR });

  const formatCurrency = (v: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);

  const rankStyle = rankStyles[rank];
  const isTopThree = rank <= 3;

  return (
    <div
      className={`relative bg-card rounded-2xl overflow-hidden transition-all ${isExpired ? 'opacity-50' : ''} ${
        rank === 1 ? 'ring-2 ring-warning/40' : ''
      }`}
      style={{ boxShadow: 'var(--shadow-soft)' }}
    >
      {/* Rank Header */}
      {isTopThree && rankStyle && (
        <div className={`flex items-center justify-between px-4 py-2 border-b ${rankStyle.bg}`}>
          <div className="flex items-center gap-2">
            <span className="text-base">{rankStyle.icon}</span>
            <span className={`text-xs font-bold ${rankStyle.text}`}>{rankStyle.label}</span>
          </div>
          {rank === 1 && (
            <Badge className="bg-warning/20 text-warning border-warning/30 text-[10px] font-bold">
              <Trophy size={10} className="mr-1" />
              RECOMENDADO
            </Badge>
          )}
        </div>
      )}

      <div className="p-4">
        {/* Non-top-three rank */}
        {!isTopThree && (
          <span className="text-xs text-muted-foreground font-medium mb-2 block">#{rank}º lugar</span>
        )}

        {/* Price - THE MAIN INFO */}
        <div className={`py-3 px-4 rounded-xl mb-3 ${
          rank === 1
            ? 'bg-gradient-to-r from-warning/10 to-warning/5 border border-warning/20'
            : 'bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20'
        }`}>
          <span className="text-xs text-muted-foreground block mb-0.5">Preço Final</span>
          <span className={`text-2xl font-bold ${rank === 1 ? 'text-warning' : 'text-primary'}`}>
            {formatCurrency(bid.total_price)}
          </span>
        </div>

        {/* Seller Info Row */}
        <div
          className="flex items-center gap-3 p-3 rounded-xl bg-secondary/40 cursor-pointer hover:bg-secondary/60 transition-colors mb-3"
          onClick={() => bid.seller?.id && navigate(`/seller/${bid.seller.id}`)}
        >
          <Avatar className="h-11 w-11 border-2 border-background">
            <AvatarImage src={bid.seller?.avatar_url || ''} />
            <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-primary-foreground text-xs font-bold">
              {sellerName.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <span className="font-semibold text-foreground text-sm block truncate">{sellerName}</span>
            <div className="flex items-center gap-3 mt-0.5">
              {/* Rating */}
              {rating > 0 ? (
                <div className="flex items-center gap-1">
                  <Star size={12} className="fill-warning text-warning" />
                  <span className="text-xs font-semibold text-foreground">{Number(rating).toFixed(1)}</span>
                  <span className="text-xs text-muted-foreground">({totalReviews})</span>
                </div>
              ) : (
                <span className="text-xs text-muted-foreground">Novo</span>
              )}
              {/* Sales count */}
              <div className="flex items-center gap-1">
                <ShoppingBag size={11} className="text-muted-foreground" />
                <span className="text-xs text-muted-foreground">
                  {totalSales} {totalSales === 1 ? 'venda' : 'vendas'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Expiry */}
        <div className="flex items-center justify-between mb-3">
          <Badge
            variant="secondary"
            className={`text-xs ${isExpired ? 'bg-destructive/10 text-destructive' : 'bg-warning/10 text-warning'}`}
          >
            <Clock size={10} className="mr-1" />
            {isExpired ? 'Expirado' : `Expira em ${timeLeft}`}
          </Badge>
        </div>

        {/* NOTE: mileage_quantity is intentionally NOT shown to the buyer */}

        {/* Accept */}
        <Button
          className={`w-full h-11 rounded-xl font-semibold ${
            rank === 1
              ? 'bg-warning hover:bg-warning/90 text-warning-foreground'
              : 'btn-sky'
          }`}
          disabled={isExpired || isAccepting}
          onClick={() => onAccept(bid)}
        >
          <MessageCircle size={16} className="mr-2" />
          Aceitar e Negociar
        </Button>
      </div>
    </div>
  );
}
