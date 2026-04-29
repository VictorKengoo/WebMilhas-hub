import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "@/lib/i18n";
import { useEffect } from "react";
import { useThemeStore } from "./stores/themeStore";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";

// Pages
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import BuyerHome from "./pages/BuyerHome";
import BidsComparison from "./pages/BidsComparison";
import SellerOpportunities from "./pages/SellerOpportunities";
import OrderTracking from "./pages/OrderTracking";
import Messages from "./pages/Messages";
import Profile from "./pages/Profile";
import Favorites from "./pages/Favorites";
import SellerDashboard from "./pages/SellerDashboard";
import MyListings from "./pages/MyListings";
import SellerProfile from "./pages/SellerProfile";
import SellerReviews from "./pages/SellerReviews";
import Sellers from "./pages/Sellers";
import Notifications from "./pages/Notifications";
import MyPurchases from "./pages/MyPurchases";
import MyReviews from "./pages/MyReviews";
import Settings from "./pages/Settings";
import Help from "./pages/Help";
import Pricing from "./pages/Pricing";
import Wallet from "./pages/Wallet";
import NotFound from "./pages/NotFound";
import { AppMobileShell } from "./components/AppMobileShell";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const AppContent = () => {
  const { applyTheme } = useThemeStore();

  useEffect(() => {
    applyTheme();
  }, [applyTheme]);

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/auth" element={<Auth />} />
      <Route path="/home" element={<BuyerHome />} />
      <Route path="/request/:id/bids" element={<ProtectedRoute><BidsComparison /></ProtectedRoute>} />
      <Route path="/seller-opportunities" element={<ProtectedRoute><SellerOpportunities /></ProtectedRoute>} />
      <Route path="/order/:id" element={<ProtectedRoute><OrderTracking /></ProtectedRoute>} />
      <Route path="/seller/:id" element={<SellerProfile />} />
      <Route path="/seller/:id/reviews" element={<SellerReviews />} />
      <Route path="/sellers" element={<Sellers />} />
      <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/favorites" element={<ProtectedRoute><Favorites /></ProtectedRoute>} />
      <Route path="/seller-dashboard" element={<ProtectedRoute><SellerDashboard /></ProtectedRoute>} />
      <Route path="/my-listings" element={<ProtectedRoute><MyListings /></ProtectedRoute>} />
      <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
      <Route path="/my-purchases" element={<ProtectedRoute><MyPurchases /></ProtectedRoute>} />
      <Route path="/my-reviews" element={<ProtectedRoute><MyReviews /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
        <Route path="/help" element={<Help />} />
        <Route path="/pricing" element={<ProtectedRoute><Pricing /></ProtectedRoute>} />
        <Route path="/wallet" element={<ProtectedRoute><Wallet /></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppMobileShell>
          <AppContent />
        </AppMobileShell>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
