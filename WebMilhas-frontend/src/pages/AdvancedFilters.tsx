import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFiltersStore } from '@/stores/filtersStore';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Plane, 
  MapPin, 
  Users, 
  Star, 
  Building2, 
  User, 
  Check,
  X,
  ArrowLeftRight,
  ArrowRight,
  Sparkles,
  Filter,
  RotateCcw
} from 'lucide-react';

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
];

export default function AdvancedFilters() {
  const navigate = useNavigate();
  const { 
    advancedFilters, 
    setAdvancedFilters, 
    clearAdvancedFilters,
    hasActiveAdvancedFilters 
  } = useFiltersStore();
  
  const [localFilters, setLocalFilters] = useState(advancedFilters);

  useEffect(() => {
    setLocalFilters(advancedFilters);
  }, [advancedFilters]);

  const updateFilter = <K extends keyof typeof localFilters>(key: K, value: typeof localFilters[K]) => {
    setLocalFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleApply = () => {
    setAdvancedFilters(localFilters);
    navigate('/home');
  };

  const handleClear = () => {
    setLocalFilters({});
  };

  const activeFiltersCount = Object.values(localFilters).filter(v => v !== undefined && v !== '').length;

  return (
    <AppLayout hideNav>
      <div className="flex flex-col min-h-[calc(100vh-64px)]">
        <div className="flex-1 overflow-y-auto px-4 py-6 pb-32 space-y-6">
          {/* Header Stats */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center">
                <Filter className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h2 className="font-bold text-foreground">Personalizar Busca</h2>
                <p className="text-xs text-muted-foreground">
                  {activeFiltersCount > 0 ? `${activeFiltersCount} filtros ativos` : 'Nenhum filtro ativo'}
                </p>
              </div>
            </div>
            {activeFiltersCount > 0 && (
              <Button variant="ghost" size="sm" onClick={handleClear} className="text-muted-foreground">
                <RotateCcw size={14} className="mr-1.5" />
                Limpar
              </Button>
            )}
          </div>

          {/* Airline Section */}
          <Card className="border-0 shadow-sm bg-card/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Plane size={16} className="text-primary" />
                Companhia Aérea
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {airlines.map((airline) => (
                  <Badge
                    key={airline}
                    variant={localFilters.airline === airline ? 'default' : 'outline'}
                    className={`cursor-pointer px-3 py-1.5 rounded-full transition-all ${
                      localFilters.airline === airline 
                        ? 'bg-primary text-primary-foreground' 
                        : 'hover:bg-secondary'
                    }`}
                    onClick={() => updateFilter('airline', localFilters.airline === airline ? undefined : airline)}
                  >
                    {airline}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Route Section */}
          <Card className="border-0 shadow-sm bg-card/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <MapPin size={16} className="text-primary" />
                Rota
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Origem (IATA)</Label>
                  <Input
                    placeholder="Ex: GRU"
                    value={localFilters.originCode || ''}
                    onChange={(e) => updateFilter('originCode', e.target.value.toUpperCase() || undefined)}
                    className="h-11 rounded-xl uppercase"
                    maxLength={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Destino (IATA)</Label>
                  <Input
                    placeholder="Ex: MIA"
                    value={localFilters.destinationCode || ''}
                    onChange={(e) => updateFilter('destinationCode', e.target.value.toUpperCase() || undefined)}
                    className="h-11 rounded-xl uppercase"
                    maxLength={3}
                  />
                </div>
              </div>

              {/* Round Trip Toggle */}
              <div className="flex gap-2">
                <Button
                  variant={localFilters.isRoundTrip === false ? 'default' : 'outline'}
                  size="sm"
                  className="flex-1 rounded-xl"
                  onClick={() => updateFilter('isRoundTrip', localFilters.isRoundTrip === false ? undefined : false)}
                >
                  <ArrowRight size={14} className="mr-1.5" />
                  Só ida
                </Button>
                <Button
                  variant={localFilters.isRoundTrip === true ? 'default' : 'outline'}
                  size="sm"
                  className="flex-1 rounded-xl"
                  onClick={() => updateFilter('isRoundTrip', localFilters.isRoundTrip === true ? undefined : true)}
                >
                  <ArrowLeftRight size={14} className="mr-1.5" />
                  Ida e volta
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Cabin Class Section */}
          <Card className="border-0 shadow-sm bg-card/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Sparkles size={16} className="text-primary" />
                Classe da Cabine
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {cabinClasses.map((cabin) => (
                  <Badge
                    key={cabin.value}
                    variant={localFilters.cabinClass === cabin.value ? 'default' : 'outline'}
                    className={`cursor-pointer px-3 py-1.5 rounded-full transition-all ${
                      localFilters.cabinClass === cabin.value 
                        ? 'bg-primary text-primary-foreground' 
                        : 'hover:bg-secondary'
                    }`}
                    onClick={() => updateFilter('cabinClass', localFilters.cabinClass === cabin.value ? undefined : cabin.value)}
                  >
                    {cabin.label}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Price Range Section */}
          <Card className="border-0 shadow-sm bg-card/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <span className="text-primary">R$</span>
                Faixa de Preço
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Mínimo</Label>
                  <Input
                    type="number"
                    placeholder="R$ 0"
                    value={localFilters.minPrice || ''}
                    onChange={(e) => updateFilter('minPrice', e.target.value ? Number(e.target.value) : undefined)}
                    className="h-11 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Máximo</Label>
                  <Input
                    type="number"
                    placeholder="Sem limite"
                    value={localFilters.maxPrice || ''}
                    onChange={(e) => updateFilter('maxPrice', e.target.value ? Number(e.target.value) : undefined)}
                    className="h-11 rounded-xl"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Mileage Quantity Section */}
          <Card className="border-0 shadow-sm bg-card/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <span className="text-primary">✈️</span>
                Quantidade de Milhas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Mínimo</Label>
                  <Input
                    type="number"
                    placeholder="0 milhas"
                    value={localFilters.minMileageQuantity || ''}
                    onChange={(e) => updateFilter('minMileageQuantity', e.target.value ? Number(e.target.value) : undefined)}
                    className="h-11 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Máximo</Label>
                  <Input
                    type="number"
                    placeholder="Sem limite"
                    value={localFilters.maxMileageQuantity || ''}
                    onChange={(e) => updateFilter('maxMileageQuantity', e.target.value ? Number(e.target.value) : undefined)}
                    className="h-11 rounded-xl"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Separator />

          {/* Seller Section */}
          <Card className="border-0 shadow-sm bg-card/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Users size={16} className="text-primary" />
                Vendedor
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Seller Type */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Tipo de Vendedor</Label>
                <div className="flex gap-2">
                  <Button
                    variant={localFilters.sellerType === 'PF' ? 'default' : 'outline'}
                    size="sm"
                    className="flex-1 rounded-xl"
                    onClick={() => updateFilter('sellerType', localFilters.sellerType === 'PF' ? undefined : 'PF')}
                  >
                    <User size={14} className="mr-1.5" />
                    Pessoa Física
                  </Button>
                  <Button
                    variant={localFilters.sellerType === 'PJ' ? 'default' : 'outline'}
                    size="sm"
                    className="flex-1 rounded-xl"
                    onClick={() => updateFilter('sellerType', localFilters.sellerType === 'PJ' ? undefined : 'PJ')}
                  >
                    <Building2 size={14} className="mr-1.5" />
                    Empresa
                  </Button>
                </div>
              </div>

              {/* Verified Seller */}
              <div className="flex items-center justify-between py-2">
                <div className="flex items-center gap-2">
                  <Check size={16} className="text-primary" />
                  <Label className="text-sm">Apenas vendedores verificados</Label>
                </div>
                <Switch
                  checked={localFilters.sellerVerified || false}
                  onCheckedChange={(checked) => updateFilter('sellerVerified', checked || undefined)}
                />
              </div>

              {/* Minimum Rating */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-xs text-muted-foreground flex items-center gap-1">
                    <Star size={14} className="text-amber-500" />
                    Avaliação mínima
                  </Label>
                  <span className="text-sm font-medium text-foreground">
                    {localFilters.minSellerRating ? `${localFilters.minSellerRating}+` : 'Qualquer'}
                  </span>
                </div>
                <div className="flex gap-2">
                  {[0, 3, 4, 4.5].map((rating) => (
                    <Button
                      key={rating}
                      variant={localFilters.minSellerRating === rating ? 'default' : 'outline'}
                      size="sm"
                      className="flex-1 rounded-xl text-xs"
                      onClick={() => updateFilter('minSellerRating', localFilters.minSellerRating === rating ? undefined : rating)}
                    >
                      {rating === 0 ? 'Todos' : `${rating}+`}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Fixed Bottom Actions */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/95 backdrop-blur-lg border-t border-border safe-area-bottom flex items-center justify-center">
          <div className="flex gap-3 w-full max-w-md justify-center">
            <Button 
              variant="outline" 
              className="flex-1 h-12 rounded-2xl"
              onClick={() => navigate('/home')}
            >
              <X size={16} className="mr-2" />
              Cancelar
            </Button>
            <Button 
              className="flex-1 h-12 rounded-2xl shadow-lg"
              style={{ boxShadow: '0 4px 16px -4px hsl(199 89% 48% / 0.4)' }}
              onClick={handleApply}
            >
              <Check size={16} className="mr-2" />
              Aplicar Filtros
              {activeFiltersCount > 0 && (
                <Badge variant="secondary" className="ml-2 bg-primary-foreground/20 text-primary-foreground">
                  {activeFiltersCount}
                </Badge>
              )}
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
