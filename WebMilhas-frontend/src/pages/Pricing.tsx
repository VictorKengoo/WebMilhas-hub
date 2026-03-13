import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plane, Check, Zap, Crown, Rocket, Star, ArrowLeft, Ticket,
} from 'lucide-react';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useAuthStore } from '@/stores/authStore';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiFetch, apiJson } from '@/lib/api';

const subscriptionPlans = [
  {
    id: 'free',
    name: 'Classe Standby',
    price: 0,
    lances: 5,
    icon: Plane,
    popular: false,
    features: ['5 Lances gratuitos/mês', 'Acesso ao mural de pedidos', 'Compra de pacotes avulsos'],
  },
  {
    id: 'economica',
    name: 'Classe Econômica',
    price: 49.9,
    lances: 15,
    icon: Zap,
    popular: false,
    features: ['15 Lances por mês', 'Tudo do Free', 'Lances mais baratos que avulso'],
  },
  {
    id: 'executiva',
    name: 'Classe Executiva',
    price: 89.9,
    lances: 35,
    icon: Crown,
    popular: true,
    features: ['35 Lances por mês', 'Tudo da Econômica', 'Selo Vendedor Verificado', 'Destaque visual nas ofertas'],
  },
  {
    id: 'primeira_classe',
    name: 'Primeira Classe',
    price: 149.9,
    lances: 70,
    icon: Rocket,
    popular: false,
    features: ['70 Lances por mês', 'Tudo da Executiva', 'Radar Antecipado (5 min antes)', 'Link WhatsApp liberado'],
  },
];

const packages = [
  { id: 'pkg_5' as const, lances: 5, price: 25, discount: null },
  { id: 'pkg_10' as const, lances: 10, price: 45, discount: '10% OFF' },
  { id: 'pkg_25' as const, lances: 25, price: 100, discount: '20% OFF' },
];

const formatBRL = (v: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);

async function payPackage(pkg: (typeof packages)[0]) {
  const res = await apiFetch('/payments/create', {
    method: 'POST',
    body: JSON.stringify({
      payment_method: 'pix',
      amount: pkg.price,
      package_id: pkg.id,
    }),
  });
  if (!res.ok) {
    const err = await apiJson<{ error?: string }>(res);
    throw new Error(err?.error ?? 'Pagamento falhou');
  }
  return apiJson<{ transaction?: { lances_credited?: number } }>(res);
}

async function payPlan(plan: (typeof subscriptionPlans)[0]) {
  const res = await apiFetch('/payments/create', {
    method: 'POST',
    body: JSON.stringify({
      payment_method: 'pix',
      amount: plan.price,
      plan_id: plan.id,
    }),
  });
  if (!res.ok) {
    const err = await apiJson<{ error?: string }>(res);
    throw new Error(err?.error ?? 'Pagamento falhou');
  }
  return apiJson<{ transaction?: { lances_credited?: number } }>(res);
}

const Pricing = () => {
  const [viewMode, setViewMode] = useState<'subscriptions' | 'packages'>('subscriptions');
  const [purchasing, setPurchasing] = useState<string | null>(null);
  const { user, profile } = useAuthStore();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const handleBuyPackage = async (pkg: (typeof packages)[0]) => {
    if (!user) {
      navigate('/auth');
      return;
    }
    setPurchasing(pkg.id);
    try {
      await payPackage(pkg);
      queryClient.invalidateQueries({ queryKey: ['lances-balance'] });
      toast.success(`${pkg.lances} lances adicionados à sua carteira!`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Erro ao comprar pacote');
    }
    setPurchasing(null);
  };

  const handleSubscribe = async (plan: (typeof subscriptionPlans)[0]) => {
    if (!user) {
      navigate('/auth');
      return;
    }
    if (plan.id === 'free') return;
    setPurchasing(plan.id);
    try {
      await payPlan(plan);
      queryClient.invalidateQueries({ queryKey: ['lances-balance'] });
      toast.success(`Plano ${plan.name} ativado! ${plan.lances} lances adicionados.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Erro ao assinar plano');
    }
    setPurchasing(null);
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
          <div>
            <h1 className="text-lg font-bold text-foreground">Planos e Preços</h1>
            <p className="text-xs text-muted-foreground">Escolha como enviar suas ofertas</p>
          </div>
        </div>

        {/* Toggle */}
        <div className="flex items-center justify-center gap-3 mb-6 p-3 rounded-2xl bg-card" style={{ boxShadow: 'var(--shadow-soft)' }}>
          <Label className={`text-sm font-semibold transition-colors ${viewMode === 'subscriptions' ? 'text-primary' : 'text-muted-foreground'}`}>
            Assinaturas
          </Label>
          <Switch
            checked={viewMode === 'packages'}
            onCheckedChange={(c) => setViewMode(c ? 'packages' : 'subscriptions')}
          />
          <Label className={`text-sm font-semibold transition-colors ${viewMode === 'packages' ? 'text-primary' : 'text-muted-foreground'}`}>
            Pacotes Avulsos
          </Label>
        </div>

        {viewMode === 'subscriptions' ? (
          <div className="space-y-4">
            {subscriptionPlans.map((plan) => {
              const Icon = plan.icon;
              const isCurrent = currentPlan === plan.id || (plan.id === 'free' && currentPlan === 'free');
              return (
                <div
                  key={plan.id}
                  className={`relative rounded-2xl p-5 transition-all ${
                    plan.popular
                      ? 'bg-gradient-to-br from-primary/10 to-primary/5 ring-2 ring-primary/30'
                      : 'bg-card'
                  }`}
                  style={{ boxShadow: plan.popular ? 'var(--shadow-glow)' : 'var(--shadow-soft)' }}
                >
                  {plan.popular && (
                    <Badge className="absolute -top-2.5 right-4 bg-primary text-primary-foreground text-[11px] px-3">
                      <Star size={12} className="mr-1" /> Mais Popular
                    </Badge>
                  )}

                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      plan.popular ? 'bg-primary/15' : 'bg-secondary'
                    }`}>
                      <Icon size={20} className={plan.popular ? 'text-primary' : 'text-muted-foreground'} />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-foreground text-sm">{plan.name}</h3>
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-extrabold text-foreground">
                          {plan.price === 0 ? 'Grátis' : formatBRL(plan.price)}
                        </span>
                        {plan.price > 0 && <span className="text-xs text-muted-foreground">/mês</span>}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1">
                        <Ticket size={14} className="text-primary" />
                        <span className="text-lg font-extrabold text-primary">{plan.lances}</span>
                      </div>
                      <span className="text-[10px] text-muted-foreground">lances/mês</span>
                    </div>
                  </div>

                  <ul className="space-y-1.5 mb-4">
                    {plan.features.map((f, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs text-foreground">
                        <Check size={14} className="text-success flex-shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>

                  <Button
                    onClick={() => handleSubscribe(plan)}
                    disabled={isCurrent || purchasing !== null}
                    variant={plan.popular ? 'default' : 'outline'}
                    className={`w-full rounded-xl h-10 text-sm font-semibold ${
                      plan.popular ? 'btn-sky' : ''
                    }`}
                  >
                    {isCurrent ? 'Plano Atual' : purchasing === plan.id ? 'Processando...' : `Assinar ${plan.name}`}
                  </Button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground text-center mb-2">
              Compre lances avulsos sem compromisso mensal
            </p>
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className="flex items-center justify-between p-4 rounded-2xl bg-card"
                style={{ boxShadow: 'var(--shadow-soft)' }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Ticket size={20} className="text-primary" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-foreground">{pkg.lances} Lances</span>
                      {pkg.discount && (
                        <Badge variant="secondary" className="text-[10px] bg-success/10 text-success border-0">
                          {pkg.discount}
                        </Badge>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatBRL(pkg.price / pkg.lances)} por lance
                    </span>
                  </div>
                </div>
                <Button
                  size="sm"
                  className="rounded-xl btn-sky text-sm h-9 px-4"
                  disabled={purchasing !== null}
                  onClick={() => handleBuyPackage(pkg)}
                >
                  {purchasing === pkg.id ? '...' : formatBRL(pkg.price)}
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Pricing;
