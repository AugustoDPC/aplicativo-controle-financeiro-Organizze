
import { useFinance } from "@/contexts/FinanceContext";
import { CategoryType } from "@/types/finance";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { defaultCategories } from "@/services/storageService";
import { format } from "date-fns";

interface AddTransactionFormProps {
  onClose: () => void;
}

const formSchema = z.object({
  description: z.string().min(1, { message: "Descrição é obrigatória" }),
  amount: z.coerce.number().min(0.01, { message: "Valor deve ser maior que zero" }),
  date: z.string().min(1, { message: "Data é obrigatória" }),
  categoryId: z.string().min(1, { message: "Categoria é obrigatória" }),
  accountId: z.string().min(1, { message: "Conta é obrigatória" }),
  type: z.enum(["income", "expense"]),
});

export const AddTransactionForm = ({ onClose }: AddTransactionFormProps) => {
  const { addTransaction, accounts, categories } = useFinance();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: "",
      amount: 0,
      date: format(new Date(), "yyyy-MM-dd"),
      categoryId: "other",
      accountId: accounts.length > 0 ? accounts[0].id : "",
      type: "expense",
    },
  });

  const transactionType = form.watch("type");

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    // Create a transaction object with all required fields explicitly
    const transactionData = {
      description: values.description,
      amount: values.amount,
      date: values.date,
      categoryId: values.categoryId as CategoryType,
      accountId: values.accountId,
      type: values.type,
    };
    
    addTransaction(transactionData);
    onClose();
  };

  if (accounts.length === 0) {
    return (
      <div className="text-center py-4">
        <p className="mb-4">
          Você precisa adicionar uma conta antes de registrar transações.
        </p>
        <Button onClick={onClose}>Fechar</Button>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Adicionar nova transação</h2>
      
      <Tabs defaultValue="expense" onValueChange={(value) => form.setValue("type", value as "income" | "expense")}>
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="expense">Despesa</TabsTrigger>
          <TabsTrigger value="income">Receita</TabsTrigger>
        </TabsList>
      </Tabs>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Descrição</FormLabel>
                <FormControl>
                  <Input placeholder="Ex: Supermercado" {...field} />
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
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a conta" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {accounts.map((account) => (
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

          {transactionType === "expense" && (
            <FormField
              control={form.control}
              name="categoryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Categoria</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a categoria" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {defaultCategories.map((category) => (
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
