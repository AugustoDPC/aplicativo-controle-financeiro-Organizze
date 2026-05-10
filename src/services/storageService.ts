import { UserFinancialData, Account, Transaction, MonthlyIncome, Category, CategoryType } from "../types/finance";
import { addMonths, format } from "date-fns";
import { dataEhPassadaOuAtual, dataParaIsoDia, obterMesAno } from "@/utils/datas";

// Default categories
export const defaultCategories: Category[] = [
  { id: 'education', name: 'Educação', color: '#5C6BC0', icon: 'GraduationCap' },
  { id: 'food', name: 'Alimentação', color: '#EF5350', icon: 'Utensils' },
  { id: 'health', name: 'Saúde', color: '#42A5F5', icon: 'Heart' },
  { id: 'transport', name: 'Transporte', color: '#7E57C2', icon: 'Car' },
  { id: 'leisure', name: 'Lazer', color: '#FF7043', icon: 'Music' },
  { id: 'investment', name: 'Investimentos', color: '#66BB6A', icon: 'TrendingUp' },
  { id: 'pets', name: 'Pets', color: '#FFA726', icon: 'DogIcon' },
  { id: 'other', name: 'Outros', color: '#78909C', icon: 'Tag' },
];

// Default data structure
const defaultData: UserFinancialData = {
  accounts: [],
  transactions: [],
  monthlyIncome: [],
  totalIncome: 0
};

// Get user-specific storage key
const getUserStorageKey = (userId: string) => `finance_app_data_${userId}`;

// Get data from localStorage
export const getFinancialData = (userId?: string): UserFinancialData => {
  if (!userId) {
    console.warn('No userId provided to getFinancialData');
    return defaultData;
  }
  
  const data = localStorage.getItem(getUserStorageKey(userId));
  return data ? JSON.parse(data) : defaultData;
};

// Save data to localStorage
export const saveFinancialData = (data: UserFinancialData, userId?: string): void => {
  if (!userId) {
    console.warn('No userId provided to saveFinancialData');
    return;
  }
  localStorage.setItem(getUserStorageKey(userId), JSON.stringify(data));
};

// Get all accounts
export const getAccounts = (userId?: string): Account[] => {
  return getFinancialData(userId).accounts;
};

// Add a new account
export const addAccount = (account: Omit<Account, 'id'>, userId?: string): Account => {
  if (!userId) return null;
  
  const data = getFinancialData(userId);
  const newAccount = {
    ...account,
    id: crypto.randomUUID()
  };
  
  data.accounts.push(newAccount);
  saveFinancialData(data, userId);
  
  return newAccount;
};

// Update an account
export const updateAccount = (account: Account, userId?: string): void => {
  if (!userId) return;
  
  const data = getFinancialData(userId);
  const index = data.accounts.findIndex(a => a.id === account.id);
  
  if (index !== -1) {
    data.accounts[index] = account;
    saveFinancialData(data, userId);
  }
};

// Delete an account
export const deleteAccount = (accountId: string, userId?: string): void => {
  if (!userId) return;
  
  const data = getFinancialData(userId);
  data.accounts = data.accounts.filter(a => a.id !== accountId);
  data.transactions = data.transactions.filter(t => t.accountId !== accountId);
  
  saveFinancialData(data, userId);
};

// Get all transactions
export const getTransactions = (userId?: string): Transaction[] => {
  return getFinancialData(userId).transactions;
};

// Add a new transaction
export const addTransaction = (transaction: Omit<Transaction, 'id'>, userId?: string): Transaction => {
  if (!userId) return null;
  
  const data = getFinancialData(userId);
  const newTransaction = {
    ...transaction,
    id: crypto.randomUUID()
  };
  
  data.transactions.push(newTransaction);
  
  const accountIndex = data.accounts.findIndex(a => a.id === transaction.accountId);
  if (accountIndex !== -1) {
    if (transaction.type === 'income') {
      data.accounts[accountIndex].balance += transaction.amount;
    } else {
      data.accounts[accountIndex].balance -= transaction.amount;
    }
  }
  
  saveFinancialData(data, userId);
  
  return newTransaction;
};

// Add installment transactions
export const addInstallmentTransaction = (data: {
  description: string;
  totalAmount: number;
  installments: number;
  startDate: string;
  categoryId: CategoryType;
  accountId: string;
}, userId?: string): Transaction[] => {
  if (!userId) return [];
  
  const financialData = getFinancialData(userId);
  const installmentAmount = Number((data.totalAmount / data.installments).toFixed(2));
  const installmentId = crypto.randomUUID();
  const createdTransactions: Transaction[] = [];

  for (let i = 0; i < data.installments; i++) {
    const installmentDate = addMonths(new Date(data.startDate), i);
    const formattedDate = format(installmentDate, 'yyyy-MM-dd');
    
    const transaction: Transaction = {
      id: crypto.randomUUID(),
      description: `${data.description}`,
      amount: installmentAmount,
      date: formattedDate,
      categoryId: data.categoryId,
      accountId: data.accountId,
      type: 'expense',
      installments: {
        total: data.installments,
        current: i + 1,
        originalAmount: data.totalAmount,
        installmentId: installmentId
      }
    };

    financialData.transactions.push(transaction);
    createdTransactions.push(transaction);

    const currentDate = new Date();
    const installmentDateObj = new Date(formattedDate);
    
    if (installmentDateObj <= currentDate) {
      const accountIndex = financialData.accounts.findIndex(a => a.id === data.accountId);
      if (accountIndex !== -1) {
        financialData.accounts[accountIndex].balance -= installmentAmount;
      }
    }
  }

  saveFinancialData(financialData, userId);
  return createdTransactions;
};

// Update a transaction
export const updateTransaction = (transaction: Transaction, userId?: string): void => {
  if (!userId) return;
  
  const data = getFinancialData(userId);
  const oldTransaction = data.transactions.find(t => t.id === transaction.id);
  
  if (!oldTransaction) return;

  // If this is an installment transaction, update all related installments
  if (oldTransaction.installments?.installmentId) {
    const installmentId = oldTransaction.installments.installmentId;
    const relatedTransactions = data.transactions.filter(t => 
      t.installments?.installmentId === installmentId
    );

    // Calculate the base date for the first installment based on the edited transaction
    const editedInstallmentNumber = oldTransaction.installments.current;
    const editedDate = new Date(transaction.date);
    const baseDate = new Date(editedDate);
    baseDate.setMonth(baseDate.getMonth() - (editedInstallmentNumber - 1));
    
    relatedTransactions.forEach(relatedTransaction => {
      const index = data.transactions.findIndex(t => t.id === relatedTransaction.id);
      if (index !== -1) {
        const oldTx = data.transactions[index];
        
        // Revert old balance impact if transaction was already applied
        const oldDate = new Date(oldTx.date);
        const currentDate = new Date();
        
        if (oldDate <= currentDate) {
          const oldAccountIndex = data.accounts.findIndex(a => a.id === oldTx.accountId);
          if (oldAccountIndex !== -1) {
            if (oldTx.type === 'income') {
              data.accounts[oldAccountIndex].balance -= oldTx.amount;
            } else {
              data.accounts[oldAccountIndex].balance += oldTx.amount;
            }
          }
        }

        // Calculate the correct date for this installment
        const installmentDate = new Date(baseDate);
        installmentDate.setMonth(installmentDate.getMonth() + (relatedTransaction.installments!.current - 1));
        const formattedDate = dataParaIsoDia(installmentDate);

        // Update transaction details with new information
        data.transactions[index] = {
          ...oldTx,
          description: transaction.description,
          amount: transaction.amount,
          categoryId: transaction.categoryId,
          accountId: transaction.accountId,
          date: formattedDate,
          installments: {
            ...oldTx.installments!,
            originalAmount: transaction.amount * oldTx.installments!.total
          }
        };

        // Apply new balance impact if transaction should be applied
        const newDate = new Date(formattedDate);
        if (dataEhPassadaOuAtual(formattedDate, currentDate)) {
          const newAccountIndex = data.accounts.findIndex(a => a.id === transaction.accountId);
          if (newAccountIndex !== -1) {
            if (transaction.type === 'income') {
              data.accounts[newAccountIndex].balance += transaction.amount;
            } else {
              data.accounts[newAccountIndex].balance -= transaction.amount;
            }
          }
        }
      }
    });
  } else {
    // Regular transaction update
    const index = data.transactions.findIndex(t => t.id === transaction.id);
    
    if (index !== -1) {
      // Only update account balances if the transaction date is in the past or present
      const transactionDate = new Date(transaction.date);
      const currentDate = new Date();
      const oldTransactionDate = new Date(oldTransaction.date);
      
      // Revert old transaction balance impact if it was already applied
      if (dataEhPassadaOuAtual(oldTransaction.date, currentDate)) {
        const oldAccountIndex = data.accounts.findIndex(a => a.id === oldTransaction.accountId);
        if (oldAccountIndex !== -1) {
          if (oldTransaction.type === 'income') {
            data.accounts[oldAccountIndex].balance -= oldTransaction.amount;
          } else {
            data.accounts[oldAccountIndex].balance += oldTransaction.amount;
          }
        }
      }
      
      // Apply new transaction balance impact if it should be applied
      if (dataEhPassadaOuAtual(transaction.date, currentDate)) {
        const newAccountIndex = data.accounts.findIndex(a => a.id === transaction.accountId);
        if (newAccountIndex !== -1) {
          if (transaction.type === 'income') {
            data.accounts[newAccountIndex].balance += transaction.amount;
          } else {
            data.accounts[newAccountIndex].balance -= transaction.amount;
          }
        }
      }
      
      data.transactions[index] = transaction;
    }
  }
  
  saveFinancialData(data, userId);
};

// Delete a transaction
export const deleteTransaction = (transactionId: string, userId?: string): void => {
  if (!userId) return;
  
  const data = getFinancialData(userId);
  const transaction = data.transactions.find(t => t.id === transactionId);
  
  if (!transaction) return;

  // If this is an installment transaction, delete all related installments
  if (transaction.installments?.installmentId) {
    const installmentId = transaction.installments.installmentId;
    const relatedTransactions = data.transactions.filter(t => 
      t.installments?.installmentId === installmentId
    );

    // Delete all related transactions and update account balances
    relatedTransactions.forEach(relatedTransaction => {
      const transactionDate = new Date(relatedTransaction.date);
      const currentDate = new Date();
      
      // Only update account balance if the transaction date is in the past or present
      if (dataEhPassadaOuAtual(relatedTransaction.date, currentDate)) {
        const accountIndex = data.accounts.findIndex(a => a.id === relatedTransaction.accountId);
        if (accountIndex !== -1) {
          if (relatedTransaction.type === 'income') {
            data.accounts[accountIndex].balance -= relatedTransaction.amount;
          } else {
            data.accounts[accountIndex].balance += relatedTransaction.amount;
          }
        }
      }
    });

    // Remove all related transactions
    data.transactions = data.transactions.filter(t => 
      t.installments?.installmentId !== installmentId
    );
  } else {
    // Regular transaction deletion
    const transactionDate = new Date(transaction.date);
    const currentDate = new Date();
    
    if (dataEhPassadaOuAtual(transaction.date, currentDate)) {
      const accountIndex = data.accounts.findIndex(a => a.id === transaction.accountId);
      if (accountIndex !== -1) {
        if (transaction.type === 'income') {
          data.accounts[accountIndex].balance -= transaction.amount;
        } else {
          data.accounts[accountIndex].balance += transaction.amount;
        }
      }
    }
    
    data.transactions = data.transactions.filter(t => t.id !== transactionId);
  }
  
  saveFinancialData(data, userId);
};

// Get monthly income
export const getMonthlyIncome = (userId?: string): MonthlyIncome[] => {
  return getFinancialData(userId).monthlyIncome;
};

// Get total monthly income
export const getTotalMonthlyIncome = (userId?: string): number => {
  const monthlyIncome = getMonthlyIncome(userId);
  return monthlyIncome.reduce((sum, income) => sum + income.amount, 0);
};

// Add monthly income
export const addMonthlyIncome = (income: Omit<MonthlyIncome, 'id'>, userId?: string): MonthlyIncome => {
  if (!userId) return null;
  
  const data = getFinancialData(userId);
  const newIncome = {
    ...income,
    id: crypto.randomUUID()
  };
  
  data.monthlyIncome.push(newIncome);
  data.totalIncome = data.monthlyIncome.reduce((sum, income) => sum + income.amount, 0);
  
  saveFinancialData(data, userId);
  
  return newIncome;
};

// Update monthly income
export const updateMonthlyIncome = (income: MonthlyIncome, userId?: string): void => {
  if (!userId) return;
  
  const data = getFinancialData(userId);
  const index = data.monthlyIncome.findIndex(i => i.id === income.id);
  
  if (index !== -1) {
    data.monthlyIncome[index] = income;
    data.totalIncome = data.monthlyIncome.reduce((sum, income) => sum + income.amount, 0);
    
    saveFinancialData(data, userId);
  }
};

// Delete monthly income
export const deleteMonthlyIncome = (incomeId: string, userId?: string): void => {
  if (!userId) return;
  
  const data = getFinancialData(userId);
  data.monthlyIncome = data.monthlyIncome.filter(i => i.id !== incomeId);
  data.totalIncome = data.monthlyIncome.reduce((sum, income) => sum + income.amount, 0);
  
  saveFinancialData(data, userId);
};

// Get financial summary
export const getFinancialSummary = (userId?: string) => {
  if (!userId) return {
    totalIncome: 0,
    totalExpenses: 0,
    availableBalance: 0,
    expensesByCategory: []
  };
  
  const data = getFinancialData(userId);
  
  // Get total monthly income from monthly income records
  const totalMonthlyIncome = getTotalMonthlyIncome(userId);
  
  const thisMonth = obterMesAno(); // YYYY-MM
  
  const monthlyTransactions = data.transactions.filter(t => 
    t.date.startsWith(thisMonth)
  );
  
  // Calculate monthly expenses from transactions
  const monthlyExpenses = monthlyTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  
  // Calculate monthly income from transactions (additional income beyond monthly income)
  const monthlyTransactionIncome = monthlyTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  
  // Total income = monthly income + transaction income
  const totalIncome = totalMonthlyIncome + monthlyTransactionIncome;
  
  // Available balance = sum of all account balances
  const availableBalance = data.accounts.reduce((sum, account) => sum + account.balance, 0);
  
  const expensesByCategory = defaultCategories.map(category => {
    const amount = monthlyTransactions
      .filter(t => t.type === 'expense' && t.categoryId === category.id)
      .reduce((sum, t) => sum + t.amount, 0);
    
    return {
      categoryId: category.id,
      categoryName: category.name,
      color: category.color,
      amount
    };
  }).filter(c => c.amount > 0)
    .sort((a, b) => b.amount - a.amount);
  
  return {
    totalIncome,
    totalExpenses: monthlyExpenses,
    availableBalance,
    expensesByCategory
  };
};

// Find a category by ID
export const getCategoryById = (categoryId: CategoryType): Category | undefined => {
  return defaultCategories.find(c => c.id === categoryId);
};
