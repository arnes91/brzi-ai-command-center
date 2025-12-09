import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import DashboardLayout from "./components/DashboardLayout";
import { OwnerGuard } from "./components/OwnerGuard";
import Dashboard from "./pages/Dashboard";
import AIManager from "./pages/AIManager";
import Releases from "./pages/Releases";
import Tasks from "./pages/Tasks";
import Marketing from "./pages/Marketing";
import Revenue from "./pages/Revenue";
import Prompts from "./pages/Prompts";
import Trends from "./pages/Trends";
import Portfolio from "./pages/Portfolio";
import DataImport from "./pages/DataImport";
import EarningsExplorer from "./pages/EarningsExplorer";

// Protected dashboard routes - only accessible by owner (arnes.osmic@gmail.com)
function ProtectedDashboard() {
  return (
    <OwnerGuard fallbackPath="/">
      <DashboardLayout>
        <Switch>
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/ai-manager" component={AIManager} />
          <Route path="/releases" component={Releases} />
          <Route path="/tasks" component={Tasks} />
          <Route path="/marketing" component={Marketing} />
          <Route path="/revenue" component={Revenue} />
          <Route path="/prompts" component={Prompts} />
          <Route path="/trends" component={Trends} />
          <Route path="/data-import" component={DataImport} />
          <Route path="/earnings" component={EarningsExplorer} />
          <Route component={NotFound} />
        </Switch>
      </DashboardLayout>
    </OwnerGuard>
  );
}

function Router() {
  return (
    <Switch>
      {/* Public portfolio page */}
      <Route path="/" component={Portfolio} />
      
      {/* Protected dashboard routes */}
      <Route path="/dashboard" component={ProtectedDashboard} />
      <Route path="/ai-manager" component={ProtectedDashboard} />
      <Route path="/releases" component={ProtectedDashboard} />
      <Route path="/tasks" component={ProtectedDashboard} />
      <Route path="/marketing" component={ProtectedDashboard} />
      <Route path="/revenue" component={ProtectedDashboard} />
      <Route path="/prompts" component={ProtectedDashboard} />
      <Route path="/trends" component={ProtectedDashboard} />
      <Route path="/data-import" component={ProtectedDashboard} />
      <Route path="/earnings" component={ProtectedDashboard} />
      
      {/* 404 */}
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
