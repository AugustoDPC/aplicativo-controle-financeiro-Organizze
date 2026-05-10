
import React, { createContext, useContext, useEffect, useState } from "react";
import {
  Account,
  Transaction,
  MonthlyIncome,
  Category,
  CategoryType,
  Meta,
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
  getTotalMonthlyRecurringExpense,
  addMonthlyIncome,
  updateMonthlyIncome,
  deleteMonthlyIncome,
} from "../services/receitasService";
import { getFinancialSummary } from "../services/resumoService";
import { getMetas, addMeta, updateMeta, deleteMeta } from "../services/metasService";
import { obterMesAno } from "@/utils/datas";
import { useToast } from "@/hooks/use-toast";
import { criarNotificador } from "@/utils/notificacoes";

export interface MetaComProgresso extends Meta {
  valorAtual: number;
  percentual: number;
  status: 'ok' | 'atencao' | 'critico';
}

interface FinancasContextType {
  contas: Account[];
  transacoes: Transaction[];
  receitasMensais: MonthlyIncome[];
  categorias: Category[];
  totalReceitaMensal: number;
  totalDespesaRecorrente: number;
  metas: MetaComProgresso[];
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
  addMeta: (meta: Omit<Meta, "id">) => void;
  updateMeta: (meta: Meta) => void;
  deleteMeta: (metaId: string) => void;
  refreshData: () => void;
}

const FinancasContext = createContext<FinancasContextType | undefined>(undefined);

export const FinancasProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [contas, setContas] = useState<Account[]>([]);
  const [transacoes, setTransacoes] = useState<Transaction[]>([]);
  const [receitasMensais, setReceitasMensais] = useState<MonthlyIncome[]>([]);
  const [totalReceitaMensal, setTotalReceitaMensal] = useState<number>(0);
  const [totalDespesaRecorrente, setTotalDespesaRecorrente] = useState<number>(0);
  const [categorias, setCategorias] = useState<Category[]>(defaultCategories);
  const [metas, setMetas] = useState<MetaComProgresso[]>([]);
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
  const notif = criarNotificador(toast);
  const emailUsuario = "default_user"; // Usa um e-mail padrão.

  const calcularProgresso = (
    metasRaw: Meta[],
    transacoesAtuais: Transaction[],
    resumoAtual: ReturnType<typeof getFinancialSummary>,
  ): MetaComProgresso[] => {
    const mesAtual = obterMesAno();
    const txMes = transacoesAtuais.filter((t) => t.date.startsWith(mesAtual));

    return metasRaw.map((meta) => {
      let valorAtual = 0;

      if (meta.tipo === "limite_categoria") {
        valorAtual = txMes
          .filter((t) => t.type === "expense" && t.categoryId === meta.categoryId)
          .reduce((s, t) => s + t.amount, 0);
      } else {
        valorAtual = Math.max(0, resumoAtual.totalIncome - resumoAtual.totalExpenses);
      }

      const percentual = meta.valorAlvo > 0
        ? Math.min(Math.round((valorAtual / meta.valorAlvo) * 100), 999)
        : 0;

      const status =
        meta.tipo === "limite_categoria"
          ? percentual >= 90 ? "critico" : percentual >= 70 ? "atencao" : "ok"
          : percentual >= 100 ? "ok" : percentual >= 70 ? "atencao" : "critico";

      return { ...meta, valorAtual, percentual, status };
    });
  };

  const atualizarDados = () => {
    const txAtuais = getTransactions(emailUsuario);
    const resumoAtual = getFinancialSummary(emailUsuario);
    const metasRaw = getMetas(emailUsuario);

    setContas(getAccounts(emailUsuario));
    setTransacoes(txAtuais);
    setReceitasMensais(getMonthlyIncome(emailUsuario));
    setTotalReceitaMensal(getTotalMonthlyIncome(emailUsuario));
    setTotalDespesaRecorrente(getTotalMonthlyRecurringExpense(emailUsuario));
    setResumo(resumoAtual);
    setCategorias(getCategorias(emailUsuario));
    setMetas(calcularProgresso(metasRaw, txAtuais, resumoAtual));
  };

  useEffect(() => {
    atualizarDados();
  }, []);

  const adicionarConta = (account: Omit<Account, "id">) => {
    try {
      addAccount(account, emailUsuario);
      atualizarDados();
      notif.contaAdicionada();
    } catch (error) {
      notif.erroConta();
    }
  };

  const atualizarConta = (account: Account) => {
    try {
      updateAccount(account, emailUsuario);
      atualizarDados();
      notif.contaAtualizada();
    } catch (error) {
      notif.erroConta();
    }
  };

  const removerConta = (accountId: string) => {
    try {
      deleteAccount(accountId, emailUsuario);
      atualizarDados();
      notif.contaRemovida();
    } catch (error) {
      notif.erroConta();
    }
  };

  const adicionarTransacao = (transaction: Omit<Transaction, "id">) => {
    try {
      addTransaction(transaction, emailUsuario);
      atualizarDados();
      notif.transacaoAdicionada();
    } catch (error) {
      notif.erroTransacao();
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
      notif.sucesso(
        "Despesa parcelada adicionada",
        `${data.installments} parcelas de ${formatCurrency(data.totalAmount / data.installments)} foram criadas.`,
      );
    } catch (error) {
      notif.erroTransacao();
    }
  };

  const atualizarTransacao = (transaction: Transaction) => {
    try {
      updateTransaction(transaction, emailUsuario);
      atualizarDados();
      notif.transacaoAtualizada();
    } catch (error) {
      notif.erroTransacao();
    }
  };

  const removerTransacao = (transactionId: string) => {
    try {
      deleteTransaction(transactionId, emailUsuario);
      atualizarDados();
      notif.transacaoRemovida();
    } catch (error) {
      notif.erroTransacao();
    }
  };

  const adicionarReceitaMensal = (income: Omit<MonthlyIncome, "id">) => {
    try {
      addMonthlyIncome(income, emailUsuario);
      atualizarDados();
      notif.receitaAdicionada();
    } catch (error) {
      notif.erroReceita();
    }
  };

  const atualizarReceitaMensal = (income: MonthlyIncome) => {
    try {
      updateMonthlyIncome(income, emailUsuario);
      atualizarDados();
      notif.receitaAtualizada();
    } catch (error) {
      notif.erroReceita();
    }
  };

  const removerReceitaMensal = (incomeId: string) => {
    try {
      deleteMonthlyIncome(incomeId, emailUsuario);
      atualizarDados();
      notif.receitaRemovida();
    } catch (error) {
      notif.erroReceita();
    }
  };

  const adicionarCategoria = (categoria: Omit<Category, "id" | "custom">) => {
    try {
      addCategoria(categoria, emailUsuario);
      atualizarDados();
      notif.categoriaAdicionada(categoria.name);
    } catch {
      notif.erroCategoria();
    }
  };

  const editarCategoria = (categoria: Category) => {
    try {
      updateCategoria(categoria, emailUsuario);
      atualizarDados();
      notif.categoriaAtualizada(categoria.name);
    } catch {
      notif.erroCategoria();
    }
  };

  const removerCategoria = (categoriaId: string) => {
    try {
      deleteCategoria(categoriaId, emailUsuario);
      atualizarDados();
      notif.categoriaRemovida();
    } catch {
      notif.erroCategoria();
    }
  };

  const adicionarMeta = (meta: Omit<Meta, "id">) => {
    try {
      addMeta(meta, emailUsuario);
      atualizarDados();
      notif.metaCriada(meta.nome);
    } catch {
      notif.erroMeta();
    }
  };

  const editarMeta = (meta: Meta) => {
    try {
      updateMeta(meta, emailUsuario);
      atualizarDados();
      notif.metaAtualizada(meta.nome);
    } catch {
      notif.erroMeta();
    }
  };

  const removerMeta = (metaId: string) => {
    try {
      deleteMeta(metaId, emailUsuario);
      atualizarDados();
      notif.metaRemovida();
    } catch {
      notif.erroMeta();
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
        totalDespesaRecorrente,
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
        metas,
        addMeta: adicionarMeta,
        updateMeta: editarMeta,
        deleteMeta: removerMeta,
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
