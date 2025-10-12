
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

const queryClient = new QueryClient();

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />} />
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <Register />} />
      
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
      
      <Route path="/reservations" element={
        <ProtectedRoute>
          <Reservations />
        </ProtectedRoute>
      } />
      <Route path="/activate-account" element={<ActivateAccount />} />

      <Route path="/report" element={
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
      <Route path="/register-admin" element={<RegisetAdmin />} />

      <Route path="/owner/parkings" element={
        <ProtectedRoute allowedRoles={['OWNER', 'ADMIN']}>
          <Dashboard />
        </ProtectedRoute>
      } />
      
      <Route path="/owner/stats" element={
        <ProtectedRoute allowedRoles={['OWNER', 'ADMIN']}>
          <Dashboard />
        </ProtectedRoute>
      } />

      {/* Admin Routes */}
      <Route path="/admin/users" element={
        <ProtectedRoute allowedRoles={['ADMIN']}>
          <ManageUsers />
        </ProtectedRoute>
      } />
      
      <Route path="/admin/parkings" element={
        <ProtectedRoute allowedRoles={['ADMIN']}>
          <AllParkings />
        </ProtectedRoute>
      } />
      
      <Route path="/admin/reports" element={
        <ProtectedRoute allowedRoles={['ADMIN']}>
          <AdminReports />
        </ProtectedRoute>
      } />
      
      <Route path="/admin/settings" element={
        <ProtectedRoute allowedRoles={['ADMIN']}>
          <AdminSettings />
        </ProtectedRoute>
      } />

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
