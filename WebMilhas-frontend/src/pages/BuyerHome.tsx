import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useAppModeStore } from '@/stores/appModeStore';
import { AppLayout } from '@/components/AppLayout';
import { TripRequestForm } from '@/components/TripRequestForm';
import { MyActiveRequests } from '@/components/MyActiveRequests';

const BuyerHome = () => {
  const { profile, isAuthenticated } = useAuth();
  const { mode } = useAppModeStore();
  const navigate = useNavigate();

  // Redirect sellers away from buyer home
  useEffect(() => {
    if (isAuthenticated && mode === 'seller') {
      navigate('/seller-dashboard', { replace: true });
    }
  }, [mode, isAuthenticated, navigate]);

  return (
    <AppLayout>
      <div className="px-4 py-5 pb-24">
        {/* Welcome */}
        {isAuthenticated && profile && (
          <div className="mb-6">
            <h1 className="text-xl font-bold text-foreground">
              Olá, {profile.full_name?.split(' ')[0] || 'Viajante'}! 👋
            </h1>
            <p className="text-sm text-muted-foreground">
              Solicite cotações e receba ofertas dos melhores milheiros
            </p>
          </div>
        )}

        {!isAuthenticated && (
          <div className="mb-6">
            <h1 className="text-xl font-bold text-foreground">
              Compre passagens com milhas ✈️
            </h1>
            <p className="text-sm text-muted-foreground">
              Diga para onde quer ir e receba ofertas competitivas
            </p>
          </div>
        )}

        {/* Hero: Trip Request Form */}
        <div className="mb-8">
          <TripRequestForm />
        </div>

        {/* My Active Requests */}
        {isAuthenticated && (
          <div>
            <h2 className="text-lg font-bold text-foreground mb-4">
              Meus Pedidos Ativos
            </h2>
            <MyActiveRequests />
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default BuyerHome;
