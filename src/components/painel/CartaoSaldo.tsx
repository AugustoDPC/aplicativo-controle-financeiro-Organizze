
import { useFinancas } from "@/contexts/FinancasContext";
import { formatCurrency } from "@/utils/formatters";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { transacoesParaMes } from "@/utils/recorrentes";

export const CartaoSaldo = () => {
  const { resumo, transacoes } = useFinancas();
  const [showBalance, setShowBalance] = useState(true);

  const toggleBalanceVisibility = () => {
    setShowBalance(!showBalance);
  };

  // Calcula os totais mensais do mês atual incluindo recorrentes projetadas.
  const getCurrentMonthTotals = () => {
    const currentDate = new Date();
    const currentMonth = currentDate.getFullYear() + '-' + String(currentDate.getMonth() + 1).padStart(2, '0');
    const txMes = transacoesParaMes(transacoes, currentMonth);

    // Obtém receitas do mês atual.
    const receitaMensal = txMes
      .filter(transaction => transaction.type === 'income')
      .reduce((total, transaction) => total + transaction.amount, 0);

    // Obtém despesas do mês atual.
    const despesasMensais = txMes
      .filter(transaction => transaction.type === 'expense')
      .reduce((total, transaction) => total + transaction.amount, 0);

    return {
      income: receitaMensal,
      expenses: despesasMensais,
      balance: receitaMensal - despesasMensais
    };
  };

  const monthlyTotals = getCurrentMonthTotals();

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 mb-4">
      <div className="flex justify-end items-center mb-2">
        <button onClick={toggleBalanceVisibility}>
          {showBalance ? (
            <Eye className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          ) : (
            <EyeOff className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          )}
        </button>
      </div>
      <div className="flex items-center mb-2">
        <div className="text-2xl font-bold">
          {showBalance ? (
            formatCurrency(monthlyTotals.balance)
          ) : (
            "••••••"
          )}
        </div>
      </div>
      <div className="flex justify-between text-sm">
        <div>
          <p className="text-gray-500 dark:text-gray-400">receita mensal</p>
          <p className="text-green-500">
            + {showBalance ? formatCurrency(monthlyTotals.income) : "••••••"}
          </p>
        </div>
        <div>
          <p className="text-gray-500 dark:text-gray-400">despesas mensais</p>
          <p className="text-red-500">
            - {showBalance ? formatCurrency(monthlyTotals.expenses) : "••••••"}
          </p>
        </div>
      </div>
    </div>
  );
};
