import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Crown, Zap, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { toast } from 'sonner';
import { createPayment, formatBRL } from '@/services/paymentService';
import { useQuery } from '@tanstack/react-query';
import { apiFetch, apiJson } from '@/lib/api';

interface PlansModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export interface PlanFromApi {
  id: string;
  name: string;
  price: number;
  popular: boolean;
  features: string[];
}

const planIcons: Record<string, typeof Zap> = {
  pro: Zap,
  business: Crown,
};

export const PlansModal = ({ open, onOpenChange }: PlansModalProps) => {
  const [subscribing, setSubscribing] = useState<string | null>(null);
  const { user, fetchProfile } = useAuthStore();
  const { data: plansData } = useQuery({
    queryKey: ['paywall-plans'],
    queryFn: async () => {
      const res = await apiFetch('/paywall/plans');
      if (!res.ok) throw new Error('Erro ao carregar planos');
      return apiJson<{ plans: PlanFromApi[] }>(res);
    },
    enabled: open,
  });
  const plans = plansData?.plans ?? [];

  const handleSubscribe = async (planId: string) => {
    if (!user) return;
    const plan = plans.find((p) => p.id === planId);
    if (!plan) return;
    setSubscribing(planId);
    try {
      const result = await createPayment({
        payment_method: 'credit_card',
        amount: plan.price,
        description: `Assinatura ${plan.name} — mensal`,
        plan_id: planId,
      });
      if (result.success && result.payment?.status === 'completed') {
        toast.success(`Plano ${plan.name} ativado com sucesso!`);
        await fetchProfile(user.id);
        onOpenChange(false);
      } else {
        toast.error('Erro ao processar pagamento do plano');
      }
    } catch {
      toast.error('Erro ao assinar plano');
    } finally {
      setSubscribing(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-center text-xl">Seja Pro</DialogTitle>
          <DialogDescription className="text-center">
            Publique mais anúncios e destaque-se no marketplace
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {plans.map((plan) => {
            const Icon = planIcons[plan.id] ?? Zap;
            return (
              <div
                key={plan.id}
                className={`relative rounded-xl border-2 p-5 transition-all ${
                  plan.popular
                    ? 'border-primary bg-primary/5'
                    : 'border-border bg-card'
                }`}
              >
                {plan.popular && (
                  <Badge className="absolute -top-2.5 left-4 bg-primary text-primary-foreground text-xs">
                    Mais popular
                  </Badge>
                )}

                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    plan.popular ? 'bg-primary/10' : 'bg-secondary'
                  }`}>
                    <Icon className={`w-5 h-5 ${plan.popular ? 'text-primary' : 'text-muted-foreground'}`} />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground">{plan.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      <span className="text-2xl font-bold text-foreground">
                        {formatBRL(plan.price)}
                      </span>
                      /mês
                    </p>
                  </div>
                </div>

                <ul className="space-y-2 mb-4">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-foreground">
                      <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Button
                  onClick={() => handleSubscribe(plan.id)}
                  disabled={subscribing !== null}
                  variant={plan.popular ? 'default' : 'outline'}
                  className="w-full"
                >
                  {subscribing === plan.id ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Processando...
                    </>
                  ) : (
                    'Assinar'
                  )}
                </Button>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-center text-muted-foreground mt-2">
          O pagamento é processado de forma segura. Cancele quando quiser.
        </p>
      </DialogContent>
    </Dialog>
  );
};
