# Controle Financeiro Pessoal

Aplicação web para organizar finanças pessoais, com foco em simplicidade no dia a dia: cadastro de contas, registro de receitas e despesas, acompanhamento de saldo e visualização de relatórios mensais.

## ✨ O que o projeto oferece

- Cadastro e gerenciamento de **contas** (ex.: carteira, conta corrente, poupança).
- Registro de **transações** (receitas e despesas).
- Suporte a **despesas parceladas**, com controle de parcelas.
- Visualização de **resumo financeiro** (entradas, saídas e saldo).
- **Filtros e listagens** para facilitar buscas por transações.
- Página de **relatórios** para análise mensal por categoria.
- Página de **perfil** com dados básicos do usuário salvos localmente.

## 🧱 Tecnologias principais

- **React + TypeScript**
- **Vite**
- **Tailwind CSS**
- **shadcn/ui + Radix UI**
- **React Router**
- **React Query**

## 📁 Estrutura resumida

- `src/pages`: páginas principais da aplicação (início, relatórios, perfil, etc.).
- `src/components/painel`: componentes visuais do painel financeiro.
- `src/components/formularios`: formulários de cadastro e edição.
- `src/components/transacoes`: componentes de apoio para filtros e resumo de transações.
- `src/contexts/FinancasContext.tsx`: estado global e ações financeiras.
- `src/services`: regras de persistência e serviços de domínio.

## ▶️ Como executar localmente

```bash
npm install
npm run dev
```

Para gerar build de produção:

```bash
npm run build
```

## 🎯 Objetivo do projeto

Servir como base de estudo e evolução para um sistema de finanças pessoais em português, com arquitetura simples, componentes reutilizáveis e espaço para expansão futura (ex.: autenticação e banco de dados).
