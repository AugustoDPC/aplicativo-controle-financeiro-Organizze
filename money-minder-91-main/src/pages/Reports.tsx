
import { useState } from "react";
import { useFinance } from "@/contexts/FinanceContext";
import { formatCurrency } from "@/utils/formatters";
import { getCategoryById } from "@/services/storageService";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
  Tooltip
} from "recharts";

const Reports = () => {
  const { transactions, summary } = useFinance();
  const [currentDate, setCurrentDate] = useState(new Date());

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

  // Filter transactions by current month
  const monthlyTransactions = transactions.filter(t => 
    t.date.startsWith(currentMonth)
  );

  // Calculate expenses by category for the current month
  const expensesByCategory = monthlyTransactions
    .filter(t => t.type === 'expense')
    .reduce((acc, transaction) => {
      const existing = acc.find(item => item.categoryId === transaction.categoryId);
      if (existing) {
        existing.amount += transaction.amount;
      } else {
        const category = getCategoryById(transaction.categoryId);
        acc.push({
          categoryId: transaction.categoryId,
          categoryName: category ? category.name : 'Outros',
          color: category ? category.color : '#94a3b8',
          amount: transaction.amount
        });
      }
      return acc;
    }, [] as { categoryId: string; categoryName: string; color: string; amount: number }[])
    .sort((a, b) => b.amount - a.amount);

  // Calculate income by category for the current month
  const incomeByCategory = monthlyTransactions
    .filter(t => t.type === 'income')
    .reduce((acc, transaction) => {
      acc.push({
        categoryName: transaction.description,
        amount: transaction.amount,
        color: '#10b981'
      });
      return acc;
    }, [] as { categoryName: string; amount: number; color: string }[]);

  const totalExpenses = expensesByCategory.reduce((sum, cat) => sum + cat.amount, 0);
  const totalIncome = incomeByCategory.reduce((sum, cat) => sum + cat.amount, 0);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Relatórios</h1>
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expenses Section */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold mb-4 text-gray-700">Despesas</h2>
          
          <div className="space-y-3 mb-6">
            {expensesByCategory.map((category) => (
              <div key={category.categoryId} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  <span className="text-sm font-medium">{category.categoryName}</span>
                </div>
                <div className="text-right">
                  <div className="font-medium">{formatCurrency(category.amount)}</div>
                  <div className="text-xs text-gray-500">
                    {totalExpenses > 0 ? ((category.amount / totalExpenses) * 100).toFixed(1) : 0}%
                  </div>
                </div>
              </div>
            ))}
          </div>

          {expensesByCategory.length > 0 && (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expensesByCategory}
                    dataKey="amount"
                    nameKey="categoryName"
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                  >
                    {expensesByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="mt-4 pt-4 border-t">
            <div className="flex justify-between items-center font-semibold">
              <span>Total</span>
              <span>R$ {formatCurrency(totalExpenses)}</span>
            </div>
          </div>
        </div>

        {/* Income Section */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold mb-4 text-gray-700">Receitas</h2>
          
          <div className="space-y-3 mb-6">
            {incomeByCategory.map((income, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: income.color }}
                  />
                  <span className="text-sm font-medium">{income.categoryName}</span>
                </div>
                <div className="text-right">
                  <div className="font-medium">{formatCurrency(income.amount)}</div>
                  <div className="text-xs text-gray-500">
                    {totalIncome > 0 ? ((income.amount / totalIncome) * 100).toFixed(1) : 0}%
                  </div>
                </div>
              </div>
            ))}
          </div>

          {incomeByCategory.length > 0 && (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={incomeByCategory}
                    dataKey="amount"
                    nameKey="categoryName"
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                  >
                    {incomeByCategory.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="mt-4 pt-4 border-t">
            <div className="flex justify-between items-center font-semibold">
              <span>Total</span>
              <span>R$ {formatCurrency(totalIncome)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
