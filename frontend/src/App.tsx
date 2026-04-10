import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LanguageProvider } from "@/contexts/LanguageContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import { InstallPWA } from "@/components/InstallPWA";
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import Schemes from "./pages/Schemes";
import SchemesList from "./pages/SchemesList";
import Grievances from "./pages/Grievances";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import VoiceTest from "./pages/VoiceTest";
import OfficerLogin from "./pages/OfficerLogin";
import OfficerDashboard from "./pages/OfficerDashboard";
import ComplaintDetail from "./pages/ComplaintDetail";
import GrievanceDetail from "./pages/GrievanceDetail";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <InstallPWA />
        <BrowserRouter
          future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true,
          }}
        >
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/voice-test" element={<VoiceTest />} />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/schemes" 
              element={
                <ProtectedRoute>
                  <SchemesList />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/grievances" 
              element={
                <ProtectedRoute>
                  <Grievances />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/grievance/:id" 
              element={
                <ProtectedRoute>
                  <GrievanceDetail />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/contact" 
              element={
                <ProtectedRoute>
                  <Contact />
                </ProtectedRoute>
              } 
            />
            {/* Officer Routes */}
            <Route path="/officer/login" element={<OfficerLogin />} />
            <Route path="/officer/dashboard" element={<OfficerDashboard />} />
            <Route path="/officer/complaint/:id" element={<ComplaintDetail />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
