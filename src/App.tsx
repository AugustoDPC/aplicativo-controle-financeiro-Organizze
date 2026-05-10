
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import Relatorios from "./pages/Relatorios";
import Perfil from "./pages/Perfil";
import NaoEncontrado from "./pages/NaoEncontrado";
import { FinanceProvider } from "./contexts/FinancasContext";
import { DashboardLayout } from "./components/layout/DashboardLayout";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <FinanceProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/dashboard" element={<Navigate to="/" replace />} />
            <Route path="/transacoes" element={<Navigate to="/" replace />} />
            <Route path="/relatorios" element={<DashboardLayout><Relatorios /></DashboardLayout>} />
            <Route path="/perfil" element={<Perfil />} />
            <Route path="*" element={<NaoEncontrado />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </FinanceProvider>
  </QueryClientProvider>
);

export default App;
