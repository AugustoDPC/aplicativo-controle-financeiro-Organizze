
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
  getCategorias,
  addCategoria,
  updateCategoria,
  deleteCategoria,
  defaultCategories,
} from "../services/categoriasService";
import { getAccounts, addAccount, updateAccount, deleteAccount } from "../services/contasService";
import {
  getTransactions,
  addTransaction,
  addInstallmentTransaction,
  updateTransaction,
  deleteTransaction,
} from "../services/transacoesService";
import {
  getMonthlyIncome,
  getTotalMonthlyIncome,
  addMonthlyIncome,
  updateMonthlyIncome,
  deleteMonthlyIncome,
} from "../services/receitasService";
import { getFinancialSummary } from "../services/resumoService";
import { useToast } from "@/hooks/use-toast";

interface FinancasContextType {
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
  addCategoria: (categoria: Omit<Category, "id" | "custom">) => void;
  updateCategoria: (categoria: Category) => void;
  deleteCategoria: (categoriaId: string) => void;
  refreshData: () => void;
}

const FinancasContext = createContext<FinancasContextType | undefined>(undefined);

export const FinancasProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [contas, setContas] = useState<Account[]>([]);
  const [transacoes, setTransacoes] = useState<Transaction[]>([]);
  const [receitasMensais, setReceitasMensais] = useState<MonthlyIncome[]>([]);
  const [totalReceitaMensal, setTotalReceitaMensal] = useState<number>(0);
  const [categorias, setCategorias] = useState<Category[]>(defaultCategories);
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
    setContas(getAccounts(emailUsuario));
    setTransacoes(getTransactions(emailUsuario));
    setReceitasMensais(getMonthlyIncome(emailUsuario));
    setTotalReceitaMensal(getTotalMonthlyIncome(emailUsuario));
    setResumo(getFinancialSummary(emailUsuario));
    setCategorias(getCategorias(emailUsuario));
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

  const adicionarCategoria = (categoria: Omit<Category, "id" | "custom">) => {
    try {
      addCategoria(categoria, emailUsuario);
      atualizarDados();
      toast({ title: "Categoria criada", description: `"${categoria.name}" foi adicionada.` });
    } catch {
      toast({ title: "Erro", description: "Não foi possível criar a categoria.", variant: "destructive" });
    }
  };

  const editarCategoria = (categoria: Category) => {
    try {
      updateCategoria(categoria, emailUsuario);
      atualizarDados();
      toast({ title: "Categoria atualizada", description: `"${categoria.name}" foi atualizada.` });
    } catch {
      toast({ title: "Erro", description: "Não foi possível atualizar a categoria.", variant: "destructive" });
    }
  };

  const removerCategoria = (categoriaId: string) => {
    try {
      deleteCategoria(categoriaId, emailUsuario);
      atualizarDados();
      toast({ title: "Categoria removida", description: "A categoria foi removida." });
    } catch {
      toast({ title: "Erro", description: "Não foi possível remover a categoria.", variant: "destructive" });
    }
  };

  return (
    <FinancasContext.Provider
      value={{
        contas,
        transacoes,
        receitasMensais,
        categorias,
        totalReceitaMensal,
        resumo,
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
        addCategoria: adicionarCategoria,
        updateCategoria: editarCategoria,
        deleteCategoria: removerCategoria,
        refreshData: atualizarDados,
      }}
    >
      {children}
    </FinancasContext.Provider>
  );
};

export const useFinancas = () => {
  const context = useContext(FinancasContext);
  if (context === undefined) {
    throw new Error("useFinancas deve ser usado dentro de FinancasProvider");
  }
  return context;
};

// Alias para compatibilidade retroativa durante a migração.
export const FinanceProvider = FinancasProvider;
export const useFinance = useFinancas;

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount);
}
