
export interface Conta {
  id: string;
  name: string;
  type: 'checking' | 'savings' | 'credit' | 'investment' | 'other';
  balance: number;
  color?: string;
}

export type TipoCategoria = 
  | 'education'
  | 'food'
  | 'health'
  | 'transport'
  | 'leisure'
  | 'investment'
  | 'pets'
  | 'other';

export interface Categoria {
  id: TipoCategoria;
  name: string;
  color: string;
  icon: string;
}

export interface Transacao {
  id: string;
  description: string;
  amount: number;
  date: string;
  categoryId: TipoCategoria;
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

export interface ReceitaMensal {
  id: string;
  amount: number;
  description: string;
}

export interface DadosFinanceirosUsuario {
  accounts: Conta[];
  transactions: Transacao[];
  monthlyIncome: ReceitaMensal[];
  totalIncome: number;
}

// Aliases temporários para migração gradual no restante do código.
export type Account = Conta;
export type CategoryType = TipoCategoria;
export type Category = Categoria;
export type Transaction = Transacao;
export type MonthlyIncome = ReceitaMensal;
export type UserFinancialData = DadosFinanceirosUsuario;
