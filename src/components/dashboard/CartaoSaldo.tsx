
<<<<<<< HEAD:src/components/dashboard/CartaoSaldo.tsx
import { useFinancas } from "@/contexts/FinancasContext";
=======
import { useFinancas } from "@/contexts/FinanceContext";
>>>>>>> main:src/components/dashboard/BalanceCard.tsx
import { formatCurrency } from "@/utils/formatters";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

<<<<<<< HEAD:src/components/dashboard/CartaoSaldo.tsx
export const CartaoSaldo = () => {
=======
export const BalanceCard = () => {
>>>>>>> main:src/components/dashboard/BalanceCard.tsx
  const { resumo, transacoes } = useFinancas();
  const [showBalance, setShowBalance] = useState(true);

  const toggleBalanceVisibility = () => {
    setShowBalance(!showBalance);
  };

  // Calcula os totais mensais do mês atual.
  const getCurrentMonthTotals = () => {
    const currentDate = new Date();
    const currentMonth = currentDate.getFullYear() + '-' + String(currentDate.getMonth() + 1).padStart(2, '0');
    
<<<<<<< HEAD:src/components/dashboard/CartaoSaldo.tsx
    // Obtém receitas do mês atual.
    const receitaMensal = transacoes
=======
    // Get income for current month
    const monthlyIncome = transacoes
>>>>>>> main:src/components/dashboard/BalanceCard.tsx
      .filter(transaction => 
        transaction.type === 'income' && 
        transaction.date && transaction.date.startsWith(currentMonth)
      )
      .reduce((total, transaction) => total + transaction.amount, 0);

<<<<<<< HEAD:src/components/dashboard/CartaoSaldo.tsx
    // Obtém despesas do mês atual.
    const despesasMensais = transacoes
=======
    // Get expenses for current month
    const monthlyExpenses = transacoes
>>>>>>> main:src/components/dashboard/BalanceCard.tsx
      .filter(transaction => 
        transaction.type === 'expense' && 
        transaction.date && transaction.date.startsWith(currentMonth)
      )
      .reduce((total, transaction) => total + transaction.amount, 0);

    return {
      income: receitaMensal,
      expenses: despesasMensais,
      balance: receitaMensal - despesasMensais
    };
  };

  const monthlyTotals = getCurrentMonthTotals();

  return (
    <div className="bg-white rounded-lg shadow-md p-4 mb-4">
      <div className="flex justify-end items-center mb-2">
        <button onClick={toggleBalanceVisibility}>
          {showBalance ? (
            <Eye className="w-4 h-4 text-gray-500" />
          ) : (
            <EyeOff className="w-4 h-4 text-gray-500" />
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
          <p className="text-gray-500">receita mensal</p>
          <p className="text-green-500">
            + {showBalance ? formatCurrency(monthlyTotals.income) : "••••••"}
          </p>
        </div>
        <div>
          <p className="text-gray-500">despesas mensais</p>
          <p className="text-red-500">
            - {showBalance ? formatCurrency(monthlyTotals.expenses) : "••••••"}
          </p>
        </div>
      </div>
    </div>
  );
};
