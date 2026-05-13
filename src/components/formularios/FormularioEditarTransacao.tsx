import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useFinancas } from "@/contexts/FinancasContext";
import { Transaction, CategoryType } from "@/types/finance";
import { useToast } from "@/hooks/use-toast";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { RefreshCw } from "lucide-react";
import { mesAnterior } from "@/utils/recorrentes";

interface FormularioEditarTransacaoProps {
  transaction: Transaction;
  onClose: () => void;
}

const formSchema = z.object({
  description: z.string().min(1, "Descrição é obrigatória"),
  amount: z.number().positive("Valor deve ser positivo"),
  date: z.string(),
  categoryId: z.string(),
  accountId: z.string(),
  isRecurring: z.boolean().default(false),
  installments: z.object({
    total: z.union([z.number().min(1, "Total de parcelas deve ser pelo menos 1"), z.string()]).optional(),
    current: z.union([z.number().min(1, "Parcela atual deve ser pelo menos 1"), z.string()]).optional(),
    originalAmount: z.number().optional(),
    installmentId: z.string().optional(),
  }).optional(),
});

export const FormularioEditarTransacao = ({ transaction, onClose }: FormularioEditarTransacaoProps) => {
  const { contas, updateTransaction, categorias, transacoes } = useFinancas();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: transaction.description,
      amount: transaction.amount,
      // Para recorrentes, mostra a data original (não a projetada para o mês visualizado).
      date: transaction.originalDate ?? transaction.date,
      categoryId: transaction.categoryId,
      accountId: transaction.accountId,
      isRecurring: transaction.isRecurring ?? false,
      installments: transaction.installments,
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    try {
      const wasRecurring = transaction.isRecurring === true;
      const willBeRecurring = values.isRecurring;

      // Data real no banco (não a data projetada para o mês visualizado).
      const dateParaSalvar = transaction.originalDate ?? transaction.date;

      let isRecurringFinal = willBeRecurring;
      let recurringEndDate: string | undefined = transaction.recurringEndDate;

      if (wasRecurring && !willBeRecurring) {
        // Usuário desmarcou "recorrente" → parar a recorrência.
        // O mês visualizado é derivado da data projetada (transaction.date).
        const mesVisualizado = transaction.date.substring(0, 7);
        const mesOriginal = dateParaSalvar.substring(0, 7);

        if (mesVisualizado === mesOriginal) {
          // Parando no próprio mês de criação = transformar em transação normal.
          isRecurringFinal = false;
          recurringEndDate = undefined;
        } else {
          // Parando em mês futuro = manter recorrente até o mês anterior.
          isRecurringFinal = true; // continua "recurring=true" no banco
          recurringEndDate = mesAnterior(mesVisualizado);
        }
      } else if (wasRecurring && willBeRecurring) {
        // Continua recorrente (possivelmente reativando após ter sido parada).
        isRecurringFinal = true;
        recurringEndDate = undefined; // limpa qualquer data de fim → recorrente para sempre
      } else {
        // Não era e não será recorrente.
        isRecurringFinal = false;
        recurringEndDate = undefined;
      }

      const updatedTransaction: Transaction = {
        ...transaction,
        description: values.description,
        amount: values.amount,
        date: dateParaSalvar,
        categoryId: values.categoryId as CategoryType,
        accountId: values.accountId,
        isRecurring: isRecurringFinal,
        recurringEndDate,
        installments: transaction.installments,
        // Limpa campo virtual antes de persistir.
        originalDate: undefined,
      };

      updateTransaction(updatedTransaction);

      toast({
        title: "Sucesso",
        description: "Transação atualizada com sucesso!",
      });
      
      onClose();
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao atualizar transação",
        variant: "destructive",
      });
    }
  };


  if (contas.length === 0) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500 mb-4">Você precisa criar uma conta primeiro.</p>
        <Button onClick={onClose}>Fechar</Button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-lg font-semibold mb-4">Editar Transação</h2>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Descrição</FormLabel>
                <FormControl>
                  <Input placeholder="Digite a descrição" {...field} />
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
                    placeholder="0.00"
                    {...field}
                    onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Data</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="accountId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Conta</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione uma conta" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {contas.map((account) => (
                      <SelectItem key={account.id} value={account.id}>
                        {account.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {transaction.type === 'expense' && (
            <FormField
              control={form.control}
              name="categoryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Categoria</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione uma categoria" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categorias.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {transaction.installments && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Parcela:</strong> {transaction.installments.current}/{transaction.installments.total}
              </p>
              <p className="text-xs text-blue-600 mt-1">
                Ao editar esta parcela, todas as parcelas relacionadas serão atualizadas automaticamente.
              </p>
            </div>
          )}

          {/* Checkbox — transação fixa */}
          <FormField
            control={form.control}
            name="isRecurring"
            render={({ field }) => (
              <FormItem className="flex items-center gap-3 rounded-lg border p-3 bg-muted/40">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="flex items-center gap-2 leading-none">
                  <RefreshCw className="w-4 h-4 text-muted-foreground" />
                  <FormLabel className="cursor-pointer font-medium m-0">
                    Conta fixa (recorrente todo mês)
                  </FormLabel>
                </div>
              </FormItem>
            )}
          />

          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancelar
            </Button>
            <Button type="submit" className="flex-1">
              Salvar Alterações
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};