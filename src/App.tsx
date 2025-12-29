
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { WaitlistProvider } from "./contexts/WaitlistContext";
import ProtectedRoute from "./components/ProtectedRoute";
import { NotificationProvider } from "./contexts/NotificationContext";
import AdminReports from './pages/AdminReports';
import './i18n/i18n';
import OwnerStores from "./pages/OwnerStores";
import RegisterOwner from "./pages/registerOwner";
import AdminPromotionRequests from "./pages/AdminPromotionRequests";
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ForBusiness from './pages/ForBusiness';



// Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Map from "./pages/Map";
import Reservations from "./pages/Reservations";
import Report from "./pages/Report";
import NotFound from "./pages/NotFound";
import AddParking from "./pages/AddParking";
import ManageUsers from "./pages/ManageUsers";
import AllParkings from "./pages/AllParkings";
import ActivateAccount from "./pages/activate-account";
import RegisetAdmin from "./pages/RegisterAdmin";
import AdminSettings from "./pages/AdminSettings";
import UserHome from "./pages/UserHome";
import UserProfile from "./pages/profile";
import LandingPage from "./pages/LandingPage";
import OwnerCreatedShops from "./pages/OwnerCreatedShops";
const queryClient = new QueryClient();

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />} />
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <Register />} />
      <Route path="/main" element={user ? <Navigate to="/dashboard" replace /> : <LandingPage />} />
      
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      } />
      
      <Route path="/map" element={
        <ProtectedRoute>
          <Map />
        </ProtectedRoute>
      } />
      <Route path="/accueil" element={
        <ProtectedRoute>
          <UserHome />
        </ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute>
          <UserProfile />
        </ProtectedRoute>
      } />
      <Route path="/reservations" element={
        <ProtectedRoute>
          <Reservations />
        </ProtectedRoute>
      } />
      <Route path="/activate-account" element={<ActivateAccount />} />

      <Route path="/promotions" element={
        <ProtectedRoute>
          <Report />
        </ProtectedRoute>
      } />

      {/* Owner Routes */}
      <Route path="/owner/add-parking" element={
        <ProtectedRoute allowedRoles={['OWNER', 'ADMIN']}>
          <AddParking />
        </ProtectedRoute>
      } />
      <Route path="/owner/allstores" element={
        <ProtectedRoute allowedRoles={['OWNER']}>
          <OwnerStores />
        </ProtectedRoute>
      } />
      
      <Route path="/register-admin" element={<RegisetAdmin />} />
      <Route path="/register-owner" element={<RegisterOwner />} />


      <Route path="/owner/parkings" element={
        <ProtectedRoute allowedRoles={['OWNER', 'ADMIN']}>
          <OwnerCreatedShops />
        </ProtectedRoute>
      } />
      
      <Route path="/owner/stats" element={
        <ProtectedRoute allowedRoles={['OWNER', 'ADMIN']}>
          <Dashboard />
        </ProtectedRoute>
      } />

      {/* Admin Routes */}
      <Route path="/admin/users" element={
        <ProtectedRoute allowedRoles={['ADMIN', 'OWNER']}>
          <ManageUsers />
        </ProtectedRoute>
      } />
      
      <Route path="/magasin" element={
        <ProtectedRoute allowedRoles={['ADMIN', 'OWNER']}>
          <AllParkings />
        </ProtectedRoute>
      } />
      
      <Route path="/admin/reports" element={
        <ProtectedRoute allowedRoles={['ADMIN']}>
          <AdminReports />
        </ProtectedRoute>
      } />
    <Route path="/main" element={
        <ProtectedRoute >
          <LandingPage />
        </ProtectedRoute>
      } />
      <Route path="/admin/promotions-requests" element={
        <ProtectedRoute allowedRoles={['ADMIN']}>
          <AdminPromotionRequests />
        </ProtectedRoute>
      } />
      
      <Route path="/admin/settings" element={
        <ProtectedRoute allowedRoles={['ADMIN']}>
          <AdminSettings />
        </ProtectedRoute>
      } />

      <Route path="*" element={<NotFound />} />
<Route path="/forgot-password" element={<ForgotPassword />} />
<Route path="/reset-password" element={<ResetPassword />} />
<Route path="/for-business" element={<ForBusiness />} />

    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
        <NotificationProvider>
            <WaitlistProvider>
              <AppRoutes />
            </WaitlistProvider>
          </NotificationProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
