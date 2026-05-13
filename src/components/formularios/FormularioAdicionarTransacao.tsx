
import { useFinancas } from "@/contexts/FinancasContext";
import { CategoryType } from "@/types/finance";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from "date-fns";
import { RefreshCw } from "lucide-react";

interface FormularioAdicionarTransacaoProps {
  onClose: () => void;
}

const formSchema = z.object({
  description: z.string().min(1, { message: "Descrição é obrigatória" }),
  amount: z.coerce.number().min(0.01, { message: "Valor deve ser maior que zero" }),
  date: z.string().min(1, { message: "Data é obrigatória" }),
  categoryId: z.string().min(1, { message: "Categoria é obrigatória" }),
  accountId: z.string().min(1, { message: "Conta é obrigatória" }),
  type: z.enum(["income", "expense"]),
  isRecurring: z.boolean().default(false),
});

export const FormularioAdicionarTransacao = ({ onClose }: FormularioAdicionarTransacaoProps) => {
  const { addTransaction, contas, categorias } = useFinancas();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: "",
      amount: 0,
      date: format(new Date(), "yyyy-MM-dd"),
      categoryId: "other",
      accountId: contas.length > 0 ? contas[0].id : "",
      type: "expense",
      isRecurring: false,
    },
  });

  const transactionType = form.watch("type");

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    addTransaction({
      description: values.description,
      amount: values.amount,
      date: values.date,
      categoryId: values.categoryId as CategoryType,
      accountId: values.accountId,
      type: values.type,
      isRecurring: values.isRecurring,
    });
    onClose();
  };

  if (contas.length === 0) {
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

          <div className="flex justify-end gap-2 pt-2">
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
