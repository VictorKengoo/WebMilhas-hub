import { useState, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/stores/authStore';
import { useSavedAccountsStore } from '@/stores/savedAccountsStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { 
  Loader2, Eye, EyeOff, Plane, ArrowLeft, ShoppingBag, Store, 
  User, Building2, Mail, Chrome, Apple, Facebook
} from 'lucide-react';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

type AuthMode = 'login' | 'signup' | 'forgot';
type AccountRole = 'buyer' | 'seller';
type DocumentType = 'PF' | 'PJ';
type LoginMethod = 'email' | 'social';

const emailSchema = z.string().email();
const passwordSchema = z.string().min(6);

// Development mode check
const isDevelopment = import.meta.env.DEV;

const Auth = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { signIn, signUp, resetPassword, isLoading, isAuthenticated, isInitialized } = useAuth();
  const { profile, user, session } = useAuthStore();
  const { addAccount, savedAccounts } = useSavedAccountsStore();
  
  const initialMode = (searchParams.get('mode') as AuthMode) || 'login';
  const isAddingAccount = searchParams.get('action') === 'add-account';
  
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [accountRole, setAccountRole] = useState<AccountRole | null>(null);
  const [documentType, setDocumentType] = useState<DocumentType | null>(null);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [socialLoading, setSocialLoading] = useState<string | null>(null);
  const [hasStoredCurrentAccount, setHasStoredCurrentAccount] = useState(false);

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/home';

  // When adding account, save current session then sign out so user can log in with another
  const { signOut: authSignOut } = useAuthStore();
  useEffect(() => {
    if (!isAddingAccount || !isAuthenticated || !user || hasStoredCurrentAccount) return;
    const displayName = profile?.display_name || profile?.full_name || user.email || 'Usuário';
    addAccount({
      id: user.id,
      email: user.email || '',
      displayName,
      avatarUrl: profile?.avatar_url || null,
      backendSession: true,
      savedAt: new Date().toISOString(),
    });
    setHasStoredCurrentAccount(true);
    authSignOut().then(() => toast.info('Faça login com a outra conta'));
  }, [isAddingAccount, isAuthenticated, user, profile, addAccount, hasStoredCurrentAccount, authSignOut]);

  // Redirect if authenticated and NOT adding account (if adding, we handle it in the effect above)
  useEffect(() => {
    if (isInitialized && isAuthenticated && !isAddingAccount) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, isInitialized, navigate, from, isAddingAccount]);

  useEffect(() => {
    if (mode !== 'signup') {
      setAccountRole(null);
      setDocumentType(null);
    }
  }, [mode]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!emailSchema.safeParse(email).success) {
      newErrors.email = t('auth.errors.invalidEmail');
    }

    if (mode !== 'forgot') {
      if (!passwordSchema.safeParse(password).success) {
        newErrors.password = t('auth.errors.weakPassword');
      }
    }

    if (mode === 'signup') {
      if (!fullName.trim()) {
        newErrors.fullName = t('auth.errors.required');
      }
      if (password !== confirmPassword) {
        newErrors.confirmPassword = t('auth.errors.passwordMismatch');
      }
      if (!acceptTerms) {
        newErrors.terms = t('auth.errors.termsRequired');
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Social login handlers
  const handleSocialLogin = async (provider: 'google' | 'facebook' | 'apple') => {
    setSocialLoading(provider);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/home`,
        },
      });
      if (error) {
        toast.error(`Erro ao conectar com ${provider}`);
        // Only log errors in development mode
        if (import.meta.env.DEV) {
          console.error('OAuth error:', error);
        }
      }
    } catch (err) {
      toast.error('Erro inesperado');
    } finally {
      setSocialLoading(null);
    }
  };

  // Development dummy login
  const handleDummyLogin = async () => {
    if (!isDevelopment) return;
    
    // Try to sign in with dummy credentials
    const { error } = await signIn('admin@webmilhas.dev', 'admin123');
    if (error) {
      // If login fails, try to create the account first
      const { error: signUpError } = await signUp('admin@webmilhas.dev', 'admin123', 'Admin Dev', 'PF');
      if (signUpError && !signUpError.message.includes('already')) {
        toast.error('Erro ao criar conta de desenvolvimento');
        return;
      }
      // Try login again
      const { error: retryError } = await signIn('admin@webmilhas.dev', 'admin123');
      if (retryError) {
        toast.error('Erro no login de desenvolvimento');
        return;
      }
    }
    navigate(from, { replace: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    if (mode === 'login') {
      const { error } = await signIn(email, password);
      if (error) {
        toast.error(t('auth.errors.invalidCredentials'));
      } else {
        const { user: u, profile: p } = useAuthStore.getState();
        if (u) {
          addAccount({
            id: u.id,
            email: u.email || '',
            displayName: (p as { display_name?: string; full_name?: string })?.display_name || (p as { full_name?: string })?.full_name || u.email || 'Usuário',
            avatarUrl: (p as { avatar_url?: string | null })?.avatar_url ?? null,
            backendSession: true,
            savedAt: new Date().toISOString(),
          });
        }
        navigate(from, { replace: true });
      }
    } else if (mode === 'signup') {
      const { error } = await signUp(email, password, fullName, documentType || 'PF', accountRole || 'buyer');
      if (error) {
        if (error.message.includes('already')) {
          toast.error(t('auth.errors.emailInUse'));
        } else {
          toast.error(error.message);
        }
      } else {
        const { user: u, profile: p } = useAuthStore.getState();
        if (u) {
          addAccount({
            id: u.id,
            email: u.email || '',
            displayName: (p as { display_name?: string; full_name?: string })?.display_name || (p as { full_name?: string })?.full_name || u.email || 'Usuário',
            avatarUrl: (p as { avatar_url?: string | null })?.avatar_url ?? null,
            backendSession: true,
            savedAt: new Date().toISOString(),
          });
        }
        const redirectPath = accountRole === 'seller' ? '/seller-dashboard' : '/home';
        navigate(redirectPath, { replace: true });
      }
    } else if (mode === 'forgot') {
      const { error } = await resetPassword(email);
      if (error) {
        toast.error(error.message);
      } else {
        setMode('login');
      }
    }
  };

  if (!isInitialized || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Social login buttons component
  const SocialLoginButtons = () => (
    <div className="space-y-3">
      <Button
        type="button"
        variant="outline"
        className="w-full h-12 rounded-xl gap-3"
        onClick={() => handleSocialLogin('google')}
        disabled={!!socialLoading}
      >
        {socialLoading === 'google' ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <Chrome className="h-5 w-5" />
        )}
        Continuar com Google
      </Button>

      <Button
        type="button"
        variant="outline"
        className="w-full h-12 rounded-xl gap-3"
        onClick={() => handleSocialLogin('facebook')}
        disabled={!!socialLoading}
      >
        {socialLoading === 'facebook' ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <Facebook className="h-5 w-5" />
        )}
        Continuar com Facebook
      </Button>

      <Button
        type="button"
        variant="outline"
        className="w-full h-12 rounded-xl gap-3"
        onClick={() => handleSocialLogin('apple')}
        disabled={!!socialLoading}
      >
        {socialLoading === 'apple' ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <Apple className="h-5 w-5" />
        )}
        Continuar com Apple
      </Button>

      {/* Development dummy login */}
      {isDevelopment && (
        <Button
          type="button"
          variant="secondary"
          className="w-full h-12 rounded-xl gap-3 border-dashed border-2"
          onClick={handleDummyLogin}
        >
          🔧 Login Dev (admin)
        </Button>
      )}
    </div>
  );

  // Role selection for signup
  const renderRoleSelection = () => (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h2 className="text-lg font-semibold text-foreground mb-1">Como você quer usar a WebMilhas?</h2>
        <p className="text-sm text-muted-foreground">Escolha seu perfil principal</p>
      </div>
      
      <button
        type="button"
        onClick={() => setAccountRole('buyer')}
        className={`w-full p-5 rounded-2xl border-2 transition-all text-left ${
          accountRole === 'buyer'
            ? 'border-primary bg-primary/5'
            : 'border-border hover:border-muted-foreground'
        }`}
      >
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
            accountRole === 'buyer' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
          }`}>
            <ShoppingBag className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-foreground mb-1">Comprador</h3>
            <p className="text-sm text-muted-foreground">
              Quero comprar milhas ou passagens com desconto
            </p>
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={() => setAccountRole('seller')}
        className={`w-full p-5 rounded-2xl border-2 transition-all text-left ${
          accountRole === 'seller'
            ? 'border-primary bg-primary/5'
            : 'border-border hover:border-muted-foreground'
        }`}
      >
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
            accountRole === 'seller' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
          }`}>
            <Store className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-foreground mb-1">Vendedor</h3>
            <p className="text-sm text-muted-foreground">
              Quero vender minhas milhas ou emitir passagens
            </p>
          </div>
        </div>
      </button>

      <p className="text-xs text-muted-foreground text-center pt-2">
        Você poderá usar ambas as funcionalidades depois
      </p>

      <div className="pt-4">
        <Separator className="mb-4" />
        <p className="text-sm text-muted-foreground text-center mb-4">Ou cadastre-se com</p>
        <SocialLoginButtons />
      </div>
    </div>
  );

  // Document type selection
  const renderDocumentTypeSelection = () => (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h2 className="text-lg font-semibold text-foreground mb-1">Tipo de cadastro</h2>
        <p className="text-sm text-muted-foreground">Como você quer se cadastrar?</p>
      </div>
      
      <button
        type="button"
        onClick={() => setDocumentType('PF')}
        className={`w-full p-5 rounded-2xl border-2 transition-all text-left ${
          documentType === 'PF'
            ? 'border-primary bg-primary/5'
            : 'border-border hover:border-muted-foreground'
        }`}
      >
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
            documentType === 'PF' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
          }`}>
            <User className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-foreground mb-1">Pessoa Física (CPF)</h3>
            <p className="text-sm text-muted-foreground">
              Para uso pessoal, com CPF
            </p>
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={() => setDocumentType('PJ')}
        className={`w-full p-5 rounded-2xl border-2 transition-all text-left ${
          documentType === 'PJ'
            ? 'border-primary bg-primary/5'
            : 'border-border hover:border-muted-foreground'
        }`}
      >
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
            documentType === 'PJ' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
          }`}>
            <Building2 className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-foreground mb-1">Pessoa Jurídica (CNPJ)</h3>
            <p className="text-sm text-muted-foreground">
              Para empresas ou MEI, com CNPJ
            </p>
          </div>
        </div>
      </button>

      <Button
        type="button"
        variant="ghost"
        onClick={() => setAccountRole(null)}
        className="w-full mt-2"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Voltar
      </Button>
    </div>
  );

  // Signup form
  const renderSignupForm = () => (
    <form onSubmit={handleSubmit} className="space-y-4 flex-1">
      <div className="space-y-2">
        <Label htmlFor="fullName">
          {documentType === 'PJ' ? 'Razão Social' : 'Nome completo'}
        </Label>
        <Input
          id="fullName"
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder={documentType === 'PJ' ? 'Empresa LTDA' : 'João Silva'}
          className={`h-12 rounded-xl ${errors.fullName ? 'border-destructive' : ''}`}
        />
        {errors.fullName && (
          <p className="text-sm text-destructive">{errors.fullName}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">E-mail</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="seu@email.com"
          className={`h-12 rounded-xl ${errors.email ? 'border-destructive' : ''}`}
        />
        {errors.email && (
          <p className="text-sm text-destructive">{errors.email}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Senha</Label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className={`h-12 rounded-xl pr-12 ${errors.password ? 'border-destructive' : ''}`}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </div>
        {errors.password && (
          <p className="text-sm text-destructive">{errors.password}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Confirmar senha</Label>
        <Input
          id="confirmPassword"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="••••••••"
          className={`h-12 rounded-xl ${errors.confirmPassword ? 'border-destructive' : ''}`}
        />
        {errors.confirmPassword && (
          <p className="text-sm text-destructive">{errors.confirmPassword}</p>
        )}
      </div>

      {/* Selected options summary */}
      <div className="flex items-center gap-2 p-3 bg-secondary/50 rounded-xl">
        <div className="flex items-center gap-2 text-sm">
          {accountRole === 'buyer' ? (
            <ShoppingBag className="h-4 w-4 text-primary" />
          ) : (
            <Store className="h-4 w-4 text-primary" />
          )}
          <span className="text-muted-foreground">
            {accountRole === 'buyer' ? 'Comprador' : 'Vendedor'}
          </span>
        </div>
        <span className="text-muted-foreground">•</span>
        <div className="flex items-center gap-2 text-sm">
          {documentType === 'PF' ? (
            <User className="h-4 w-4 text-primary" />
          ) : (
            <Building2 className="h-4 w-4 text-primary" />
          )}
          <span className="text-muted-foreground">
            {documentType === 'PF' ? 'CPF' : 'CNPJ'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setDocumentType(null)}
          className="ml-auto text-xs text-primary font-medium"
        >
          Alterar
        </button>
      </div>

      <div className="flex items-start space-x-3 pt-2">
        <Checkbox
          id="terms"
          checked={acceptTerms}
          onCheckedChange={(checked) => setAcceptTerms(checked as boolean)}
          className={`mt-0.5 ${errors.terms ? 'border-destructive' : ''}`}
        />
        <Label htmlFor="terms" className="text-sm font-normal leading-tight cursor-pointer">
          Aceito os{' '}
          <Link to="/terms" className="text-primary">Termos de Uso</Link>
          {' '}e{' '}
          <Link to="/privacy" className="text-primary">Política de Privacidade</Link>
        </Label>
      </div>
      {errors.terms && (
        <p className="text-sm text-destructive">{errors.terms}</p>
      )}

      <div className="pt-4">
        <Button type="submit" className="w-full h-14 text-lg font-semibold rounded-2xl" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
          Criar Conta
        </Button>
      </div>
    </form>
  );

  // Login form
  const renderLoginForm = () => (
    <div className="space-y-6 flex-1">
      {/* Social login buttons */}
      <SocialLoginButtons />

      <div className="relative">
        <Separator />
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-background px-3 text-sm text-muted-foreground">
          ou entre com e-mail
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">{t('auth.login.email')}</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@email.com"
            className={`h-12 rounded-xl ${errors.email ? 'border-destructive' : ''}`}
          />
          {errors.email && (
            <p className="text-sm text-destructive">{errors.email}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">{t('auth.login.password')}</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={`h-12 rounded-xl pr-12 ${errors.password ? 'border-destructive' : ''}`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-sm text-destructive">{errors.password}</p>
          )}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setMode('forgot')}
            className="text-sm text-primary font-medium"
          >
            {t('auth.login.forgotPassword')}
          </button>
        </div>

        <Button type="submit" className="w-full h-14 text-lg font-semibold rounded-2xl" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
          {t('auth.login.submit')}
        </Button>
      </form>
    </div>
  );

  // Forgot password form
  const renderForgotForm = () => (
    <form onSubmit={handleSubmit} className="space-y-4 flex-1">
      <div className="space-y-2">
        <Label htmlFor="email">{t('auth.login.email')}</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="seu@email.com"
          className={`h-12 rounded-xl ${errors.email ? 'border-destructive' : ''}`}
        />
        {errors.email && (
          <p className="text-sm text-destructive">{errors.email}</p>
        )}
      </div>

      <div className="pt-4">
        <Button type="submit" className="w-full h-14 text-lg font-semibold rounded-2xl" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
          {t('auth.forgotPassword.submit')}
        </Button>
      </div>
    </form>
  );

  // Get signup content based on step
  const getSignupContent = () => {
    if (!accountRole) return renderRoleSelection();
    if (!documentType) return renderDocumentTypeSelection();
    return renderSignupForm();
  };

  // Get title
  const getTitle = () => {
    if (mode === 'login') return t('auth.login.title');
    if (mode === 'forgot') return t('auth.forgotPassword.title');
    if (!accountRole || !documentType) return 'Criar conta';
    return 'Preencha seus dados';
  };

  const getSubtitle = () => {
    if (mode === 'login') return t('auth.login.subtitle');
    if (mode === 'forgot') return t('auth.forgotPassword.subtitle');
    if (!accountRole || !documentType) return '';
    return 'Complete seu cadastro para começar';
  };

  return (
    <div className="min-h-screen bg-background flex flex-col safe-area-top safe-area-bottom">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4">
        <Link to="/" className="p-2 -ml-2 rounded-full hover:bg-secondary transition-colors">
          <ArrowLeft className="h-6 w-6 text-foreground" />
        </Link>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Plane className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-lg font-bold text-foreground">WebMilhas</span>
        </div>
        <div className="w-10" />
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col px-6 pt-4 pb-8 overflow-y-auto">
        {/* Title */}
        {(mode !== 'signup' || (accountRole && documentType)) && (
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-foreground mb-2">{getTitle()}</h1>
            {getSubtitle() && <p className="text-muted-foreground">{getSubtitle()}</p>}
          </div>
        )}

        {/* Form content */}
        {mode === 'login' && renderLoginForm()}
        {mode === 'forgot' && renderForgotForm()}
        {mode === 'signup' && getSignupContent()}

        {/* Footer */}
        <div className="mt-6 text-center">
          {mode === 'login' && (
            <p className="text-muted-foreground">
              {t('auth.login.noAccount')}{' '}
              <button
                onClick={() => setMode('signup')}
                className="text-primary font-semibold"
              >
                {t('auth.login.signupLink')}
              </button>
            </p>
          )}
          {mode === 'signup' && accountRole && documentType && (
            <p className="text-muted-foreground">
              {t('auth.signup.hasAccount')}{' '}
              <button
                onClick={() => setMode('login')}
                className="text-primary font-semibold"
              >
                {t('auth.signup.loginLink')}
              </button>
            </p>
          )}
          {mode === 'forgot' && (
            <button
              onClick={() => setMode('login')}
              className="text-primary font-semibold"
            >
              {t('auth.forgotPassword.backToLogin')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Auth;
