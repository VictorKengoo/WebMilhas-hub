import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { AppLayout } from '@/components/AppLayout';
import { 
  Plane, 
  Coins, 
  CalendarIcon,
  Users,
  ChevronRight,
  Loader2,
  CheckCircle,
  ExternalLink,
  Home
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { 
  useCreateTrechoListing, 
  useCreateMilhasListing,
  trechoListingSchema,
  milhasListingSchema,
  type TrechoListingInput,
  type MilhasListingInput 
} from '@/hooks/useCreateListing';
import { AirportSearch } from '@/components/AirportSearch';
import { PaymentCheckoutModal } from '@/components/PaymentCheckoutModal';
import { checkPaywall, markFreeAdUsed, calculateFee } from '@/hooks/usePaywall';
import { useAuthStore } from '@/stores/authStore';
import { toast } from 'sonner';

const airlines = [
  'LATAM',
  'GOL',
  'Azul',
  'Smiles',
  'TudoAzul',
  'American Airlines',
  'TAP',
  'United',
];

const cabinClasses = [
  { value: 'economy', label: 'Econômica' },
  { value: 'premium_economy', label: 'Premium Economy' },
  { value: 'business', label: 'Executiva' },
  { value: 'first', label: 'Primeira Classe' },
] as const;

const CreateListing = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [listingType, setListingType] = useState<'trecho' | 'milhas'>('trecho');
  const [departureDateOpen, setDepartureDateOpen] = useState(false);
  const [returnDateOpen, setReturnDateOpen] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [createdListingId, setCreatedListingId] = useState<string | null>(null);
  
  // Paywall state
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [pendingSubmit, setPendingSubmit] = useState<{ type: 'trecho' | 'milhas'; data: any } | null>(null);
  const [paywallFee, setPaywallFee] = useState(0);
  const [paywallFeeLabel, setPaywallFeeLabel] = useState('');
  const [paywallMileage, setPaywallMileage] = useState(0);
  const [isCheckingPaywall, setIsCheckingPaywall] = useState(false);
  
  const handleListingCreated = async (listingId: string) => {
    if (!user) return;
    
    // If this was a free first ad, mark it
    if (pendingSubmit) {
      const mileage = pendingSubmit.type === 'milhas' 
        ? pendingSubmit.data.mileage_quantity 
        : 0;
      const result = await checkPaywall(user.id, mileage);
      if (result.reason === 'free_first_ad') {
        await markFreeAdUsed(user.id);
      }
    }
    
    setCreatedListingId(listingId);
    setSuccessDialogOpen(true);
    setPendingSubmit(null);
  };
  
  const createTrechoMutation = useCreateTrechoListing(handleListingCreated);
  const createMilhasMutation = useCreateMilhasListing(handleListingCreated);

  // Trecho form
  const trechoForm = useForm<TrechoListingInput>({
    resolver: zodResolver(trechoListingSchema),
    defaultValues: {
      listing_type: 'trecho',
      title: '',
      description: '',
      price_total: 0,
      airline: '',
      cabin_class: 'economy',
      origin_code: '',
      origin_name: '',
      destination_code: '',
      destination_name: '',
      departure_date: '',
      return_date: '',
      is_round_trip: true,
      passengers: 1,
    },
  });

  // Milhas form
  const milhasForm = useForm<MilhasListingInput>({
    resolver: zodResolver(milhasListingSchema),
    defaultValues: {
      listing_type: 'milhas',
      title: '',
      description: '',
      price_total: 0,
      airline: '',
      mileage_quantity: 0,
    },
  });

  const isRoundTrip = trechoForm.watch('is_round_trip');

  // Paywall check before actual submit
  const handlePaywallCheck = async (type: 'trecho' | 'milhas', data: any) => {
    if (!user) return;
    setIsCheckingPaywall(true);
    
    // For trecho, mileage is 0 (use min fee)
    const mileage = type === 'milhas' ? data.mileage_quantity : 0;
    const result = await checkPaywall(user.id, mileage);
    setIsCheckingPaywall(false);
    
    if (result.allowed) {
      // Free first ad or subscription — publish directly
      setPendingSubmit({ type, data });
      if (type === 'trecho') {
        if (!data.title || data.title.length < 10) {
          data.title = `${data.origin_code || 'Origem'} → ${data.destination_code || 'Destino'}`;
        }
        createTrechoMutation.mutate(data);
      } else {
        if (!data.title || data.title.length < 10) {
          data.title = `${data.mileage_quantity?.toLocaleString() || 0} milhas ${data.airline}`;
        }
        createMilhasMutation.mutate(data);
      }
      if (result.reason === 'free_first_ad') {
        toast.success('🎉 Primeiro anúncio grátis! Publicando...');
      }
    } else {
      // Payment required — show checkout
      const fee = calculateFee(mileage);
      setPaywallFee(fee.amount);
      setPaywallFeeLabel(fee.label);
      setPaywallMileage(mileage);
      setPendingSubmit({ type, data });
      setCheckoutOpen(true);
    }
  };

  const handlePaymentSuccess = async () => {
    if (!pendingSubmit || !user) return;
    setCheckoutOpen(false);
    
    const { type, data } = pendingSubmit;
    
    // Auto-generate title and create listing (payment already recorded by edge function)
    if (type === 'trecho') {
      if (!data.title || data.title.length < 10) {
        data.title = `${data.origin_code || 'Origem'} → ${data.destination_code || 'Destino'}`;
      }
      createTrechoMutation.mutate(data, {
        onSuccess: async (listingData) => {
          if (listingData?.id) {
            setCreatedListingId(listingData.id);
            setSuccessDialogOpen(true);
          }
          setPendingSubmit(null);
        },
      });
    } else {
      if (!data.title || data.title.length < 10) {
        data.title = `${data.mileage_quantity?.toLocaleString() || 0} milhas ${data.airline}`;
      }
      createMilhasMutation.mutate(data, {
        onSuccess: async (listingData) => {
          if (listingData?.id) {
            setCreatedListingId(listingData.id);
            setSuccessDialogOpen(true);
          }
          setPendingSubmit(null);
        },
      });
    }
  };

  const onSubmitTrecho = (data: TrechoListingInput) => {
    handlePaywallCheck('trecho', data);
  };

  const onSubmitMilhas = (data: MilhasListingInput) => {
    handlePaywallCheck('milhas', data);
  };

  const onTrechoError = () => {
    const errors = trechoForm.formState.errors;
    const firstError = Object.values(errors)[0];
    if (firstError?.message) {
      import('sonner').then(({ toast }) => {
        toast.error('Preencha os campos obrigatórios', {
          description: String(firstError.message),
        });
      });
    }
  };

  const onMilhasError = () => {
    const errors = milhasForm.formState.errors;
    const firstError = Object.values(errors)[0];
    if (firstError?.message) {
      import('sonner').then(({ toast }) => {
        toast.error('Preencha os campos obrigatórios', {
          description: String(firstError.message),
        });
      });
    }
  };

  return (
    <AppLayout>
      <div className="px-4 py-6">
        <h1 className="text-xl font-bold text-foreground mb-2">
          Criar Anúncio
        </h1>
        <p className="text-sm text-muted-foreground mb-6">
          Escolha o tipo de anúncio que deseja criar
        </p>

        <Tabs value={listingType} onValueChange={(v) => setListingType(v as 'trecho' | 'milhas')}>
          <TabsList className="grid w-full grid-cols-2 h-12 mb-6">
            <TabsTrigger value="trecho" className="gap-2">
              <Plane size={16} />
              Trecho
            </TabsTrigger>
            <TabsTrigger value="milhas" className="gap-2">
              <Coins size={16} />
              Milhas
            </TabsTrigger>
          </TabsList>

          {/* Trecho Form */}
          <TabsContent value="trecho">
            <Form {...trechoForm}>
              <form onSubmit={trechoForm.handleSubmit(onSubmitTrecho, onTrechoError)} className="space-y-4">
                {/* Route */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Rota</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField
                        control={trechoForm.control}
                        name="origin_code"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs text-muted-foreground">Origem</FormLabel>
                            <FormControl>
                              <AirportSearch
                                value={field.value}
                                onSelect={(code, name) => {
                                  field.onChange(code);
                                  trechoForm.setValue('origin_name', name);
                                }}
                                placeholder="Buscar cidade ou código..."
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={trechoForm.control}
                        name="destination_code"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs text-muted-foreground">Destino</FormLabel>
                            <FormControl>
                              <AirportSearch
                                value={field.value}
                                onSelect={(code, name) => {
                                  field.onChange(code);
                                  trechoForm.setValue('destination_name', name);
                                }}
                                placeholder="Buscar cidade ou código..."
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={trechoForm.control}
                      name="is_round_trip"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between">
                          <FormLabel>Ida e volta</FormLabel>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                {/* Details */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Detalhes</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={trechoForm.control}
                      name="airline"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Companhia Aérea</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger className="mt-1">
                                <SelectValue placeholder="Selecione" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="bg-card">
                              {airlines.map((airline) => (
                                <SelectItem key={airline} value={airline}>
                                  {airline}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={trechoForm.control}
                      name="cabin_class"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Classe</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger className="mt-1">
                                <SelectValue placeholder="Selecione" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="bg-card">
                              {cabinClasses.map((cabin) => (
                                <SelectItem key={cabin.value} value={cabin.value}>
                                  {cabin.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-3">
                      <FormField
                        control={trechoForm.control}
                        name="departure_date"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel className="flex items-center gap-1">
                              <CalendarIcon size={12} />
                              Data ida
                            </FormLabel>
                            <Popover open={departureDateOpen} onOpenChange={setDepartureDateOpen}>
                              <PopoverTrigger asChild>
                                <FormControl>
                                  <Button
                                    variant="outline"
                                    className={cn(
                                      "w-full pl-3 text-left font-normal mt-1 bg-secondary border-0",
                                      !field.value && "text-muted-foreground"
                                    )}
                                  >
                                    {field.value ? (
                                      format(new Date(field.value + 'T00:00:00'), "dd/MM/yyyy", { locale: ptBR })
                                    ) : (
                                      <span>dd/mm/aaaa</span>
                                    )}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                  </Button>
                                </FormControl>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                  mode="single"
                                  selected={field.value ? new Date(field.value + 'T00:00:00') : undefined}
                                  onSelect={(date) => {
                                    field.onChange(date ? format(date, 'yyyy-MM-dd') : '');
                                    // Clear return date if it's now invalid
                                    const returnDate = trechoForm.getValues('return_date');
                                    if (date && returnDate && new Date(returnDate) <= date) {
                                      trechoForm.setValue('return_date', '');
                                    }
                                    setDepartureDateOpen(false);
                                  }}
                                  disabled={(date) => date < new Date()}
                                  initialFocus
                                  className={cn("p-3 pointer-events-auto")}
                                  locale={ptBR}
                                />
                              </PopoverContent>
                            </Popover>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      {isRoundTrip && (
                        <FormField
                          control={trechoForm.control}
                          name="return_date"
                          render={({ field }) => {
                            const departureDate = trechoForm.watch('departure_date');
                            const minReturnDate = departureDate 
                              ? new Date(new Date(departureDate).getTime() + 24 * 60 * 60 * 1000) // day after departure
                              : new Date();
                            
                            return (
                              <FormItem className="flex flex-col">
                                <FormLabel className="flex items-center gap-1">
                                  <CalendarIcon size={12} />
                                  Data volta
                                </FormLabel>
                                <Popover open={returnDateOpen} onOpenChange={setReturnDateOpen}>
                                  <PopoverTrigger asChild>
                                    <FormControl>
                                      <Button
                                        variant="outline"
                                        className={cn(
                                          "w-full pl-3 text-left font-normal mt-1 bg-secondary border-0",
                                          !field.value && "text-muted-foreground"
                                        )}
                                      >
                                        {field.value ? (
                                          format(new Date(field.value + 'T00:00:00'), "dd/MM/yyyy", { locale: ptBR })
                                        ) : (
                                          <span>dd/mm/aaaa</span>
                                        )}
                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                      </Button>
                                    </FormControl>
                                  </PopoverTrigger>
                                  <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar
                                      mode="single"
                                      selected={field.value ? new Date(field.value + 'T00:00:00') : undefined}
                                      onSelect={(date) => {
                                        field.onChange(date ? format(date, 'yyyy-MM-dd') : '');
                                        setReturnDateOpen(false);
                                      }}
                                      disabled={(date) => date < minReturnDate}
                                      initialFocus
                                      className={cn("p-3 pointer-events-auto")}
                                      locale={ptBR}
                                    />
                                  </PopoverContent>
                                </Popover>
                                <FormMessage />
                              </FormItem>
                            );
                          }}
                        />
                      )}
                    </div>

                    <FormField
                      control={trechoForm.control}
                      name="passengers"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-1">
                            <Users size={12} />
                            Passageiros
                          </FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="1" 
                              max="9"
                              className="mt-1"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                {/* Price */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Preço</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={trechoForm.control}
                      name="price_total"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Valor total (R$)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="0.01"
                              step="0.01"
                              placeholder="0,00" 
                              className="mt-1"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={trechoForm.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Descrição (opcional)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Adicione detalhes sobre datas flexíveis, condições..." 
                              className="mt-1"
                              maxLength={2000}
                              {...field}
                              value={field.value || ''}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                <Button 
                  type="submit" 
                  className="w-full h-12 btn-sky text-base"
                  disabled={createTrechoMutation.isPending || isCheckingPaywall}
                >
                  {createTrechoMutation.isPending || isCheckingPaywall ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {isCheckingPaywall ? 'Verificando...' : 'Criando...'}
                    </>
                  ) : (
                    <>
                      Publicar Anúncio
                      <ChevronRight size={18} className="ml-1" />
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </TabsContent>

          {/* Milhas Form */}
          <TabsContent value="milhas">
            <Form {...milhasForm}>
              <form onSubmit={milhasForm.handleSubmit(onSubmitMilhas, onMilhasError)} className="space-y-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Detalhes das Milhas</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={milhasForm.control}
                      name="airline"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Programa de Milhas</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger className="mt-1">
                                <SelectValue placeholder="Selecione" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="bg-card">
                              {airlines.map((airline) => (
                                <SelectItem key={airline} value={airline}>
                                  {airline}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={milhasForm.control}
                      name="mileage_quantity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Quantidade de Milhas</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="1"
                              placeholder="Ex: 50000" 
                              className="mt-1"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={milhasForm.control}
                      name="price_total"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Valor total (R$)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="0.01"
                              step="0.01"
                              placeholder="0,00" 
                              className="mt-1"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={milhasForm.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Descrição (opcional)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Adicione detalhes sobre validade, condições..." 
                              className="mt-1"
                              maxLength={2000}
                              {...field}
                              value={field.value || ''}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                <Button 
                  type="submit" 
                  className="w-full h-12 btn-sky text-base"
                  disabled={createMilhasMutation.isPending || isCheckingPaywall}
                >
                  {createMilhasMutation.isPending || isCheckingPaywall ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {isCheckingPaywall ? 'Verificando...' : 'Criando...'}
                    </>
                  ) : (
                    <>
                      Publicar Anúncio
                      <ChevronRight size={18} className="ml-1" />
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </TabsContent>
        </Tabs>

        {/* Success Dialog */}
        <Dialog open={successDialogOpen} onOpenChange={setSuccessDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader className="text-center">
              <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-success/10 flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-success" />
              </div>
              <DialogTitle className="text-center text-xl">
                Anúncio Publicado!
              </DialogTitle>
              <DialogDescription className="text-center">
                Seu anúncio foi publicado com sucesso e já está visível para compradores.
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-3 mt-4">
              <Button
                onClick={() => {
                  setSuccessDialogOpen(false);
                  if (createdListingId) {
                    navigate(`/listing/${createdListingId}`);
                  }
                }}
                className="w-full gap-2"
              >
                <ExternalLink size={16} />
                Visualizar Anúncio
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setSuccessDialogOpen(false);
                  navigate('/seller-dashboard');
                }}
                className="w-full gap-2"
              >
                <Home size={16} />
                Ir para o Dashboard
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Payment Checkout Modal */}
        <PaymentCheckoutModal
          open={checkoutOpen}
          onOpenChange={setCheckoutOpen}
          mileageQuantity={paywallMileage}
          fee={paywallFee}
          feeLabel={paywallFeeLabel}
          onPaymentSuccess={handlePaymentSuccess}
        />
      </div>
    </AppLayout>
  );
};

export default CreateListing;
