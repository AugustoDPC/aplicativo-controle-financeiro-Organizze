
import { useFinancas } from "@/contexts/FinancasContext";
import { formatCurrency } from "@/utils/formatters";
import { Card } from "@/components/ui/card";
import { transacoesParaMes } from "@/utils/recorrentes";

interface ResumoSaldoProps {
  selectedAccount: string;
  currentMonth: string;
}

export const ResumoSaldo = ({ selectedAccount, currentMonth }: ResumoSaldoProps) => {
  const { contas, transacoes } = useFinancas();

  const getBalanceInfo = () => {
    // Inclui recorrentes projetadas para o mês selecionado.
    const monthTransactions = transacoesParaMes(transacoes, currentMonth);

    if (selectedAccount === "all") {
      // Filtrar transações de todas as contas para o mês selecionado
      const monthExpenses = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
      
      const monthIncome = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
      
      const monthBalance = monthIncome - monthExpenses;
      
      return {
        income: monthIncome,
        expenses: monthExpenses,
        balance: monthBalance,
        accountName: "Saldo geral"
      };
    } else {
      // Filtrar transações da conta específica para o mês selecionado
      const accountMonthTransactions = monthTransactions.filter(t => 
        t.accountId === selectedAccount
      );
      
      const monthExpenses = accountMonthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
      
      const monthIncome = accountMonthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
      
      const monthBalance = monthIncome - monthExpenses;
      
      const account = contas.find(a => a.id === selectedAccount);
      const accountName = account ? account.name : "Conta não encontrada";
      
      return {
        income: monthIncome,
        expenses: monthExpenses,
        balance: monthBalance,
        accountName
      };
    }
  };

  const { income, expenses, balance, accountName } = getBalanceInfo();

  return (
    <Card className="p-4 mt-6">
      <div className="space-y-4">
        <div>
          <p className="text-sm text-gray-600 mb-3">{accountName} - Resumo do mês</p>
        </div>
        
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-sm text-gray-600">Receitas</p>
            <p className="font-bold text-lg text-green-600">{formatCurrency(income)}</p>
          </div>
          
          <div>
            <p className="text-sm text-gray-600">Despesas</p>
            <p className="font-bold text-lg text-red-600">{formatCurrency(expenses)}</p>
          </div>
          
          <div>
            <p className="text-sm text-gray-600">Saldo</p>
            <p className={`font-bold text-lg ${balance >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
              {formatCurrency(balance)}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
};
