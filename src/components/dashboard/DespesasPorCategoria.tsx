
<<<<<<< HEAD:src/components/dashboard/DespesasPorCategoria.tsx
import { useFinancas } from "@/contexts/FinancasContext";
=======
import { useFinancas } from "@/contexts/FinanceContext";
>>>>>>> main:src/components/dashboard/ExpensesByCategory.tsx
import { CategoryType } from "@/types/finance";
import { formatCurrency } from "@/utils/formatters";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

<<<<<<< HEAD:src/components/dashboard/DespesasPorCategoria.tsx
export const DespesasPorCategoria = () => {
  const { resumo } = useFinancas();
  
  // Filtra categorias com despesas acima de zero.
=======
export const ExpensesByCategory = () => {
  const { resumo } = useFinancas();
  
  // Filter out categorias with zero expenses
>>>>>>> main:src/components/dashboard/ExpensesByCategory.tsx
  const data = resumo.expensesByCategory.filter(cat => cat.amount > 0);
  
  // If no expenses, show a message
  if (data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-4 mb-4">
        <h2 className="font-semibold mb-4">Maiores gastos por categoria</h2>
        <div className="text-center text-gray-500 py-8">
          <p>Nenhum gasto registrado ainda</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-4 mb-4">
      <h2 className="font-semibold mb-4">Maiores gastos por categoria</h2>
      
      <div className="h-60">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={80}
              fill="#8884d8"
              dataKey="amount"
              nameKey="categoryName"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value: number) => formatCurrency(value)}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
      
      <div className="mt-4 space-y-2">
        {data.slice(0, 4).map((category, index) => (
          <div key={index} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: category.color }}
              />
              <span className="text-sm">{category.categoryName}</span>
            </div>
            <span className="text-sm font-medium">
              {formatCurrency(category.amount)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
