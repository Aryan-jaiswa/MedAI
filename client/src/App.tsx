import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import EmergencyButton from "@/components/ui/emergency-button";
import Dashboard from "@/pages/dashboard";
import Reports from "@/pages/reports";
import Chat from "@/pages/chat";
import Suggestions from "@/pages/suggestions";
import DoctorBridge from "@/pages/doctor-bridge";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/reports" component={Reports} />
      <Route path="/chat" component={Chat} />
      <Route path="/suggestions" component={Suggestions} />
      <Route path="/doctor-bridge" component={DoctorBridge} />
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background text-foreground antialiased">
          <Header />
          <div className="flex min-h-[calc(100vh-80px)]">
            <div className="hidden md:block">
              <Sidebar />
            </div>
            <main className="flex-1 overflow-auto">
              <Router />
            </main>
          </div>
          <EmergencyButton />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
