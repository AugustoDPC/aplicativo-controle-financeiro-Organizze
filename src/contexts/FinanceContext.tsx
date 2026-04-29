
import React, { createContext, useContext, useEffect, useState } from "react";
import { 
  Account, 
  Transaction, 
  MonthlyIncome, 
  Category, 
  CategoryType, 
  UserFinancialData 
} from "../types/finance";
import {
  getFinancialData,
  saveFinancialData,
  getAccounts,
  addAccount,
  updateAccount,
  deleteAccount,
  getTransactions,
  addTransaction,
  addInstallmentTransaction,
  updateTransaction,
  deleteTransaction,
  getMonthlyIncome,
  getTotalMonthlyIncome,
  addMonthlyIncome,
  updateMonthlyIncome,
  deleteMonthlyIncome,
  getFinancialSummary,
  defaultCategories
} from "../services/storageService";
import { useToast } from "@/hooks/use-toast";

interface FinanceContextType {
  contas: Account[];
  transacoes: Transaction[];
  receitasMensais: MonthlyIncome[];
  categorias: Category[];
  totalReceitaMensal: number;
  resumo: {
    totalReceitas: number;
    totalDespesas: number;
    saldoDisponivel: number;
    despesasPorCategoria: {
      categoryId: CategoryType;
      categoryName: string;
      color: string;
      amount: number;
    }[];
  };
  accounts: Account[];
  transactions: Transaction[];
  monthlyIncomes: MonthlyIncome[];
  categories: Category[];
  totalMonthlyIncome: number;
  summary: {
    totalIncome: number;
    totalExpenses: number;
    availableBalance: number;
    expensesByCategory: {
      categoryId: CategoryType;
      categoryName: string;
      color: string;
      amount: number;
    }[];
  };
  addAccount: (account: Omit<Account, "id">) => void;
  updateAccount: (account: Account) => void;
  deleteAccount: (accountId: string) => void;
  addTransaction: (transaction: Omit<Transaction, "id">) => void;
  addInstallmentTransaction: (data: {
    description: string;
    totalAmount: number;
    installments: number;
    startDate: string;
    categoryId: CategoryType;
    accountId: string;
  }) => void;
  updateTransaction: (transaction: Transaction) => void;
  deleteTransaction: (transactionId: string) => void;
  addMonthlyIncome: (income: Omit<MonthlyIncome, "id">) => void;
  updateMonthlyIncome: (income: MonthlyIncome) => void;
  deleteMonthlyIncome: (incomeId: string) => void;
  refreshData: () => void;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [contas, setContas] = useState<Account[]>([]);
  const [transacoes, setTransacoes] = useState<Transaction[]>([]);
  const [receitasMensais, setReceitasMensais] = useState<MonthlyIncome[]>([]);
  const [totalReceitaMensal, setTotalReceitaMensal] = useState<number>(0);
  const [resumo, setResumo] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    availableBalance: 0,
    expensesByCategory: [] as {
      categoryId: CategoryType;
      categoryName: string;
      color: string;
      amount: number;
    }[],
  });
  
  const { toast } = useToast();
  const emailUsuario = "default_user"; // Usa um e-mail padrão.

  const atualizarDados = () => {
    const contas = getAccounts(emailUsuario);
    const transacoes = getTransactions(emailUsuario);
    const receitasMensais = getMonthlyIncome(emailUsuario);
    const totalReceitaMensal = getTotalMonthlyIncome(emailUsuario);
    const resumo = getFinancialSummary(emailUsuario);

    setContas(contas);
    setTransacoes(transacoes);
    setReceitasMensais(receitasMensais);
    setTotalReceitaMensal(totalReceitaMensal);
    setResumo(resumo);
  };

  useEffect(() => {
    atualizarDados();
  }, []);

  const adicionarConta = (account: Omit<Account, "id">) => {
    try {
      addAccount(account, emailUsuario);
      atualizarDados();
      toast({
        title: "Conta adicionada",
        description: "A conta foi adicionada com sucesso.",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível adicionar a conta.",
        variant: "destructive",
      });
    }
  };

  const atualizarConta = (account: Account) => {
    try {
      updateAccount(account, emailUsuario);
      atualizarDados();
      toast({
        title: "Conta atualizada",
        description: "A conta foi atualizada com sucesso.",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar a conta.",
        variant: "destructive",
      });
    }
  };

  const removerConta = (accountId: string) => {
    try {
      deleteAccount(accountId, emailUsuario);
      atualizarDados();
      toast({
        title: "Conta removida",
        description: "A conta foi removida com sucesso.",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível remover a conta.",
        variant: "destructive",
      });
    }
  };

  const adicionarTransacao = (transaction: Omit<Transaction, "id">) => {
    try {
      addTransaction(transaction, emailUsuario);
      atualizarDados();
      toast({
        title: "Transação adicionada",
        description: "A transação foi adicionada com sucesso.",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível adicionar a transação.",
        variant: "destructive",
      });
    }
  };

  const adicionarTransacaoParcelada = (data: {
    description: string;
    totalAmount: number;
    installments: number;
    startDate: string;
    categoryId: CategoryType;
    accountId: string;
  }) => {
    try {
      addInstallmentTransaction(data, emailUsuario);
      atualizarDados();
      toast({
        title: "Despesa parcelada adicionada",
        description: `${data.installments} parcelas de ${formatCurrency(data.totalAmount / data.installments)} foram criadas.`,
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível adicionar a despesa parcelada.",
        variant: "destructive",
      });
    }
  };

  const atualizarTransacao = (transaction: Transaction) => {
    try {
      updateTransaction(transaction, emailUsuario);
      atualizarDados();
      toast({
        title: "Transação atualizada",
        description: "A transação foi atualizada com sucesso.",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar a transação.",
        variant: "destructive",
      });
    }
  };

  const removerTransacao = (transactionId: string) => {
    try {
      deleteTransaction(transactionId, emailUsuario);
      atualizarDados();
      toast({
        title: "Transação removida",
        description: "A transação foi removida com sucesso.",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível remover a transação.",
        variant: "destructive",
      });
    }
  };

  const adicionarReceitaMensal = (income: Omit<MonthlyIncome, "id">) => {
    try {
      addMonthlyIncome(income, emailUsuario);
      atualizarDados();
      toast({
        title: "Receita adicionada",
        description: "A receita foi adicionada com sucesso.",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível adicionar a receita.",
        variant: "destructive",
      });
    }
  };

  const atualizarReceitaMensal = (income: MonthlyIncome) => {
    try {
      updateMonthlyIncome(income, emailUsuario);
      atualizarDados();
      toast({
        title: "Receita atualizada",
        description: "A receita foi atualizada com sucesso.",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar a receita.",
        variant: "destructive",
      });
    }
  };

  const removerReceitaMensal = (incomeId: string) => {
    try {
      deleteMonthlyIncome(incomeId, emailUsuario);
      atualizarDados();
      toast({
        title: "Receita removida",
        description: "A receita foi removida com sucesso.",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível remover a receita.",
        variant: "destructive",
      });
    }
  };

  return (
    <FinanceContext.Provider
      value={{
        contas,
        transacoes,
        receitasMensais,
        categorias: defaultCategories,
        totalReceitaMensal,
        resumo,
        accounts: contas,
        transactions: transacoes,
        monthlyIncomes: receitasMensais,
        categories: defaultCategories,
        totalMonthlyIncome: totalReceitaMensal,
        summary: resumo,
        addAccount: adicionarConta,
        updateAccount: atualizarConta,
        deleteAccount: removerConta,
        addTransaction: adicionarTransacao,
        addInstallmentTransaction: adicionarTransacaoParcelada,
        updateTransaction: atualizarTransacao,
        deleteTransaction: removerTransacao,
        addMonthlyIncome: adicionarReceitaMensal,
        updateMonthlyIncome: atualizarReceitaMensal,
        deleteMonthlyIncome: removerReceitaMensal,
        refreshData: atualizarDados,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (context === undefined) {
    throw new Error("useFinance must be used within a FinanceProvider");
  }
  return context;
};

export const useFinancas = useFinance;

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount);
}
