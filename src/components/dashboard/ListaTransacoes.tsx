
<<<<<<< HEAD
import { useFinancas } from "@/contexts/FinancasContext";
=======
import { useFinancas } from "@/contexts/FinanceContext";
>>>>>>> main
import { Transaction } from "@/types/finance";
import { useState } from "react";
import { ItemTransacaoDeslizavel } from "./ItemTransacaoDeslizavel";

interface ListaTransacoesProps {
  searchTerm?: string;
  selectedAccount?: string;
  currentMonth?: string;
}

export const ListaTransacoes = ({ 
  searchTerm = "", 
  selectedAccount = "all", 
  currentMonth 
}: ListaTransacoesProps) => {
  const { transacoes, contas, deleteTransaction } = useFinancas();
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  
<<<<<<< HEAD
  // Filtra transações.
  let transacoesFiltradas = transacoes;
=======
  // Filter transacoes
  let filteredTransactions = transacoes;
>>>>>>> main
  
  // Filtra por mês quando informado.
  if (currentMonth) {
    transacoesFiltradas = transacoesFiltradas.filter(t => 
      t.date.startsWith(currentMonth)
    );
  }
  
  // Filtra por busca (descrição ou nome da conta).
  if (searchTerm) {
<<<<<<< HEAD
    transacoesFiltradas = transacoesFiltradas.filter(t => {
      const account = contas.find(a => a.id === t.accountId);
      const nomeConta = account ? account.name.toLowerCase() : '';
=======
    filteredTransactions = filteredTransactions.filter(t => {
      const account = contas.find(a => a.id === t.accountId);
      const accountName = account ? account.name.toLowerCase() : '';
>>>>>>> main
      return t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
             nomeConta.includes(searchTerm.toLowerCase());
    });
  }
  
  // Filtra por conta.
  if (selectedAccount !== "all") {
    transacoesFiltradas = transacoesFiltradas.filter(t => 
      t.accountId === selectedAccount
    );
  }
  
  // Ordena por data (mais recentes primeiro).
  const transacoesOrdenadas = transacoesFiltradas.sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

<<<<<<< HEAD
  const obterNomeConta = (accountId: string) => {
=======
  const getAccountName = (accountId: string) => {
>>>>>>> main
    const account = contas.find(a => a.id === accountId);
    return account ? account.name : 'Conta não encontrada';
  };

  if (transacoesOrdenadas.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8 max-h-96 overflow-y-auto">
        <p>Nenhum lançamento encontrado</p>
      </div>
    );
  }

  return (
    <div className="space-y-2 max-h-96 overflow-y-auto -mx-4">
      {transacoesOrdenadas.map((transaction) => {
        const nomeConta = obterNomeConta(transaction.accountId);
        
        return (
          <ItemTransacaoDeslizavel
            key={transaction.id}
            transaction={transaction}
            nomeConta={nomeConta}
            onEdit={setEditingTransaction}
            onDelete={deleteTransaction}
            editingTransaction={editingTransaction}
            setEditingTransaction={setEditingTransaction}
          />
        );
      })}
    </div>
  );
};
