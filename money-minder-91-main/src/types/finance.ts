
export interface Account {
  id: string;
  name: string;
  type: 'checking' | 'savings' | 'credit' | 'investment' | 'other';
  balance: number;
  color?: string;
}

export type CategoryType = 
  | 'education'
  | 'food'
  | 'health'
  | 'transport'
  | 'leisure'
  | 'investment'
  | 'pets'
  | 'other';

export interface Category {
  id: CategoryType;
  name: string;
  color: string;
  icon: string;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  date: string;
  categoryId: CategoryType;
  accountId: string;
  type: 'income' | 'expense';
  isRecurring?: boolean;
  installments?: {
    total: number;
    current: number;
    originalAmount: number;
    installmentId: string;
  };
}

export interface MonthlyIncome {
  id: string;
  amount: number;
  description: string;
}

export interface UserFinancialData {
  accounts: Account[];
  transactions: Transaction[];
  monthlyIncome: MonthlyIncome[];
  totalIncome: number;
}
