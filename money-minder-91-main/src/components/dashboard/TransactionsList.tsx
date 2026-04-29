
import { useFinance } from "@/contexts/FinanceContext";
import { Transaction } from "@/types/finance";
import { useState } from "react";
import { SwipeTransactionItem } from "./SwipeTransactionItem";

interface TransactionsListProps {
  searchTerm?: string;
  selectedAccount?: string;
  currentMonth?: string;
}

export const TransactionsList = ({ 
  searchTerm = "", 
  selectedAccount = "all", 
  currentMonth 
}: TransactionsListProps) => {
  const { transactions, accounts, deleteTransaction } = useFinance();
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  
  // Filter transactions
  let filteredTransactions = transactions;
  
  // Filter by month if specified
  if (currentMonth) {
    filteredTransactions = filteredTransactions.filter(t => 
      t.date.startsWith(currentMonth)
    );
  }
  
  // Filter by search term (description or account name)
  if (searchTerm) {
    filteredTransactions = filteredTransactions.filter(t => {
      const account = accounts.find(a => a.id === t.accountId);
      const accountName = account ? account.name.toLowerCase() : '';
      return t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
             accountName.includes(searchTerm.toLowerCase());
    });
  }
  
  // Filter by account
  if (selectedAccount !== "all") {
    filteredTransactions = filteredTransactions.filter(t => 
      t.accountId === selectedAccount
    );
  }
  
  // Sort by date (most recent first)
  const sortedTransactions = filteredTransactions.sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const getAccountName = (accountId: string) => {
    const account = accounts.find(a => a.id === accountId);
    return account ? account.name : 'Conta não encontrada';
  };

  if (sortedTransactions.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8 max-h-96 overflow-y-auto">
        <p>Nenhum lançamento encontrado</p>
      </div>
    );
  }

  return (
    <div className="space-y-2 max-h-96 overflow-y-auto -mx-4">
      {sortedTransactions.map((transaction) => {
        const accountName = getAccountName(transaction.accountId);
        
        return (
          <SwipeTransactionItem
            key={transaction.id}
            transaction={transaction}
            accountName={accountName}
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
