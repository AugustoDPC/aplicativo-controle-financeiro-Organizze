
import { useFinancas } from "@/contexts/FinanceContext";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

interface FormularioAdicionarReceitaProps {
  onClose: () => void;
}

const formSchema = z.object({
  description: z.string().min(1, { message: "Descrição é obrigatória" }),
  amount: z.coerce.number().min(0.01, { message: "Valor deve ser maior que zero" }),
});

<<<<<<< HEAD:src/components/forms/FormularioAdicionarReceita.tsx
export const FormularioAdicionarReceita = ({ onClose }: FormularioAdicionarReceitaProps) => {
=======
export const AddIncomeForm = ({ onClose }: AddIncomeFormProps) => {
>>>>>>> main:src/components/forms/AddIncomeForm.tsx
  const { addMonthlyIncome } = useFinancas();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: "",
      amount: 0,
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    // Explicitly create an object with the required properties
    const incomeData = {
      description: values.description,
      amount: values.amount,
    };
    
    addMonthlyIncome(incomeData);
    onClose();
  };

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Adicionar nova receita</h2>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Descrição</FormLabel>
                <FormControl>
                  <Input placeholder="Ex: Salário" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Valor</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0,00"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" type="button" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">Adicionar</Button>
          </div>
        </form>
      </Form>
    </div>
  );
};
