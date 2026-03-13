import { useState } from 'react';
import { Loader2, Info, ArrowRight, Plane, Ticket } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useCreateBid, useBidPreview } from '@/hooks/useBids';
import { useLancesBalance, consumeLance } from '@/hooks/useLances';
import { useAuthStore } from '@/stores/authStore';
import { useQueryClient } from '@tanstack/react-query';
import { InsufficientLancesModal } from '@/components/InsufficientLancesModal';
import { toast } from 'sonner';
import type { TripRequest } from '@/hooks/useTripRequests';

interface SubmitBidModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tripRequest: TripRequest | null;
}

const ttlOptions = [
  { value: 1, label: '1 hora' },
  { value: 3, label: '3 horas' },
  { value: 12, label: '12 horas' },
  { value: 24, label: '24 horas' },
];

export function SubmitBidModal({ open, onOpenChange, tripRequest }: SubmitBidModalProps) {
  const [mileageQuantity, setMileageQuantity] = useState<number>(0);
  const [pricePerThousand, setPricePerThousand] = useState<number>(0);
  const [pricePerThousandRaw, setPricePerThousandRaw] = useState<string>('');
  const [ttlHours, setTtlHours] = useState<number>(24);
  const [showInsufficientModal, setShowInsufficientModal] = useState(false);
  const createBid = useCreateBid();
  const { user } = useAuthStore();
  const { data: lancesBalance } = useLancesBalance();
  const queryClient = useQueryClient();
  const { data: preview } = useBidPreview(mileageQuantity, pricePerThousand);

  const calculation = preview
    ? {
        sellerTotal: preview.seller_total,
        fee: preview.platform_fee,
        buyerTotal: preview.buyer_total,
        effectiveMilleiroForBuyer: preview.effective_milleiro_for_buyer,
      }
    : null;

  const formatCurrency = (v: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);

  const handleSubmit = async () => {
    if (!tripRequest || !calculation || !user) return;

    // Check balance
    if ((lancesBalance ?? 0) <= 0) {
      setShowInsufficientModal(true);
      return;
    }

    // Consume lance first
    try {
      const success = await consumeLance(
        user.id,
        `Oferta: ${tripRequest.origin_code} → ${tripRequest.destination_code}`,
        tripRequest.id,
      );
      if (!success) {
        setShowInsufficientModal(true);
        return;
      }
      queryClient.invalidateQueries({ queryKey: ['lances-balance'] });
    } catch {
      toast.error('Erro ao consumir lance');
      return;
    }

    createBid.mutate(
      {
        trip_request_id: tripRequest.id,
        mileage_quantity: mileageQuantity,
        price_per_thousand: pricePerThousand,
        total_price: calculation.buyerTotal,
        ttl_hours: ttlHours,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
          setMileageQuantity(0);
          setPricePerThousand(0);
          setPricePerThousandRaw('');
        },
      }
    );
  };

  if (!tripRequest) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md mx-auto rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-lg">Calculadora de Oferta</DialogTitle>
          <DialogDescription>
            Monte sua oferta para este pedido
          </DialogDescription>
        </DialogHeader>

        {/* Trip Summary */}
        <div className="flex items-center justify-center gap-3 py-3 px-4 rounded-2xl bg-secondary/50">
          <span className="font-bold text-foreground">{tripRequest.origin_code}</span>
          <ArrowRight size={16} className="text-primary" />
          <span className="font-bold text-foreground">{tripRequest.destination_code}</span>
          <Badge variant="secondary" className="text-xs ml-2">
            {tripRequest.passengers} pax
          </Badge>
        </div>

        <div className="space-y-4 mt-2">
          {/* Input: Mileage Quantity */}
          <div>
            <Label className="text-sm font-medium">Quantidade de Milhas</Label>
            <Input
              type="text"
              inputMode="numeric"
              placeholder="Ex: 30.000"
              value={mileageQuantity ? mileageQuantity.toLocaleString('pt-BR') : ''}
              onChange={(e) => setMileageQuantity(Number(e.target.value.replace(/\D/g, '')))}
              className="mt-1.5 bg-secondary border-0 text-lg font-semibold tracking-wide"
            />
          </div>

          {/* Input: Price per Thousand */}
          <div>
            <Label className="text-sm font-medium">Valor do Milheiro (R$)</Label>
            <Input
              type="text"
              inputMode="decimal"
              placeholder="Ex: 25,90"
              value={pricePerThousandRaw}
              onChange={(e) => {
                const raw = e.target.value.replace(/[^\d,]/g, '');
                setPricePerThousandRaw(raw);
                const numeric = Number(raw.replace(',', '.'));
                setPricePerThousand(isNaN(numeric) ? 0 : numeric);
              }}
              className="mt-1.5 bg-secondary border-0 text-lg font-semibold tracking-wide"
            />
          </div>



          {/* Select: TTL */}
          <div>
            <Label className="text-sm font-medium">Validade da Oferta</Label>
            <Select value={String(ttlHours)} onValueChange={(v) => setTtlHours(Number(v))}>
              <SelectTrigger className="mt-1.5 bg-secondary border-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card">
                {ttlOptions.map((opt) => (
                  <SelectItem key={opt.value} value={String(opt.value)}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>


          {/* Price Preview */}
          {calculation && (
            <div className="rounded-2xl bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 p-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Sua receita</span>
                <span className="font-semibold text-foreground">{formatCurrency(calculation.sellerTotal)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-1">
                  Taxa da plataforma (5%)
                  <Tooltip>
                    <TooltipTrigger>
                      <Info size={14} className="text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="text-xs">A taxa será descontada da sua receita</p>
                    </TooltipContent>
                  </Tooltip>
                </span>
                <span className="text-muted-foreground">{formatCurrency(calculation.fee)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Milheiro efetivo p/ comprador</span>
                <span className="font-medium text-foreground">
                  {formatCurrency(calculation.effectiveMilleiroForBuyer)}
                </span>
              </div>
              <div className="border-t border-primary/20 pt-2 flex items-center justify-between">
                <span className="font-semibold text-foreground">O comprador verá</span>
                <span className="text-xl font-bold text-primary">{formatCurrency(calculation.buyerTotal)}</span>
              </div>
            </div>
          )}

          {/* Lance Balance Indicator */}
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-secondary/50 text-xs">
            <Ticket size={14} className="text-primary flex-shrink-0" />
            <span className="text-muted-foreground">
              Saldo atual: <strong className="text-foreground">{lancesBalance ?? 0} Lances</strong>. Esta ação consumirá 1 Lance.
            </span>
          </div>

          {/* Submit */}
          <Button
            className="w-full h-12 btn-sky rounded-2xl"
            disabled={!calculation || createBid.isPending}
            onClick={handleSubmit}
          >
            {createBid.isPending ? (
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
            ) : (
              <Plane className="h-5 w-5 mr-2" />
            )}
            Enviar Lance
          </Button>
        </div>
      </DialogContent>

      <InsufficientLancesModal
        open={showInsufficientModal}
        onOpenChange={setShowInsufficientModal}
      />
    </Dialog>
  );
}
