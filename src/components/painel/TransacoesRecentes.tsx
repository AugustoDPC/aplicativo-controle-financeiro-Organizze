
import { useFinancas } from "@/contexts/FinancasContext";
import { CategoryType, Transaction } from "@/types/finance";
import { formatCurrency } from "@/utils/formatters";
import { getCategoryById } from "@/services/storageService";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  GraduationCap,
  Heart,
  Car,
  Music,
  Utensils,
  Briefcase,
  DogIcon,
  Tag,
  TrendingUp,
  CreditCard,
  Receipt,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface TransacoesRecentesProps {
  onViewAll?: () => void;
}

export const TransacoesRecentes = ({ onViewAll }: TransacoesRecentesProps) => {
  const { transacoes } = useFinancas();
  
  // Agrupa transações parceladas por installmentId.
  const transacoesAgrupadas = transacoes.reduce((acc, transaction) => {
    if (transaction.installments && transaction.installments.installmentId) {
      const installmentId = transaction.installments.installmentId;
      if (!acc[installmentId]) {
        acc[installmentId] = {
          ...transaction,
          amount: transaction.installments.originalAmount,
          description: `${transaction.description} ${transaction.installments.current}/${transaction.installments.total}`,
          isGrouped: true
        };
      }
    } else {
      acc[transaction.id] = transaction;
    }
    return acc;
  }, {} as Record<string, Transaction & { isGrouped?: boolean }>);
  
  // Ordena transações por data (mais recentes primeiro).
  const transacoesOrdenadas = Object.values(transacoesAgrupadas)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5); // Mantém apenas as 5 mais recentes.
    
  const getCategoryIcon = (categoryId: CategoryType) => {
    switch (categoryId) {
      case "education":
        return <GraduationCap className="w-5 h-5" />;
      case "food":
        return <Utensils className="w-5 h-5" />;
      case "health":
        return <Heart className="w-5 h-5" />;
      case "transport":
        return <Car className="w-5 h-5" />;
      case "leisure":
        return <Music className="w-5 h-5" />;
      case "investment":
        return <TrendingUp className="w-5 h-5" />;
      case "pets":
        return <DogIcon className="w-5 h-5" />;
      default:
        return <Tag className="w-5 h-5" />;
    }
  };
  
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('pt-BR', { 
      day: '2-digit', 
      month: '2-digit' 
    }).format(date);
  };

  if (transacoesOrdenadas.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
        <h2 className="font-semibold mb-4 dark:text-gray-100">Transações recentes</h2>
        <div className="flex flex-col items-center justify-center py-8 gap-3">
          <div className="w-14 h-14 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
            <Receipt className="w-7 h-7 text-gray-400 dark:text-gray-500" />
          </div>
          <div className="text-center">
            <p className="font-medium text-gray-700 dark:text-gray-300">Nenhuma transação registrada</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Adicione sua primeira transação para visualizar o histórico
            </p>
          </div>
          {onViewAll && (
            <Button variant="outline" onClick={onViewAll} className="mt-1">
              Ver lançamentos
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
      <h2 className="font-semibold mb-4 dark:text-gray-100">Transações recentes</h2>
      <div className="space-y-4">
        {transacoesOrdenadas.map((transaction) => {
          const category = getCategoryById(transaction.categoryId);

          return (
            <div key={transaction.id} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{
                    backgroundColor: category ? `${category.color}20` : '#e2e8f0',
                    color: category ? category.color : '#94a3b8'
                  }}
                >
                  {transaction.isGrouped ? <CreditCard className="w-5 h-5" /> : getCategoryIcon(transaction.categoryId)}
                </div>
                <div>
                  <p className="font-medium dark:text-gray-100">{transaction.description}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(transaction.date)}</p>
                </div>
              </div>
              <div className={`font-medium ${transaction.type === 'income' ? 'text-green-500' : 'text-red-500'}`}>
                {transaction.type === 'income' ? '+' : '-'} {formatCurrency(transaction.amount)}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-4">
        <Button variant="outline" className="w-full" onClick={onViewAll}>Ver todas</Button>
      </div>
    </div>
  );
};
