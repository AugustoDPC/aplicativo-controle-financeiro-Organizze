import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { BalanceCard } from "@/components/dashboard/BalanceCard";
import { AccountsList } from "@/components/dashboard/AccountsList";
import { ExpensesByCategory } from "@/components/dashboard/ExpensesByCategory";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { TransactionsList } from "@/components/dashboard/TransactionsList";
import { TransactionFilter } from "@/components/transactions/TransactionFilter";
import { BalanceSummary } from "@/components/transactions/BalanceSummary";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { AddTransactionForm } from "@/components/forms/AddTransactionForm";
import { AddInstallmentTransactionForm } from "@/components/forms/AddInstallmentTransactionForm";
import { PlusCircle, CreditCard, Plus, ChevronLeft, ChevronRight, List, BarChart3 } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Relatorios from "./Relatorios";

const Index = () => {
  const [isAddTransactionOpen, setIsAddTransactionOpen] = useState(false);
  const [isAddInstallmentOpen, setIsAddInstallmentOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAccount, setSelectedAccount] = useState("all");
  const [currentDate, setCurrentDate] = useState(new Date());
  const isMobile = useIsMobile();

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
          <TabsList className="grid w-auto grid-cols-3">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <PlusCircle className="w-4 h-4" />
              Início
            </TabsTrigger>
            <TabsTrigger value="transactions" className="flex items-center gap-2">
              <List className="w-4 h-4" />
              Lançamentos
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-2">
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

        <TabsContent value="dashboard">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <BalanceCard />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1">
              <AccountsList />
            </div>
            <div className="md:col-span-2">
              <div className="grid grid-cols-1 gap-4">
                <ExpensesByCategory />
                <RecentTransactions onViewAll={() => setActiveTab("transactions")} />
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="transactions">
          <div className="flex justify-between items-center mb-6">
            <div>
              <div className="flex items-center gap-4 mb-2">
                <h1 className="text-2xl font-bold">Lançamentos</h1>
                <div className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">
                  +
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => navigateMonth('prev')}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="font-medium capitalize min-w-32 text-center">{monthYear}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => navigateMonth('next')}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          <TransactionFilter
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            selectedAccount={selectedAccount}
            onAccountChange={setSelectedAccount}
          />

          <TransactionsList 
            searchTerm={searchTerm}
            selectedAccount={selectedAccount}
            currentMonth={currentMonth}
          />

          <BalanceSummary 
            selectedAccount={selectedAccount}
            currentMonth={currentMonth}
          />
        </TabsContent>

        <TabsContent value="reports">
          <Relatorios />
        </TabsContent>
      </Tabs>

      {isMobile && activeTab === "dashboard" && (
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
          <AddTransactionForm onClose={() => setIsAddTransactionOpen(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={isAddInstallmentOpen} onOpenChange={setIsAddInstallmentOpen}>
        <DialogContent>
          <DialogTitle>Adicionar Despesa Parcelada</DialogTitle>
          <AddInstallmentTransactionForm onClose={() => setIsAddInstallmentOpen(false)} />
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default Index;