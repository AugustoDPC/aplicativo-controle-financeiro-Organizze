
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
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [monthlyIncomes, setMonthlyIncome] = useState<MonthlyIncome[]>([]);
  const [totalMonthlyIncome, setTotalMonthlyIncome] = useState<number>(0);
  const [summary, setSummary] = useState({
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
  const userEmail = "default_user"; // Use um email padrão

  const refreshData = () => {
    const accounts = getAccounts(userEmail);
    const transactions = getTransactions(userEmail);
    const monthlyIncomes = getMonthlyIncome(userEmail);
    const totalMonthlyIncome = getTotalMonthlyIncome(userEmail);
    const summary = getFinancialSummary(userEmail);

    setAccounts(accounts);
    setTransactions(transactions);
    setMonthlyIncome(monthlyIncomes);
    setTotalMonthlyIncome(totalMonthlyIncome);
    setSummary(summary);
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleAddAccount = (account: Omit<Account, "id">) => {
    try {
      addAccount(account, userEmail);
      refreshData();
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

  const handleUpdateAccount = (account: Account) => {
    try {
      updateAccount(account, userEmail);
      refreshData();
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

  const handleDeleteAccount = (accountId: string) => {
    try {
      deleteAccount(accountId, userEmail);
      refreshData();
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

  const handleAddTransaction = (transaction: Omit<Transaction, "id">) => {
    try {
      addTransaction(transaction, userEmail);
      refreshData();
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

  const handleAddInstallmentTransaction = (data: {
    description: string;
    totalAmount: number;
    installments: number;
    startDate: string;
    categoryId: CategoryType;
    accountId: string;
  }) => {
    try {
      addInstallmentTransaction(data, userEmail);
      refreshData();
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

  const handleUpdateTransaction = (transaction: Transaction) => {
    try {
      updateTransaction(transaction, userEmail);
      refreshData();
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

  const handleDeleteTransaction = (transactionId: string) => {
    try {
      deleteTransaction(transactionId, userEmail);
      refreshData();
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

  const handleAddMonthlyIncome = (income: Omit<MonthlyIncome, "id">) => {
    try {
      addMonthlyIncome(income, userEmail);
      refreshData();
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

  const handleUpdateMonthlyIncome = (income: MonthlyIncome) => {
    try {
      updateMonthlyIncome(income, userEmail);
      refreshData();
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

  const handleDeleteMonthlyIncome = (incomeId: string) => {
    try {
      deleteMonthlyIncome(incomeId, userEmail);
      refreshData();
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
        accounts,
        transactions,
        monthlyIncomes,
        categories: defaultCategories,
        totalMonthlyIncome,
        summary,
        addAccount: handleAddAccount,
        updateAccount: handleUpdateAccount,
        deleteAccount: handleDeleteAccount,
        addTransaction: handleAddTransaction,
        addInstallmentTransaction: handleAddInstallmentTransaction,
        updateTransaction: handleUpdateTransaction,
        deleteTransaction: handleDeleteTransaction,
        addMonthlyIncome: handleAddMonthlyIncome,
        updateMonthlyIncome: handleUpdateMonthlyIncome,
        deleteMonthlyIncome: handleDeleteMonthlyIncome,
        refreshData,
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

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount);
}
