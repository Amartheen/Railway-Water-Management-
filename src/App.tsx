import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthProvider";
import { ThemeProvider } from "@/hooks/useTheme";

// Pages
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import NotFound from "./pages/NotFound";

// Dashboard Pages
import AdminDashboard from "./pages/dashboard/AdminDashboard";
import StationMasterDashboard from "./pages/dashboard/StationMasterDashboard";
import LocoPilotDashboard from "./pages/dashboard/LocoPilotDashboard";
import SendMessagePage from "./pages/dashboard/SendMessagePage";
import TrainsPage from "./pages/dashboard/TrainsPage";
import StationsPage from "./pages/dashboard/StationsPage";
import UsersPage from "./pages/dashboard/UsersPage";
import NotificationsPage from "./pages/dashboard/NotificationsPage";
import SettingsPage from "./pages/dashboard/SettingsPage";
import CoachesPage from "./pages/dashboard/CoachesPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />

              <Route path="/dashboard/admin" element={<AdminDashboard />} />
              <Route path="/dashboard/admin/trains" element={<TrainsPage />} />
              <Route path="/dashboard/admin/stations" element={<StationsPage />} />
              <Route path="/dashboard/admin/users" element={<UsersPage />} />
              <Route path="/dashboard/admin/notifications" element={<NotificationsPage />} />
              <Route path="/dashboard/admin/send" element={<SendMessagePage />} />
              <Route path="/dashboard/admin/settings" element={<SettingsPage />} />

              <Route path="/dashboard/coaches" element={<CoachesPage />} />

              <Route path="/dashboard/station-master" element={<StationMasterDashboard />} />
              <Route path="/dashboard/station-master/trains" element={<TrainsPage />} />
              <Route path="/dashboard/station-master/notifications" element={<NotificationsPage />} />
              <Route path="/dashboard/station-master/send" element={<SendMessagePage />} />
              <Route path="/dashboard/station-master/settings" element={<SettingsPage />} />

              <Route path="/dashboard/loco-pilot" element={<LocoPilotDashboard />} />
              <Route path="/dashboard/loco-pilot/train" element={<TrainsPage />} />
              <Route path="/dashboard/loco-pilot/messages" element={<NotificationsPage />} />
              <Route path="/dashboard/loco-pilot/send" element={<SendMessagePage />} />
              <Route path="/dashboard/loco-pilot/settings" element={<SettingsPage />} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
