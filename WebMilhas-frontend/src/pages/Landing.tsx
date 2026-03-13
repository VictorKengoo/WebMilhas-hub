import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Plane } from 'lucide-react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import FloatingIcons from '@/components/FloatingIcons';

const Landing = () => {
  const { t } = useTranslation();
  const { isAuthenticated, isInitialized } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isInitialized && isAuthenticated) {
      navigate('/home', { replace: true });
    }
  }, [isAuthenticated, isInitialized, navigate]);

  return (
    <div className="min-h-screen bg-background flex flex-col safe-area-top safe-area-bottom relative overflow-hidden">
      {/* Floating animated icons */}
      <FloatingIcons />

      {/* Settings buttons */}
      <div className="absolute top-4 right-4 flex items-center gap-2 z-20">
        <ThemeToggle />
      </div>

      {/* Decorative gradient blurs */}
      <div className="absolute top-1/4 left-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-x-1/2 z-0" />
      <div className="absolute bottom-1/4 right-0 w-72 h-72 bg-accent/10 rounded-full blur-3xl translate-x-1/2 z-0" />
      <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-primary/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 z-0" />

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 py-12 z-10 relative">
        {/* Logo */}
        <div className="mb-8 animate-fade-in">
          <div className="w-28 h-28 bg-primary rounded-3xl flex items-center justify-center shadow-xl shadow-primary/20">
            <Plane className="h-16 w-16 text-primary-foreground" />
          </div>
        </div>

        {/* Brand name */}
        <h1 className="text-5xl font-bold text-foreground mb-3 animate-fade-in tracking-tight">
          WebMilhas
        </h1>

        {/* Tagline */}
        <p className="text-lg text-muted-foreground text-center max-w-xs leading-relaxed animate-fade-in">
          {t('landing.hero.subtitle').split('.')[0]}.
        </p>
      </div>

      {/* Bottom buttons */}
      <div className="px-6 pb-8 space-y-3 animate-slide-up z-10 relative">
        <Button asChild size="lg" className="w-full h-14 text-lg font-semibold rounded-2xl shadow-lg shadow-primary/20">
          <Link to="/auth?mode=signup">{t('nav.signup')}</Link>
        </Button>
        
        <Button asChild variant="outline" size="lg" className="w-full h-14 text-lg font-semibold rounded-2xl bg-card/80 backdrop-blur-sm">
          <Link to="/auth?mode=login">{t('nav.login')}</Link>
        </Button>

        {/* Terms */}
        <p className="text-xs text-muted-foreground text-center pt-4">
          Ao continuar, você concorda com nossos{' '}
          <Link to="/terms" className="text-primary hover:underline">
            Termos de Uso
          </Link>{' '}
          e{' '}
          <Link to="/privacy" className="text-primary hover:underline">
            Política de Privacidade
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Landing;
