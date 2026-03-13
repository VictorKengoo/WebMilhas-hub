import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/AppLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ChevronLeft, 
  ShoppingBag, 
  Plane, 
  Calendar, 
  DollarSign,
  Star,
  MessageSquare
} from 'lucide-react';
import { apiFetch, apiJson } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Transaction {
  id: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';
  proposed_price: number;
  created_at: string;
  completed_at: string | null;
  listing: {
    id: string;
    title: string;
    airline: string;
    listing_type: 'trecho' | 'milhas';
    origin_code: string | null;
    destination_code: string | null;
    price_total: number;
    seller: {
      id: string;
      display_name: string | null;
      full_name: string | null;
    };
  };
}

const statusConfig = {
  pending: { label: 'Pendente', color: 'bg-warning/10 text-warning border-warning/30' },
  accepted: { label: 'Aceita', color: 'bg-primary/10 text-primary border-primary/30' },
  rejected: { label: 'Recusada', color: 'bg-destructive/10 text-destructive border-destructive/30' },
  completed: { label: 'Concluída', color: 'bg-success/10 text-success border-success/30' },
  cancelled: { label: 'Cancelada', color: 'bg-muted text-muted-foreground border-muted' },
};

const MyPurchases = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    if (!user) return;

    const fetchTransactions = async () => {
      const res = await apiFetch('/transactions/my');
      if (res.ok) {
        const data = (await apiJson(res)) as Transaction[] | undefined;
        if (data) setTransactions(data);
      }
      setIsLoading(false);
    };

    fetchTransactions();
  }, [user]);

  const filteredTransactions = transactions.filter(t => {
    if (activeTab === 'all') return true;
    if (activeTab === 'active') return ['pending', 'accepted'].includes(t.status);
    if (activeTab === 'completed') return t.status === 'completed';
    return true;
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  return (
    <AppLayout>
      <div className="px-4 py-4 pb-20">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            onClick={() => navigate(-1)}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold text-foreground">Minhas Compras</h1>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="all">Todas</TabsTrigger>
            <TabsTrigger value="active">Em andamento</TabsTrigger>
            <TabsTrigger value="completed">Concluídas</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Transactions List */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="h-32 w-full rounded-xl" />
            ))}
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <ShoppingBag className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Nenhuma compra encontrada
            </h3>
            <p className="text-sm text-muted-foreground max-w-xs mb-4">
              Suas compras e negociações aparecerão aqui
            </p>
            <Button onClick={() => navigate('/search')}>
              Explorar ofertas
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredTransactions.map(transaction => (
              <Card key={transaction.id} className="overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Plane className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-medium text-foreground line-clamp-1">
                          {transaction.listing.title}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {transaction.listing.airline}
                        </p>
                      </div>
                    </div>
                    <Badge className={statusConfig[transaction.status].color}>
                      {statusConfig[transaction.status].label}
                    </Badge>
                  </div>

                  {transaction.listing.origin_code && transaction.listing.destination_code && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                      <span className="font-medium">{transaction.listing.origin_code}</span>
                      <span>→</span>
                      <span className="font-medium">{transaction.listing.destination_code}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-3 border-t border-border">
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>
                          {format(new Date(transaction.created_at), "dd 'de' MMM", { locale: ptBR })}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-foreground font-medium">
                        <DollarSign className="h-4 w-4" />
                        <span>{formatCurrency(transaction.proposed_price)}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {transaction.status === 'completed' && (
                        <Button variant="outline" size="sm" onClick={() => navigate('/my-reviews')}>
                          <Star className="h-4 w-4 mr-1" />
                          Avaliar
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => navigate('/messages')}>
                        <MessageSquare className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default MyPurchases;
