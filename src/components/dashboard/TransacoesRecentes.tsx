
<<<<<<< HEAD
import { useFinancas } from "@/contexts/FinancasContext";
=======
import { useFinancas } from "@/contexts/FinanceContext";
>>>>>>> main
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
  CreditCard
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface TransacoesRecentesProps {
  onViewAll?: () => void;
}

export const TransacoesRecentes = ({ onViewAll }: TransacoesRecentesProps) => {
  const { transacoes } = useFinancas();
  
<<<<<<< HEAD
  // Agrupa transações parceladas por installmentId.
  const transacoesAgrupadas = transacoes.reduce((acc, transaction) => {
=======
  // Group installment transacoes by installmentId
  const groupedTransactions = transacoes.reduce((acc, transaction) => {
>>>>>>> main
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
  
<<<<<<< HEAD
  // Ordena transações por data (mais recentes primeiro).
  const transacoesOrdenadas = Object.values(transacoesAgrupadas)
=======
  // Sort transacoes by date (most recent first)
  const sortedTransactions = Object.values(groupedTransactions)
>>>>>>> main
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
      <div className="bg-white rounded-lg shadow-md p-4">
        <h2 className="font-semibold mb-4">Transações recentes</h2>
        <div className="text-center text-gray-500 py-8">
          <p>Nenhuma transação registrada ainda</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <h2 className="font-semibold mb-4">Transações recentes</h2>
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
                  <p className="font-medium">{transaction.description}</p>
                  <p className="text-xs text-gray-500">{formatDate(transaction.date)}</p>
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
