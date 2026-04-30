
import { useFinancas } from "@/contexts/FinanceContext";
import { formatCurrency } from "@/utils/formatters";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { FormularioAdicionarReceita } from "../forms/FormularioAdicionarReceita";

<<<<<<< HEAD:src/components/dashboard/CartaoReceitaMensal.tsx
export const CartaoReceitaMensal = () => {
=======
export const MonthlyIncomeCard = () => {
>>>>>>> main:src/components/dashboard/MonthlyIncomeCard.tsx
  const { receitasMensais, totalReceitaMensal } = useFinancas();
  const [isAddIncomeOpen, setIsAddIncomeOpen] = useState(false);

  return (
    <div className="bg-white rounded-lg shadow-md p-4 mb-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold">Receita mensal</h2>
        <Dialog open={isAddIncomeOpen} onOpenChange={setIsAddIncomeOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7">
              <Plus className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <FormularioAdicionarReceita onClose={() => setIsAddIncomeOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="text-2xl font-bold text-green-500 mb-4">
        {formatCurrency(totalReceitaMensal)}
      </div>

      <div className="space-y-3">
        {receitasMensais.length === 0 ? (
          <div className="text-center text-gray-500 py-4">
            <p>Nenhuma receita cadastrada</p>
          </div>
        ) : (
          receitasMensais.map((income) => (
            <div
              key={income.id}
              className="flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <Plus className="w-4 h-4 text-green-500" />
                </div>
                <div>
                  <p className="font-medium">{income.description}</p>
                </div>
              </div>
              <div className="font-medium text-green-500">
                {formatCurrency(income.amount)}
              </div>
            </div>
          ))
        )}

        {receitasMensais.length === 0 && (
          <Button 
            onClick={() => setIsAddIncomeOpen(true)}
            className="w-full"
          >
            Adicionar receita
          </Button>
        )}
      </div>
    </div>
  );
};
