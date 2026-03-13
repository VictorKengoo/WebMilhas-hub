import { useState } from 'react';
import { Briefcase, Plane } from 'lucide-react';
import { AppLayout } from '@/components/AppLayout';
import { OpportunityCard } from '@/components/OpportunityCard';
import { SubmitBidModal } from '@/components/SubmitBidModal';
import { Skeleton } from '@/components/ui/skeleton';
import { useOpenTripRequests, type TripRequest } from '@/hooks/useTripRequests';
import { useMyBids } from '@/hooks/useBids';
import { useAuthStore } from '@/stores/authStore';

const SellerOpportunities = () => {
  const { profile } = useAuthStore();
  const { data: requests, isLoading } = useOpenTripRequests();
  const { data: myBids } = useMyBids();
  const [bidModalOpen, setBidModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<TripRequest | null>(null);

  const userName = profile?.full_name?.split(' ')[0] || profile?.display_name || 'Milheiro';

  // Filter out requests from the seller themselves and check for existing bids
  const filteredRequests = requests?.filter(r => r.buyer_id !== profile?.id) || [];
  const myBidRequestIds = new Set(myBids?.map(b => b.trip_request_id) || []);

  const handleBid = (request: TripRequest) => {
    setSelectedRequest(request);
    setBidModalOpen(true);
  };

  return (
    <AppLayout>
      <div className="px-4 py-5 pb-24">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center" style={{ boxShadow: '0 4px 16px -4px hsl(199 89% 48% / 0.4)' }}>
            <Briefcase className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Olá, {userName}!</h1>
            <p className="text-sm text-muted-foreground">Oportunidades de cotação</p>
          </div>
        </div>

        {/* Opportunities Count */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-foreground">
            Pedidos Abertos
          </h2>
          <span className="text-sm text-muted-foreground">
            {filteredRequests.length} disponíveis
          </span>
        </div>

        {/* Feed */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-44 w-full rounded-3xl" />
            ))}
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="text-center py-16 px-6 rounded-3xl bg-secondary/30">
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
              <Plane className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground font-medium">Nenhum pedido disponível</p>
            <p className="text-sm text-muted-foreground mt-1">Novos pedidos aparecerão aqui</p>
          </div>
        ) : (
          <div className="space-y-4">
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

      <SubmitBidModal
        open={bidModalOpen}
        onOpenChange={setBidModalOpen}
        tripRequest={selectedRequest}
      />
    </AppLayout>
  );
};

export default SellerOpportunities;
