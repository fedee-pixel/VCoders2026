export type Currency = "ARS" | "USD";

export type TxType = "income" | "expense";

export type PaymentMethod =
  | "Efectivo"
  | "Billetera Virtual"
  | "Tarjeta de Débito"
  | "Tarjeta de Crédito"
  | "Transferencia Bancaria";

export type Tx = {
  id: number;
  title: string;
  category: string;
  amount: number;
  type: TxType;
  date: string;
  paymentMethod?: PaymentMethod;
  recurring?: boolean;
};

export type Goal = {
  id: number;
  name: string;
  target: number;
  saved: number;
  currency?: Currency;
};

export type InstallmentPlan = {
  id: number;
  title: string;
  category: string;
  totalAmount: number;
  installments: number;
  paidInstallments: number;
  startMonth: string;
};

export type WorkProfile = {
  monthlyIncomeArs: number;
  weeklyHours: number;
};

export type Group = {
  name: string;
  value: number;
};

export type BudgetMap = Record<string, number>;

export type ToolTab = "simulador" | "prestamos" | "tarjeta" | "radar" | "cash" | "hours" | "vaquita";

export type PageId =
  | "Inicio"
  | "Movimientos"
  | "Presupuestos"
  | "Ahorros"
  | "Herramientas"
  | "Aprender";

export type InsightItem = {
  badge: string;
  title: string;
  text: string;
  actionLabel: string;
  targetPage: PageId;
  targetTab?: ToolTab;
  tone?: "default" | "warning" | "positive";
};
