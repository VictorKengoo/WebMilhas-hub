import { Link } from 'react-router-dom';
import { Package, Plus, Eye, Heart, Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import { AppLayout } from '@/components/AppLayout';
import { useAuthStore } from '@/stores/authStore';
import { useSellerListings } from '@/hooks/useListings';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const MyListings = () => {
  const { profile } = useAuthStore();
  const { data: listings, isLoading } = useSellerListings(profile?.id || '');

  const activeListings = listings?.filter(l => l.status === 'active') || [];
  const soldListings = listings?.filter(l => l.status === 'sold') || [];
  const pendingListings = listings?.filter(l => l.status === 'pending') || [];
  const expiredListings = listings?.filter(l => l.status === 'expired') || [];

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-success/20 text-success border-success/30">Ativo</Badge>;
      case 'sold':
        return <Badge className="bg-primary/20 text-primary border-primary/30">Vendido</Badge>;
      case 'pending':
        return <Badge className="bg-warning/20 text-warning border-warning/30">Pendente</Badge>;
      case 'expired':
        return <Badge className="bg-destructive/20 text-destructive border-destructive/30">Expirado</Badge>;
      default:
        return null;
    }
  };

  const ListingItem = ({ listing }: { listing: typeof listings[0] }) => (
    <Link to={`/listing/${listing.id}`}>
      <Card className="mb-3 hover:border-primary/50 transition-all">
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground truncate">{listing.title}</h3>
              <p className="text-sm text-muted-foreground">{listing.airline}</p>
            </div>
            {getStatusBadge(listing.status || 'active')}
          </div>
          
          <div className="flex items-center justify-between mt-3">
            <span className="text-lg font-bold text-primary">
              {formatCurrency(listing.price_total)}
            </span>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Eye size={12} />
                {listing.views_count || 0}
              </span>
              <span className="flex items-center gap-1">
                <Heart size={12} />
                {listing.favorites_count || 0}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );

  const EmptyState = ({ message }: { message: string }) => (
    <div className="text-center py-12 px-6 rounded-2xl bg-secondary/30">
      <Package size={48} className="mx-auto mb-3 text-muted-foreground/30" />
      <p className="text-muted-foreground">{message}</p>
    </div>
  );

  if (isLoading) {
    return (
      <AppLayout>
        <div className="px-4 py-4">
          <Skeleton className="h-8 w-48 mb-4" />
          <Skeleton className="h-12 w-full mb-4" />
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl mb-3" />
          ))}
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="px-4 py-4 pb-24">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-foreground">Meus Anúncios</h1>
          <p className="text-sm text-muted-foreground">{listings?.length || 0} anúncios no total</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-2 mb-6">
          <div className="text-center p-3 rounded-xl bg-success/10 border border-success/20">
            <Clock size={16} className="mx-auto mb-1 text-success" />
            <span className="text-lg font-bold text-foreground">{activeListings.length}</span>
            <p className="text-[10px] text-muted-foreground">Ativos</p>
          </div>
          <div className="text-center p-3 rounded-xl bg-primary/10 border border-primary/20">
            <CheckCircle size={16} className="mx-auto mb-1 text-primary" />
            <span className="text-lg font-bold text-foreground">{soldListings.length}</span>
            <p className="text-[10px] text-muted-foreground">Vendidos</p>
          </div>
          <div className="text-center p-3 rounded-xl bg-warning/10 border border-warning/20">
            <AlertTriangle size={16} className="mx-auto mb-1 text-warning" />
            <span className="text-lg font-bold text-foreground">{pendingListings.length}</span>
            <p className="text-[10px] text-muted-foreground">Pendentes</p>
          </div>
          <div className="text-center p-3 rounded-xl bg-muted/50 border border-border">
            <Package size={16} className="mx-auto mb-1 text-muted-foreground" />
            <span className="text-lg font-bold text-foreground">{expiredListings.length}</span>
            <p className="text-[10px] text-muted-foreground">Expirados</p>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="active" className="w-full">
          <TabsList className="w-full mb-4 bg-secondary/50">
            <TabsTrigger value="active" className="flex-1">Ativos ({activeListings.length})</TabsTrigger>
            <TabsTrigger value="sold" className="flex-1">Vendidos ({soldListings.length})</TabsTrigger>
            <TabsTrigger value="other" className="flex-1">Outros ({pendingListings.length + expiredListings.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="active">
            {activeListings.length === 0 ? (
              <EmptyState message="Nenhum anúncio ativo" />
            ) : (
              activeListings.map((listing) => (
                <ListingItem key={listing.id} listing={listing} />
              ))
            )}
          </TabsContent>

          <TabsContent value="sold">
            {soldListings.length === 0 ? (
              <EmptyState message="Nenhum anúncio vendido ainda" />
            ) : (
              soldListings.map((listing) => (
                <ListingItem key={listing.id} listing={listing} />
              ))
            )}
          </TabsContent>

          <TabsContent value="other">
            {pendingListings.length === 0 && expiredListings.length === 0 ? (
              <EmptyState message="Nenhum anúncio pendente ou expirado" />
            ) : (
              <>
                {pendingListings.map((listing) => (
                  <ListingItem key={listing.id} listing={listing} />
                ))}
                {expiredListings.map((listing) => (
                  <ListingItem key={listing.id} listing={listing} />
                ))}
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
};

export default MyListings;
