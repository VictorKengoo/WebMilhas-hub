import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Ticket, CreditCard, TrendingDown, TrendingUp, Plane,
} from 'lucide-react';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthStore } from '@/stores/authStore';
import { useLancesBalance, useLanceHistory } from '@/hooks/useLances';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const Wallet = () => {
  const navigate = useNavigate();
  const { profile } = useAuthStore();
  const { data: balance, isLoading: balanceLoading } = useLancesBalance();
  const { data: history, isLoading: historyLoading } = useLanceHistory();

  const planLabels: Record<string, string> = {
    free: 'Classe Standby',
    economica: 'Classe Econômica',
    executiva: 'Classe Executiva',
    primeira_classe: 'Primeira Classe',
  };

  const currentPlan = profile?.subscription_plan || 'free';

  return (
    <AppLayout>
      <div className="flex flex-col min-h-[calc(100dvh-8rem)] px-4 pt-4 pb-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => navigate(-1)}>
            <ArrowLeft size={20} />
          </Button>
          <h1 className="text-lg font-bold text-foreground">Minha Carteira</h1>
        </div>

        {/* Hero Balance Card */}
        <div
          className="rounded-3xl p-6 mb-4 relative overflow-hidden"
          style={{
            background: 'var(--gradient-sky)',
            boxShadow: 'var(--shadow-glow)',
          }}
        >
          <Plane size={80} className="absolute -right-2 -bottom-2 text-white/10 rotate-12" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-1">
              <Ticket size={18} className="text-white/80" />
              <span className="text-sm font-medium text-white/80">Saldo Disponível</span>
            </div>
            {balanceLoading ? (
              <Skeleton className="h-12 w-24 bg-white/20" />
            ) : (
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-extrabold text-white">{balance ?? 0}</span>
                <span className="text-lg font-semibold text-white/70">Lances</span>
              </div>
            )}
            <div className="mt-3 flex items-center gap-2">
              <Badge className="bg-white/20 text-white border-0 text-xs">
                {planLabels[currentPlan] || 'Classe Standby'}
              </Badge>
            </div>
          </div>
        </div>

        {/* CTA */}
        <Button
          className="w-full h-12 rounded-2xl btn-sky mb-6 text-sm font-semibold"
          onClick={() => navigate('/pricing')}
        >
          <CreditCard size={18} className="mr-2" />
          Adicionar mais Lances
        </Button>

        {/* Usage History */}
        <div className="flex-1">
          <h2 className="text-sm font-bold text-foreground mb-3">Histórico de Uso</h2>

          {historyLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-14 w-full rounded-xl" />
              ))}
            </div>
          ) : !history?.length ? (
            <div className="text-center py-10 rounded-2xl bg-secondary/30">
              <Ticket size={32} className="mx-auto mb-2 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Nenhuma movimentação ainda</p>
            </div>
          ) : (
            <div className="space-y-2">
              {history.map((tx: any) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-card"
                  style={{ boxShadow: 'var(--shadow-sm)' }}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      tx.amount > 0 ? 'bg-success/10' : 'bg-destructive/10'
                    }`}>
                      {tx.amount > 0 ? (
                        <TrendingUp size={16} className="text-success" />
                      ) : (
                        <TrendingDown size={16} className="text-destructive" />
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-medium text-foreground line-clamp-1">
                        {tx.description || (tx.amount > 0 ? 'Crédito adicionado' : 'Lance utilizado')}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {format(new Date(tx.created_at), "dd MMM, HH:mm", { locale: ptBR })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-sm font-bold ${tx.amount > 0 ? 'text-success' : 'text-destructive'}`}>
                      {tx.amount > 0 ? '+' : ''}{tx.amount}
                    </span>
                    <p className="text-[10px] text-muted-foreground">saldo: {tx.balance_after}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default Wallet;
