import { Toaster } from "@/components/ui/toaster";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClientInstance } from "@/lib/query-client";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";
import PageNotFound from "./lib/PageNotFound";
import { AuthProvider, useAuth } from "@/lib/AuthContext";
import UserNotRegisteredError from "@/components/UserNotRegisteredError";
import ProtectedRoute from "@/components/ProtectedRoute";

import Login from "@/pages/Login";
import Register from "@/pages/Register";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";

import AppLayout from "@/components/layout/AppLayout";
import Dashboard from "@/pages/Dashboard";
import Tenants from "@/pages/Tenants";
import Customers from "@/pages/Customers";
import Meters from "@/pages/Meters";
import Installations from "@/pages/Installations";
import GISMapping from "@/pages/GISMapping";
import Consumption from "@/pages/Consumption";
import Vending from "@/pages/Vending";
import EnergyLoss from "@/pages/EnergyLoss";
import BypassDetection from "@/pages/BypassDetection";
import Reports from "@/pages/Reports";
import APICenter from "@/pages/APICenter";
import UserManagement from "@/pages/UserManagement";
import Notifications from "@/pages/Notifications";
import AuditLogs from "@/pages/AuditLogs";
import Settings from "@/pages/Settings";
import NOC from "@/pages/NOC";
import WorkOrders from "@/pages/WorkOrders";
import FirmwareManagement from "@/pages/FirmwareManagement";
import Transformers from "@/pages/Transformers";
import Concentrators from "@/pages/Concentrators";
import BasicParameters from "@/pages/BasicParameters";
import RevenueDashboard from "@/pages/RevenueDashboard";
import AMICommandCenter from "@/pages/AMICommandCenter";
import ArchiveManagement from "@/pages/ArchiveManagement";
import NetworkHierarchy from "@/pages/NetworkHierarchy";
import MeterManagement from "@/pages/MeterManagement";
import UtilityManagement from "@/pages/UtilityManagement";
import EventsAlarms from "@/pages/EventsAlarms";
import ReconciliationEngine from "./pages/ReconciliationEngine";
import LoadProfileAnalysis from "@/pages/LoadProfileAnalysis";
import TransformerLossAnalysis from "@/pages/TransformerLossAnalysis";
import PoleManagement from "@/pages/PoleManagement";
import FeederManagement from "@/pages/FeederManagement";

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
            <svg className="w-7 h-7 text-primary-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
          </div>
          <div className="w-8 h-8 border-3 border-muted border-t-primary rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground font-medium">Loading EVE Electric...</p>
        </div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === "user_not_registered") {
      return <UserNotRegisteredError />;
    } else if (authError.type === "auth_required") {
      navigateToLogin();
      return null;
    }
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tenants" element={<Tenants />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/meters" element={<Meters />} />
          <Route path="/installations" element={<Installations />} />
          <Route path="/gis" element={<GISMapping />} />
          <Route path="/consumption" element={<Consumption />} />
          <Route path="/vending" element={<Vending />} />
          <Route path="/energy-loss" element={<EnergyLoss />} />
          <Route path="/bypass" element={<BypassDetection />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/api-center" element={<APICenter />} />
          <Route path="/users" element={<UserManagement />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/audit-logs" element={<AuditLogs />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/noc" element={<NOC />} />
          <Route path="/work-orders" element={<WorkOrders />} />
          <Route path="/firmware" element={<FirmwareManagement />} />
          <Route path="/transformers" element={<Transformers />} />
          <Route path="/concentrators" element={<Concentrators />} />
          <Route path="/parameters" element={<BasicParameters />} />
          <Route path="/revenue" element={<RevenueDashboard />} />
          <Route path="/ami-commands" element={<AMICommandCenter />} />
          <Route path="/archives" element={<ArchiveManagement />} />
          <Route path="/network-hierarchy" element={<NetworkHierarchy />} />
          <Route path="/meter-management" element={<MeterManagement />} />
          <Route path="/utility-management" element={<UtilityManagement />} />
          <Route path="/events-alarms" element={<EventsAlarms />} />
          <Route path="/reconciliation" element={<ReconciliationEngine />} />
          <Route path="/load-profile" element={<LoadProfileAnalysis />} />
          <Route path="/transformer-loss" element={<TransformerLossAnalysis />} />
          <Route path="/poles" element={<PoleManagement />} />
          <Route path="/feeders" element={<FeederManagement />} />
        </Route>
      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  );
}

export default App;