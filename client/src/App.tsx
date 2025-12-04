import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import DashboardLayout from "./components/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import AIManager from "./pages/AIManager";
import Releases from "./pages/Releases";
import Tasks from "./pages/Tasks";
import Marketing from "./pages/Marketing";
import Revenue from "./pages/Revenue";
import Prompts from "./pages/Prompts";
import Trends from "./pages/Trends";

function Router() {
  return (
    <DashboardLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/ai-manager" component={AIManager} />
        <Route path="/releases" component={Releases} />
        <Route path="/tasks" component={Tasks} />
        <Route path="/marketing" component={Marketing} />
        <Route path="/revenue" component={Revenue} />
        <Route path="/prompts" component={Prompts} />
        <Route path="/trends" component={Trends} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </DashboardLayout>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="dark"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
