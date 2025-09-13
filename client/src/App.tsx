import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "./lib/auth";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import BotConfig from "@/pages/bot-config";
import MediaManager from "@/pages/media-manager";
import MessageComposer from "@/pages/message-composer";
import Automation from "@/pages/automation";
import UserManagement from "@/pages/user-management";
import ActivityLogs from "@/pages/activity-logs";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import NotFound from "@/pages/not-found";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <Header />
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => (
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      )} />
      <Route path="/bot-config" component={() => (
        <ProtectedRoute>
          <BotConfig />
        </ProtectedRoute>
      )} />
      <Route path="/media-manager" component={() => (
        <ProtectedRoute>
          <MediaManager />
        </ProtectedRoute>
      )} />
      <Route path="/message-composer" component={() => (
        <ProtectedRoute>
          <MessageComposer />
        </ProtectedRoute>
      )} />
      <Route path="/automation" component={() => (
        <ProtectedRoute>
          <Automation />
        </ProtectedRoute>
      )} />
      <Route path="/user-management" component={() => (
        <ProtectedRoute>
          <UserManagement />
        </ProtectedRoute>
      )} />
      <Route path="/activity-logs" component={() => (
        <ProtectedRoute>
          <ActivityLogs />
        </ProtectedRoute>
      )} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="dark">
          <Toaster />
          <Router />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
