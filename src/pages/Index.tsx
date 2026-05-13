import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { CartaoSaldo } from "@/components/painel/CartaoSaldo";
import { ListaContas } from "@/components/painel/ListaContas";
import { DespesasPorCategoria } from "@/components/painel/DespesasPorCategoria";
import { TransacoesRecentes } from "@/components/painel/TransacoesRecentes";
import { ListaTransacoes } from "@/components/painel/ListaTransacoes";
import { FiltroTransacoes } from "@/components/transacoes/FiltroTransacoes";
import { ResumoSaldo } from "@/components/transacoes/ResumoSaldo";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { FormularioAdicionarTransacao } from "@/components/formularios/FormularioAdicionarTransacao";
import { FormularioAdicionarTransacaoParcelada } from "@/components/formularios/FormularioAdicionarTransacaoParcelada";
import { PlusCircle, CreditCard, Plus, ChevronLeft, ChevronRight, List, BarChart3, Target, Download } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useFinancas } from "@/contexts/FinancasContext";
import { ResumoParcelamentos } from "@/components/painel/ResumoParcelamentos";
import { exportarTransacoesCSV } from "@/utils/exportCsv";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Relatorios from "./Relatorios";
import { PainelMetas } from "@/components/metas/PainelMetas";
import { transacoesParaMes } from "@/utils/recorrentes";

const Index = () => {
  const [isAddTransactionOpen, setIsAddTransactionOpen] = useState(false);
  const [isAddInstallmentOpen, setIsAddInstallmentOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("inicio");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAccount, setSelectedAccount] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [currentDate, setCurrentDate] = useState(new Date());
  const isMobile = useIsMobile();
  const { metas, transacoes, contas, categorias } = useFinancas();
  const metasCriticas = metas.filter((m) => m.status === "critico").length;

  const currentMonth = currentDate.toISOString().substring(0, 7);
  const monthYear = currentDate.toLocaleDateString('pt-BR', { 
    month: 'long', 
    year: 'numeric' 
  });

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setCurrentDate(newDate);
  };

  return (
    <DashboardLayout>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="flex justify-between items-center mb-6">
          <TabsList className="grid w-auto grid-cols-4">
            <TabsTrigger value="inicio" className="flex items-center gap-2">
              <PlusCircle className="w-4 h-4" />
              Início
            </TabsTrigger>
            <TabsTrigger value="transacoes" className="flex items-center gap-2">
              <List className="w-4 h-4" />
              Lançamentos
            </TabsTrigger>
            <TabsTrigger value="metas" className="flex items-center gap-2">
              <Target className="w-4 h-4" />
              Metas
              {metasCriticas > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center leading-none">
                  {metasCriticas}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="relatorios" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Relatórios
            </TabsTrigger>
          </TabsList>
          
          {!isMobile && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Nova transação
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => setIsAddTransactionOpen(true)}>
                  <PlusCircle className="w-4 h-4 mr-2" />
                  Transação simples
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setIsAddInstallmentOpen(true)}>
                  <CreditCard className="w-4 h-4 mr-2" />
                  Despesa parcelada
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        <TabsContent value="inicio">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <CartaoSaldo />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1 space-y-4">
              <ListaContas />
              <ResumoParcelamentos />
            </div>
            <div className="md:col-span-2">
              <div className="grid grid-cols-1 gap-4">
                <DespesasPorCategoria />
                <TransacoesRecentes onViewAll={() => setActiveTab("transacoes")} />
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="transacoes">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold mb-2">Lançamentos</h1>
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => navigateMonth('prev')}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="font-medium capitalize min-w-32 text-center">{monthYear}</span>
                <Button variant="ghost" size="icon" onClick={() => navigateMonth('next')}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const filtradas = transacoesParaMes(transacoes, currentMonth);
                exportarTransacoesCSV(filtradas, contas, categorias, `lancamentos-${currentMonth}.csv`);
              }}
            >
              <Download className="w-4 h-4 mr-2" />
              Exportar CSV
            </Button>
          </div>

          <FiltroTransacoes
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            selectedAccount={selectedAccount}
            onAccountChange={setSelectedAccount}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
          />

          <ListaTransacoes
            searchTerm={searchTerm}
            selectedAccount={selectedAccount}
            selectedCategory={selectedCategory}
            currentMonth={currentMonth}
          />

          <ResumoSaldo 
            selectedAccount={selectedAccount}
            currentMonth={currentMonth}
          />
        </TabsContent>

        <TabsContent value="metas">
          <PainelMetas />
        </TabsContent>

        <TabsContent value="relatorios">
          <Relatorios />
        </TabsContent>
      </Tabs>

      {isMobile && activeTab === "inicio" && (
        <div className="fixed bottom-24 right-5 flex flex-col gap-2">
          <Button
            onClick={() => setIsAddInstallmentOpen(true)}
            size="icon"
            variant="outline"
            className="h-12 w-12 rounded-full shadow-lg"
          >
            <CreditCard className="h-6 w-6" />
          </Button>
          <Button
            onClick={() => setIsAddTransactionOpen(true)}
            size="icon"
            className="h-14 w-14 rounded-full shadow-lg"
          >
            <PlusCircle className="h-8 w-8" />
          </Button>
        </div>
      )}

      <Dialog open={isAddTransactionOpen} onOpenChange={setIsAddTransactionOpen}>
        <DialogContent>
          <DialogTitle>Adicionar Transação</DialogTitle>
          <FormularioAdicionarTransacao onClose={() => setIsAddTransactionOpen(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={isAddInstallmentOpen} onOpenChange={setIsAddInstallmentOpen}>
        <DialogContent>
          <DialogTitle>Adicionar Despesa Parcelada</DialogTitle>
          <FormularioAdicionarTransacaoParcelada onClose={() => setIsAddInstallmentOpen(false)} />
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default Index;
