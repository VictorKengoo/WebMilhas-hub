import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CreditCard,
  Plane,
  CheckCircle,
  Copy,
  Upload,
  Loader2,
  Shield,
  Users,
  Calendar,
} from 'lucide-react';
import { AppLayout } from '@/components/AppLayout';
import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useOrder, useUpdateOrder } from '@/hooks/useOrders';
import { useAuthStore } from '@/stores/authStore';
import { toast } from 'sonner';

const statusSteps = [
  { key: 'paid', label: 'Pago', icon: CreditCard },
  { key: 'issuing', label: 'Emitindo', icon: Plane },
  { key: 'issued', label: 'Emitido', icon: CheckCircle },
  { key: 'completed', label: 'Concluído', icon: CheckCircle },
];

const OrderTracking = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { data: order, isLoading } = useOrder(id || '');
  const updateOrder = useUpdateOrder();
  const [bookingCode, setBookingCode] = useState('');

  if (isLoading) {
    return (
      <AppLayout hideNav>
        <div className="px-4 py-4">
          <Skeleton className="h-32 w-full rounded-2xl mb-4" />
          <Skeleton className="h-48 w-full rounded-2xl mb-4" />
          <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
      </AppLayout>
    );
  }

  if (!order) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <p className="text-muted-foreground">Pedido não encontrado</p>
          <Button onClick={() => navigate(-1)} className="mt-4">Voltar</Button>
        </div>
      </AppLayout>
    );
  }

  const isBuyer = user?.id === order.buyer_id;
  const isSeller = user?.id === order.seller_id;
  const currentStepIndex = statusSteps.findIndex((s) => s.key === order.status);
  const trip = order.trip_request;

  const formatCurrency = (v: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(v);

  const handleSubmitBookingCode = () => {
    if (!bookingCode.trim()) return;
    updateOrder.mutate({
      orderId: order.id,
      updates: {
        booking_code: bookingCode.trim().toUpperCase(),
        status: 'issued',
        issued_at: new Date().toISOString(),
      },
    });
  };

  const handleComplete = () => {
    updateOrder.mutate({
      orderId: order.id,
      updates: {
        status: 'completed',
        completed_at: new Date().toISOString(),
      },
    });
  };

  const copyBookingCode = () => {
    if (order.booking_code) {
      navigator.clipboard.writeText(order.booking_code);
      toast.success('Código copiado!');
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AppHeader />
      {/* Back Header */}
      <div className="bg-card/95 backdrop-blur-lg border-b border-border px-4 py-3">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft size={20} />
          <span className="text-sm font-medium">Voltar</span>
        </button>
      </div>

      <div className="flex-1 px-4 py-4 pb-24">
        {/* Trip Info */}
        {trip && (
          <Card className="mb-4">
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-xl font-bold">{trip.origin_code}</span>
                <ArrowRight size={16} className="text-primary" />
                <span className="text-xl font-bold">{trip.destination_code}</span>
              </div>
              <div className="flex gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar size={12} />
                  {new Date(trip.departure_date).toLocaleDateString('pt-BR')}
                </span>
                <span className="flex items-center gap-1">
                  <Users size={12} />
                  {trip.passengers} pax
                </span>
              </div>
              <div className="mt-3 pt-3 border-t border-border/50">
                <span className="text-xs text-muted-foreground">Valor pago</span>
                <span className="text-lg font-bold text-primary block">{formatCurrency(order.total_price)}</span>
              </div>
            </CardContent>
          </Card>
        )}


        {/* Timeline Stepper */}
        <Card className="mb-4">
          <CardContent className="p-4">
            <h3 className="font-semibold text-foreground mb-4">Status do Pedido</h3>
            <div className="flex items-center justify-between relative">
              {/* Progress line */}
              <div className="absolute top-5 left-0 right-0 h-0.5 bg-secondary" />
              <div
                className="absolute top-5 left-0 h-0.5 bg-primary transition-all duration-500"
                style={{ width: `${(currentStepIndex / (statusSteps.length - 1)) * 100}%` }}
              />

              {statusSteps.map((step, idx) => {
                const isActive = idx <= currentStepIndex;
                const isCurrent = idx === currentStepIndex;
                const Icon = step.icon;
                return (
                  <div key={step.key} className="flex flex-col items-center relative z-10">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                        isActive
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-secondary text-muted-foreground'
                      } ${isCurrent ? 'ring-4 ring-primary/20' : ''}`}
                    >
                      <Icon size={18} />
                    </div>
                    <span className={`text-xs mt-2 font-medium ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Booking Code Display (Buyer View) */}
        {isBuyer && order.booking_code && (
          <Card className="mb-4 border-primary/20">
            <CardContent className="p-4">
              <h3 className="font-semibold text-foreground mb-2">Código Localizador</h3>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-secondary rounded-xl px-4 py-3 text-center">
                  <span className="text-2xl font-bold text-primary tracking-widest">{order.booking_code}</span>
                </div>
                <Button variant="outline" size="icon" className="h-12 w-12 rounded-xl" onClick={copyBookingCode}>
                  <Copy size={18} />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Seller: Submit Booking Code */}
        {isSeller && order.status === 'paid' && (
          <Card className="mb-4">
            <CardContent className="p-4">
              <h3 className="font-semibold text-foreground mb-1">Aguardando Emissão</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Emita o bilhete e insira o código localizador abaixo
              </p>
              <div className="space-y-3">
                <div>
                  <Label className="text-sm">Código Localizador</Label>
                  <Input
                    placeholder="Ex: ABC123"
                    value={bookingCode}
                    onChange={(e) => setBookingCode(e.target.value.toUpperCase())}
                    className="mt-1.5 bg-secondary border-0 text-center text-lg font-bold tracking-widest"
                    maxLength={10}
                  />
                </div>
                <Button
                  className="w-full h-12 btn-sky rounded-xl"
                  disabled={!bookingCode.trim() || updateOrder.isPending}
                  onClick={handleSubmitBookingCode}
                >
                  {updateOrder.isPending ? (
                    <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  ) : (
                    <Upload className="h-5 w-5 mr-2" />
                  )}
                  Confirmar Emissão
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Seller: Already issued */}
        {isSeller && order.status === 'issued' && (
          <Card className="mb-4 border-success/20 bg-success/5">
            <CardContent className="p-4 text-center">
              <CheckCircle size={32} className="text-success mx-auto mb-2" />
              <h3 className="font-semibold text-foreground">Bilhete Emitido!</h3>
              <p className="text-sm text-muted-foreground">
                Localizador: <span className="font-bold text-foreground">{order.booking_code}</span>
              </p>
            </CardContent>
          </Card>
        )}

        {/* Buyer: Confirm completion */}
        {isBuyer && order.status === 'issued' && (
          <Button
            className="w-full h-12 btn-sky rounded-xl"
            onClick={handleComplete}
            disabled={updateOrder.isPending}
          >
            {updateOrder.isPending ? (
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
            ) : (
              <CheckCircle className="h-5 w-5 mr-2" />
            )}
            Confirmar Recebimento
          </Button>
        )}

        {/* Completed */}
        {order.status === 'completed' && (
          <Card className="border-success/20 bg-success/5">
            <CardContent className="p-6 text-center">
              <CheckCircle size={40} className="text-success mx-auto mb-3" />
              <h3 className="text-lg font-bold text-foreground">Pedido Concluído!</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Boa viagem! ✈️
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default OrderTracking;
