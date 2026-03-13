import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Loader2, 
  CreditCard, 
  CheckCircle, 
  Coins, 
  QrCode, 
  Copy, 
  FileText,
  Clock,
  Shield,
  ChevronLeft,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { 
  createPayment, 
  pollPaymentStatus, 
  formatBRL,
  type PaymentMethod,
  type PaymentTransaction,
} from '@/services/paymentService';

interface PaymentCheckoutModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mileageQuantity: number;
  fee: number;
  feeLabel: string;
  listingId?: string;
  onPaymentSuccess: () => void;
}

type Step = 'method' | 'card_form' | 'pix_waiting' | 'boleto_waiting' | 'success';

const paymentMethods = [
  {
    id: 'pix' as PaymentMethod,
    label: 'PIX',
    description: 'Aprovação instantânea',
    icon: QrCode,
    accent: 'text-emerald-500',
    bgAccent: 'bg-emerald-500/10',
  },
  {
    id: 'credit_card' as PaymentMethod,
    label: 'Cartão de Crédito',
    description: 'Até 3x sem juros',
    icon: CreditCard,
    accent: 'text-primary',
    bgAccent: 'bg-primary/10',
  },
  {
    id: 'boleto' as PaymentMethod,
    label: 'Boleto Bancário',
    description: 'Vencimento em 3 dias',
    icon: FileText,
    accent: 'text-amber-500',
    bgAccent: 'bg-amber-500/10',
  },
];

export const PaymentCheckoutModal = ({
  open,
  onOpenChange,
  mileageQuantity,
  fee,
  feeLabel,
  listingId,
  onPaymentSuccess,
}: PaymentCheckoutModalProps) => {
  const [step, setStep] = useState<Step>('method');
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transaction, setTransaction] = useState<PaymentTransaction | null>(null);
  const [pixCode, setPixCode] = useState('');
  const [boletoUrl, setBoletoUrl] = useState('');

  // Card form state
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [installments, setInstallments] = useState('1');

  useEffect(() => {
    if (!open) {
      // Reset state when modal closes
      setTimeout(() => {
        setStep('method');
        setSelectedMethod(null);
        setIsProcessing(false);
        setTransaction(null);
        setPixCode('');
        setBoletoUrl('');
        setCardNumber('');
        setCardHolder('');
        setCardExpiry('');
        setCardCvv('');
        setInstallments('1');
      }, 300);
    }
  }, [open]);

  const handleSelectMethod = (method: PaymentMethod) => {
    setSelectedMethod(method);
    if (method === 'credit_card') {
      setStep('card_form');
    } else {
      processPayment(method);
    }
  };

  const processPayment = async (method: PaymentMethod, card?: any) => {
    setIsProcessing(true);

    try {
      const result = await createPayment({
        payment_method: method,
        amount: fee,
        description: `Taxa de publicação — ${feeLabel}`,
        listing_id: listingId,
        card,
        installments: parseInt(installments),
      });

      if (!result.success) {
        toast.error('Erro ao processar pagamento', { description: result.error });
        setIsProcessing(false);
        return;
      }

      setTransaction(result.transaction!);

      if (method === 'pix') {
        setPixCode(result.payment?.pix_copy_paste || '');
        setStep('pix_waiting');
        if (result.transaction?.id) {
          pollPaymentStatus(result.transaction.id, (status) => {
            if (status === 'completed') {
              setStep('success');
              setTimeout(() => onPaymentSuccess(), 1500);
            } else if (status === 'failed' || status === 'cancelled') {
              toast.error('Pagamento não concluído');
            }
          }).catch(() => toast.error('Timeout ao aguardar confirmação PIX'));
        }
      } else if (method === 'boleto') {
        setBoletoUrl(result.payment?.boleto_url || '');
        setStep('boleto_waiting');
      } else if (method === 'credit_card') {
        // Credit card is instant in simulation
        if (result.payment?.status === 'completed') {
          setStep('success');
          setTimeout(() => {
            onPaymentSuccess();
          }, 1500);
        }
      }
    } catch (error) {
      toast.error('Erro inesperado no pagamento');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCardSubmit = () => {
    if (!cardNumber || !cardHolder || !cardExpiry || !cardCvv) {
      toast.error('Preencha todos os campos do cartão');
      return;
    }
    const [expMonth, expYear] = cardExpiry.split('/');
    processPayment('credit_card', {
      number: cardNumber.replace(/\s/g, ''),
      holder_name: cardHolder,
      exp_month: expMonth,
      exp_year: expYear,
      cvv: cardCvv,
    });
  };

  const copyPixCode = () => {
    navigator.clipboard.writeText(pixCode);
    toast.success('Código PIX copiado!');
  };

  const formatCardNumber = (value: string) => {
    const numbers = value.replace(/\D/g, '').slice(0, 16);
    return numbers.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiry = (value: string) => {
    const numbers = value.replace(/\D/g, '').slice(0, 4);
    if (numbers.length >= 3) {
      return numbers.slice(0, 2) + '/' + numbers.slice(2);
    }
    return numbers;
  };

  const canClose = !isProcessing && step !== 'success';

  return (
    <Dialog open={open} onOpenChange={(v) => { if (canClose) onOpenChange(v); }}>
      <DialogContent className="sm:max-w-md">
        {/* Success State */}
        {step === 'success' && (
          <div className="flex flex-col items-center gap-4 py-8">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center animate-in zoom-in duration-300">
              <CheckCircle className="w-8 h-8 text-emerald-500" />
            </div>
            <p className="text-lg font-semibold text-foreground">Pagamento Aprovado!</p>
            <p className="text-sm text-muted-foreground">Seu anúncio será publicado</p>
          </div>
        )}

        {/* Method Selection */}
        {step === 'method' && (
          <>
            <DialogHeader>
              <DialogTitle className="text-center text-xl">Checkout</DialogTitle>
              <DialogDescription className="text-center">
                Escolha a forma de pagamento
              </DialogDescription>
            </DialogHeader>

            {/* Order Summary */}
            <div className="rounded-xl bg-secondary p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Coins className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm text-foreground">
                    Anúncio de {mileageQuantity.toLocaleString('pt-BR')} milhas
                  </p>
                  <p className="text-xs text-muted-foreground">{feeLabel}</p>
                </div>
              </div>
              <div className="border-t border-border pt-3 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Taxa de publicação</span>
                <span className="text-lg font-bold text-foreground">
                  {formatBRL(fee)}
                </span>
              </div>
            </div>

            {/* Payment Methods */}
            <div className="space-y-3 mt-2">
              {paymentMethods.map((method) => {
                const Icon = method.icon;
                return (
                  <button
                    key={method.id}
                    onClick={() => handleSelectMethod(method.id)}
                    disabled={isProcessing}
                    className={cn(
                      'w-full flex items-center gap-4 p-4 rounded-xl border-2 border-border',
                      'hover:border-primary/50 hover:bg-accent/50 transition-all text-left',
                      'disabled:opacity-50 disabled:cursor-not-allowed'
                    )}
                  >
                    <div className={cn('w-10 h-10 rounded-full flex items-center justify-center', method.bgAccent)}>
                      <Icon className={cn('w-5 h-5', method.accent)} />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm text-foreground">{method.label}</p>
                      <p className="text-xs text-muted-foreground">{method.description}</p>
                    </div>
                    {isProcessing && selectedMethod === method.id && (
                      <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground mt-2">
              <Shield className="w-3 h-3" />
              <span>Pagamento seguro e criptografado</span>
            </div>
          </>
        )}

        {/* Credit Card Form */}
        {step === 'card_form' && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setStep('method')}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <DialogTitle className="text-lg">Cartão de Crédito</DialogTitle>
              </div>
            </DialogHeader>

            <div className="space-y-4 mt-2">
              <div className="rounded-xl bg-secondary p-3 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total</span>
                <span className="font-bold text-foreground">{formatBRL(fee)}</span>
              </div>

              <div className="space-y-3">
                <div>
                  <Label className="text-xs">Número do cartão</Label>
                  <Input
                    placeholder="0000 0000 0000 0000"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                    maxLength={19}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label className="text-xs">Nome no cartão</Label>
                  <Input
                    placeholder="NOME COMPLETO"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                    className="mt-1"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Validade</Label>
                    <Input
                      placeholder="MM/AA"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                      maxLength={5}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">CVV</Label>
                    <Input
                      placeholder="123"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      maxLength={4}
                      type="password"
                      className="mt-1"
                    />
                  </div>
                </div>

                {fee >= 14.90 && (
                  <div>
                    <Label className="text-xs">Parcelas</Label>
                    <Select value={installments} onValueChange={setInstallments}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-card">
                        <SelectItem value="1">1x de {formatBRL(fee)} sem juros</SelectItem>
                        <SelectItem value="2">2x de {formatBRL(fee / 2)} sem juros</SelectItem>
                        {fee >= 29.90 && (
                          <SelectItem value="3">3x de {formatBRL(fee / 3)} sem juros</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

              <Button
                onClick={handleCardSubmit}
                disabled={isProcessing}
                className="w-full h-12 text-base gap-2"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processando...
                  </>
                ) : (
                  <>
                    <CreditCard size={18} />
                    Pagar {formatBRL(fee)}
                  </>
                )}
              </Button>

              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <Shield className="w-3 h-3" />
                <span>Dados protegidos com criptografia</span>
              </div>
            </div>
          </>
        )}

        {/* PIX Waiting */}
        {step === 'pix_waiting' && (
          <>
            <DialogHeader>
              <DialogTitle className="text-center text-lg">Pagamento via PIX</DialogTitle>
              <DialogDescription className="text-center">
                Copie o código e pague no app do seu banco
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 mt-2">
              <div className="rounded-xl bg-secondary p-4 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Valor</span>
                <span className="font-bold text-foreground">{formatBRL(fee)}</span>
              </div>

              {/* QR Code placeholder */}
              <div className="flex flex-col items-center gap-4">
                <div className="w-48 h-48 bg-secondary rounded-xl flex items-center justify-center border-2 border-dashed border-border">
                  <QrCode className="w-24 h-24 text-muted-foreground/30" />
                </div>

                <div className="w-full">
                  <Label className="text-xs text-muted-foreground">Código PIX Copia e Cola</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      value={pixCode}
                      readOnly
                      className="font-mono text-xs"
                    />
                    <Button variant="outline" size="icon" onClick={copyPixCode}>
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 justify-center text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Aguardando confirmação do pagamento...</span>
              </div>

              <div className="flex items-center gap-2 justify-center text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>O código expira em 30 minutos</span>
              </div>
            </div>
          </>
        )}

        {/* Boleto Waiting */}
        {step === 'boleto_waiting' && (
          <>
            <DialogHeader>
              <DialogTitle className="text-center text-lg">Boleto Bancário</DialogTitle>
              <DialogDescription className="text-center">
                Seu boleto foi gerado com sucesso
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 mt-4">
              <div className="rounded-xl bg-secondary p-4 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Valor</span>
                <span className="font-bold text-foreground">{formatBRL(fee)}</span>
              </div>

              <div className="flex flex-col items-center gap-4 py-4">
                <div className="w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center">
                  <FileText className="w-8 h-8 text-amber-500" />
                </div>
                <p className="text-sm text-center text-muted-foreground">
                  O boleto foi gerado e pode levar até 3 dias úteis para compensar.
                  Seu anúncio será publicado após a confirmação.
                </p>
              </div>

              <Button
                variant="outline"
                className="w-full gap-2"
                onClick={() => {
                  if (boletoUrl) window.open(boletoUrl, '_blank');
                  toast.info('Boleto simulado — em produção, abrirá o PDF real');
                }}
              >
                <FileText size={16} />
                Visualizar Boleto
              </Button>

              <Button
                className="w-full"
                onClick={() => {
                  onOpenChange(false);
                  toast.info('Você será notificado quando o pagamento for confirmado');
                }}
              >
                Fechar
              </Button>

              <div className="flex items-center gap-2 justify-center text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>Vencimento em 3 dias úteis</span>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
