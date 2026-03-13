import { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShoppingBag, 
  Star, 
  ChevronRight,
  Plane,
  Briefcase,
  Search,
  TrendingUp,
  Ticket,
  Globe,
  MapPin,
  Filter
} from 'lucide-react';
import { AppLayout } from '@/components/AppLayout';
import { useAuthStore } from '@/stores/authStore';
import { useSellerListings } from '@/hooks/useListings';
import { useUserReviews } from '@/hooks/useReviews';
import { useOpenTripRequests, type TripRequest } from '@/hooks/useTripRequests';
import { useMyBids } from '@/hooks/useBids';
import { useLancesBalance } from '@/hooks/useLances';
import { OpportunityCard } from '@/components/OpportunityCard';
import { SubmitBidModal } from '@/components/SubmitBidModal';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

const SellerDashboard = () => {
  const { profile } = useAuthStore();
  const { data: listings } = useSellerListings(profile?.id || '');
  const { data: reviews } = useUserReviews(profile?.id || '');
  const { data: requests, isLoading } = useOpenTripRequests();
  const { data: myBids } = useMyBids();
  const [bidModalOpen, setBidModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<TripRequest | null>(null);
  const [tripTypeFilter, setTripTypeFilter] = useState<'all' | 'nacional' | 'internacional'>('all');
  const [cabinFilter, setCabinFilter] = useState<string>('all');
  const { data: lancesBalance } = useLancesBalance();

  const soldListings = listings?.filter(l => l.status === 'sold') || [];
  const totalSales = profile?.total_sales || soldListings.length;
  const reputationScore = profile?.reputation_score || 0;
  const totalReviews = reviews?.length || 0;
  const pendingBids = myBids?.filter(b => b.status === 'pending') || [];

  const userName = profile?.full_name?.split(' ')[0] || profile?.display_name || 'Milheiro';
  const userAvatar = profile?.avatar_url || '';

  const baseRequests = requests?.filter(r => r.buyer_id !== profile?.id) || [];
  const filteredRequests = baseRequests.filter(r => {
    if (tripTypeFilter !== 'all' && (r as any).trip_type !== tripTypeFilter) return false;
    if (cabinFilter !== 'all' && r.cabin_class !== cabinFilter) return false;
    return true;
  });
  const myBidRequestIds = new Set(myBids?.map(b => b.trip_request_id) || []);

  const handleBid = (request: TripRequest) => {
    setSelectedRequest(request);
    setBidModalOpen(true);
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-[calc(100dvh-3.5rem)] px-4 pt-3 overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-3 mb-3 flex-shrink-0">
          <Avatar className="h-10 w-10 ring-2 ring-primary/20 flex-shrink-0">
            <AvatarImage src={userAvatar} />
            <AvatarFallback className="bg-primary/10 text-primary font-bold text-sm">
              {userName.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h1 className="text-base font-bold text-foreground truncate">Olá, {userName}!</h1>
            <p className="text-xs text-muted-foreground">Encontre compradores e faça ofertas</p>
          </div>
        </div>

        {/* Quick Stats - 4 col grid */}
        <div className="grid grid-cols-4 gap-2 mb-3 flex-shrink-0">
          <Link to="/wallet" className="flex flex-col items-center gap-1 py-2 rounded-xl bg-primary/10 border border-primary/20">
            <Ticket size={16} className="text-primary" />
            <span className="text-sm font-bold text-primary">{lancesBalance ?? 0}</span>
            <span className="text-[11px] text-primary/70">lances</span>
          </Link>
          <div className="flex flex-col items-center gap-1 py-2 rounded-xl bg-card border border-border/50">
            <ShoppingBag size={16} className="text-primary" />
            <span className="text-sm font-bold text-foreground">{totalSales}</span>
            <span className="text-[11px] text-muted-foreground">vendas</span>
          </div>
          <div className="flex flex-col items-center gap-1 py-2 rounded-xl bg-card border border-border/50">
            <Star size={16} className="fill-warning text-warning" />
            <span className="text-sm font-bold text-foreground">{reputationScore.toFixed(1)}</span>
            <span className="text-[11px] text-muted-foreground">({totalReviews})</span>
          </div>
          <div className="flex flex-col items-center gap-1 py-2 rounded-xl bg-card border border-border/50">
            <TrendingUp size={16} className="text-success" />
            <span className="text-sm font-bold text-foreground">{pendingBids.length}</span>
            <span className="text-[11px] text-muted-foreground">ativos</span>
          </div>
        </div>

        {/* Section Header */}
        <div className="flex items-center justify-between mb-2 flex-shrink-0">
          <div className="flex items-center gap-2">
            <Search size={16} className="text-primary" />
            <h2 className="text-sm font-bold text-foreground">Compradores Buscando</h2>
          </div>
          <Badge variant="secondary" className="text-xs">
            {filteredRequests.length}
          </Badge>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 mb-2 flex-shrink-0 flex-wrap">
          {[
            { key: 'all' as const, label: 'Todos', icon: Filter },
            { key: 'nacional' as const, label: 'Nacional', icon: MapPin },
            { key: 'internacional' as const, label: 'Internac.', icon: Globe },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setTripTypeFilter(f.key)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                tripTypeFilter === f.key
                  ? f.key === 'nacional' ? 'bg-success text-success-foreground' : f.key === 'internacional' ? 'bg-accent text-accent-foreground' : 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-muted-foreground'
              }`}
            >
              <f.icon size={12} /> {f.label}
            </button>
          ))}
          <select
            value={cabinFilter}
            onChange={(e) => setCabinFilter(e.target.value)}
            className="px-3 py-1.5 rounded-full text-xs font-semibold bg-secondary text-foreground border-0 outline-none appearance-none cursor-pointer"
          >
            <option value="all">Todas classes</option>
            <option value="economy">Econômica</option>
            <option value="premium_economy">Premium</option>
            <option value="business">Executiva</option>
            <option value="first">Primeira</option>
          </select>
        </div>

        {/* Opportunities Feed - fills remaining space */}
        <div className="flex-1 min-h-0 overflow-y-auto scrollbar-none pb-20">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-36 w-full rounded-3xl" />
              ))}
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="text-center py-10 px-6 rounded-3xl bg-secondary/30">
              <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-2">
                <Plane className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground font-medium text-sm">Nenhum pedido disponível</p>
              <p className="text-[11px] text-muted-foreground mt-1">Novos pedidos aparecerão aqui</p>
            </div>
          ) : (
            <div className="space-y-3 pb-1">
              {filteredRequests.map((request) => (
                <OpportunityCard
                  key={request.id}
                  request={request}
                  onBid={handleBid}
                  hasMyBid={myBidRequestIds.has(request.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <SubmitBidModal
        open={bidModalOpen}
        onOpenChange={setBidModalOpen}
        tripRequest={selectedRequest}
      />
    </AppLayout>
  );
};

export default SellerDashboard;
