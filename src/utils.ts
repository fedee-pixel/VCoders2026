import type { BudgetMap, Currency, Goal, InstallmentPlan, PaymentMethod, Tx, WorkProfile } from "./types";

export const FIXED_USD_RATE = 1600;
export const FIXED_ANNUAL_INFLATION = 33.1;
export const DEFAULT_USD_RATE = FIXED_USD_RATE;

export const PAYMENT_METHODS: readonly PaymentMethod[] = [
  "Efectivo",
  "Billetera Virtual",
  "Tarjeta de Débito",
  "Tarjeta de Crédito",
  "Transferencia Bancaria",
] as const;

export const INCOME_CATEGORIES = ["Trabajo", "Extra", "Inversiones", "Otros"] as const;
export const EXPENSE_CATEGORIES = [
  "Alimentación",
  "Transporte",
  "Vivienda",
  "Servicios",
  "Salud",
  "Educación",
  "Entretenimiento",
  "Compras",
  "Ahorro",
  "Otros",
] as const;

export const NEEDS_CATEGORIES = new Set<string>([
  "Alimentación",
  "Transporte",
  "Vivienda",
  "Servicios",
  "Salud",
  "Educación",
]);

export const WANTS_CATEGORIES = new Set<string>([
  "Entretenimiento",
  "Compras",
  "Otros",
]);

export const ANT_EXPENSE_THRESHOLD = 15000;

export const PALETTE = ["#8B5CF6", "#39D98A", "#F5B85C", "#5DA8F5", "#E879A9", "#9CA3AF"];

export const SEED_TRANSACTIONS: Tx[] = [
  // Diciembre 2026 — Mes ordenado (Semáforo Verde)
  { id: 301, title: "Sueldo diciembre", category: "Trabajo", amount: 850000, type: "income", date: "2026-12-01", paymentMethod: "Transferencia Bancaria", recurring: true },
  { id: 302, title: "Alquiler departamento", category: "Vivienda", amount: 260000, type: "expense", date: "2026-12-02", paymentMethod: "Transferencia Bancaria", recurring: true },
  { id: 303, title: "Internet fibra y celular", category: "Servicios", amount: 29500, type: "expense", date: "2026-12-03", paymentMethod: "Transferencia Bancaria", recurring: true },
  { id: 304, title: "Compra semanal supermercado", category: "Alimentación", amount: 64000, type: "expense", date: "2026-12-04", paymentMethod: "Tarjeta de Débito" },
  { id: 305, title: "Recarga SUBE y transporte", category: "Transporte", amount: 24000, type: "expense", date: "2026-12-05", paymentMethod: "Billetera Virtual", recurring: true },
  { id: 306, title: "Proyecto diseño freelance", category: "Extra", amount: 135000, type: "income", date: "2026-12-07", paymentMethod: "Billetera Virtual" },
  { id: 307, title: "Luz y gas", category: "Servicios", amount: 18500, type: "expense", date: "2026-12-08", paymentMethod: "Billetera Virtual", recurring: true },
  { id: 308, title: "Gimnasio mensual", category: "Salud", amount: 28000, type: "expense", date: "2026-12-09", paymentMethod: "Tarjeta de Débito", recurring: true },
  { id: 309, title: "Café con amigos", category: "Alimentación", amount: 8500, type: "expense", date: "2026-12-10", paymentMethod: "Efectivo" },
  { id: 310, title: "Streaming música y series", category: "Entretenimiento", amount: 13900, type: "expense", date: "2026-12-11", paymentMethod: "Tarjeta de Crédito", recurring: true },
  { id: 311, title: "Rendimiento cuenta remunerada", category: "Inversiones", amount: 32000, type: "income", date: "2026-12-12", paymentMethod: "Billetera Virtual" },
  { id: 312, title: "Supermercado y verdulería", category: "Alimentación", amount: 49500, type: "expense", date: "2026-12-14", paymentMethod: "Tarjeta de Débito" },
  { id: 313, title: "Cena con amigos", category: "Entretenimiento", amount: 34000, type: "expense", date: "2026-12-15", paymentMethod: "Tarjeta de Crédito" },
  { id: 314, title: "Medio aguinaldo", category: "Trabajo", amount: 425000, type: "income", date: "2026-12-18", paymentMethod: "Transferencia Bancaria" },
  { id: 315, title: "Aporte: Fondo de emergencia", category: "Ahorro", amount: 150000, type: "expense", date: "2026-12-19", paymentMethod: "Transferencia Bancaria" },
  { id: 316, title: "Regalos de fin de año", category: "Compras", amount: 58000, type: "expense", date: "2026-12-21", paymentMethod: "Tarjeta de Crédito" },
  { id: 317, title: "Taller online finanzas", category: "Educación", amount: 26000, type: "expense", date: "2026-12-23", paymentMethod: "Billetera Virtual" },
  { id: 318, title: "Helado y snacks", category: "Alimentación", amount: 7200, type: "expense", date: "2026-12-26", paymentMethod: "Efectivo" },
  { id: 319, title: "Uber vuelta a casa", category: "Transporte", amount: 11500, type: "expense", date: "2026-12-28", paymentMethod: "Billetera Virtual" },
  // Noviembre 2026 — En proceso de ordenarse (Semáforo Amarillo)
  { id: 201, title: "Sueldo noviembre", category: "Trabajo", amount: 820000, type: "income", date: "2026-11-02", paymentMethod: "Transferencia Bancaria", recurring: true },
  { id: 202, title: "Alquiler noviembre", category: "Vivienda", amount: 255000, type: "expense", date: "2026-11-03", paymentMethod: "Transferencia Bancaria", recurring: true },
  { id: 203, title: "Internet y telefonía", category: "Servicios", amount: 28500, type: "expense", date: "2026-11-04", paymentMethod: "Transferencia Bancaria", recurring: true },
  { id: 204, title: "Supermercado quincenal", category: "Alimentación", amount: 72000, type: "expense", date: "2026-11-06", paymentMethod: "Tarjeta de Débito" },
  { id: 205, title: "Transporte y SUBE", category: "Transporte", amount: 26000, type: "expense", date: "2026-11-08", paymentMethod: "Billetera Virtual", recurring: true },
  { id: 206, title: "Indumentaria de verano", category: "Compras", amount: 54000, type: "expense", date: "2026-11-10", paymentMethod: "Tarjeta de Crédito" },
  { id: 207, title: "Café al paso", category: "Alimentación", amount: 9500, type: "expense", date: "2026-11-11", paymentMethod: "Efectivo" },
  { id: 208, title: "Trabajo freelance", category: "Extra", amount: 95000, type: "income", date: "2026-11-12", paymentMethod: "Billetera Virtual" },
  { id: 209, title: "Streaming y suscripciones", category: "Entretenimiento", amount: 13500, type: "expense", date: "2026-11-14", paymentMethod: "Tarjeta de Crédito", recurring: true },
  { id: 210, title: "Delivery fin de semana", category: "Alimentación", amount: 14200, type: "expense", date: "2026-11-15", paymentMethod: "Billetera Virtual" },
  { id: 211, title: "Luz y agua", category: "Servicios", amount: 19500, type: "expense", date: "2026-11-16", paymentMethod: "Billetera Virtual", recurring: true },
  { id: 212, title: "Gimnasio", category: "Salud", amount: 28000, type: "expense", date: "2026-11-18", paymentMethod: "Tarjeta de Débito", recurring: true },
  { id: 213, title: "Recital y salida nocturna", category: "Entretenimiento", amount: 38000, type: "expense", date: "2026-11-20", paymentMethod: "Tarjeta de Crédito" },
  { id: 214, title: "Supermercado fin de mes", category: "Alimentación", amount: 42000, type: "expense", date: "2026-11-22", paymentMethod: "Tarjeta de Débito" },
  { id: 215, title: "Kiosco y merienda", category: "Alimentación", amount: 11500, type: "expense", date: "2026-11-23", paymentMethod: "Efectivo" },
  { id: 216, title: "Perfumería y hogar", category: "Compras", amount: 32000, type: "expense", date: "2026-11-25", paymentMethod: "Tarjeta de Crédito" },
  { id: 217, title: "Viajes en app", category: "Transporte", amount: 13800, type: "expense", date: "2026-11-27", paymentMethod: "Billetera Virtual" },
  { id: 218, title: "Merienda con amigos", category: "Entretenimiento", amount: 12500, type: "expense", date: "2026-11-28", paymentMethod: "Efectivo" },
  { id: 219, title: "Curso diseño UX", category: "Educación", amount: 75000, type: "expense", date: "2026-11-28", paymentMethod: "Tarjeta de Crédito" },
  { id: 220, title: "Aporte: Viaje verano", category: "Ahorro", amount: 60000, type: "expense", date: "2026-11-29", paymentMethod: "Transferencia Bancaria" },
  // Octubre 2026 — Mes desordenado (Semáforo Rojo)
  { id: 101, title: "Sueldo octubre", category: "Trabajo", amount: 780000, type: "income", date: "2026-10-02", paymentMethod: "Transferencia Bancaria", recurring: true },
  { id: 102, title: "Alquiler octubre", category: "Vivienda", amount: 250000, type: "expense", date: "2026-10-03", paymentMethod: "Transferencia Bancaria", recurring: true },
  { id: 103, title: "Internet y celular", category: "Servicios", amount: 28000, type: "expense", date: "2026-10-04", paymentMethod: "Transferencia Bancaria", recurring: true },
  { id: 104, title: "Compra grande supermercado", category: "Alimentación", amount: 92000, type: "expense", date: "2026-10-05", paymentMethod: "Tarjeta de Débito" },
  { id: 105, title: "Cafetería y pastelería", category: "Alimentación", amount: 13500, type: "expense", date: "2026-10-07", paymentMethod: "Efectivo" },
  { id: 106, title: "Compra campera y ropa", category: "Compras", amount: 135000, type: "expense", date: "2026-10-09", paymentMethod: "Tarjeta de Crédito" },
  { id: 107, title: "Delivery hamburguesas", category: "Alimentación", amount: 14800, type: "expense", date: "2026-10-10", paymentMethod: "Billetera Virtual" },
  { id: 108, title: "Venta artículos usados", category: "Otros", amount: 45000, type: "income", date: "2026-10-11", paymentMethod: "Efectivo" },
  { id: 109, title: "Streaming y apps", category: "Entretenimiento", amount: 14200, type: "expense", date: "2026-10-12", paymentMethod: "Tarjeta de Crédito", recurring: true },
  { id: 110, title: "Salida boliche y tragos", category: "Entretenimiento", amount: 58000, type: "expense", date: "2026-10-14", paymentMethod: "Tarjeta de Crédito" },
  { id: 111, title: "Luz y servicios", category: "Servicios", amount: 21000, type: "expense", date: "2026-10-15", paymentMethod: "Billetera Virtual", recurring: true },
  { id: 112, title: "Kiosco semanal", category: "Alimentación", amount: 12400, type: "expense", date: "2026-10-17", paymentMethod: "Efectivo" },
  { id: 113, title: "Accesorios gaming", category: "Compras", amount: 88000, type: "expense", date: "2026-10-19", paymentMethod: "Tarjeta de Crédito" },
  { id: 114, title: "Delivery sushi", category: "Alimentación", amount: 14900, type: "expense", date: "2026-10-21", paymentMethod: "Billetera Virtual" },
  { id: 115, title: "Supermercado y bebidas", category: "Alimentación", amount: 46000, type: "expense", date: "2026-10-22", paymentMethod: "Tarjeta de Débito" },
  { id: 116, title: "Uber varios viajes", category: "Transporte", amount: 14500, type: "expense", date: "2026-10-24", paymentMethod: "Tarjeta de Crédito" },
  { id: 117, title: "SUBE y transporte", category: "Transporte", amount: 25000, type: "expense", date: "2026-10-25", paymentMethod: "Billetera Virtual", recurring: true },
  { id: 118, title: "Snacks y café facultad", category: "Alimentación", amount: 11800, type: "expense", date: "2026-10-27", paymentMethod: "Efectivo" },
  { id: 119, title: "Cena cumpleaños", category: "Entretenimiento", amount: 36000, type: "expense", date: "2026-10-29", paymentMethod: "Tarjeta de Crédito" },
  { id: 120, title: "Farmacia", category: "Salud", amount: 14500, type: "expense", date: "2026-10-30", paymentMethod: "Tarjeta de Débito" },
];

export const SEED_GOALS: Goal[] = [
  { id: 1, name: "Fondo de emergencia", target: 900000, saved: 585000, currency: "ARS" },
  { id: 2, name: "Viaje de verano", target: 1200, saved: 660, currency: "USD" },
  { id: 3, name: "Renovar notebook", target: 900, saved: 315, currency: "USD" },
  { id: 4, name: "Curso de programación", target: 320000, saved: 320000, currency: "ARS" },
  { id: 5, name: "Equipar departamento", target: 650000, saved: 130000, currency: "ARS" },
];

export const SEED_BUDGETS: BudgetMap = {
  "Alimentación": 165000,
  "Entretenimiento": 72000,
  "Compras": 95000,
  "Transporte": 48000,
  "Servicios": 62000,
};

export const SEED_INSTALLMENTS: InstallmentPlan[] = [
  {
    id: 101,
    title: "Zapatillas running",
    category: "Compras",
    totalAmount: 180000,
    installments: 6,
    paidInstallments: 2,
    startMonth: "2026-10",
  },
  {
    id: 102,
    title: "Auriculares inalámbricos",
    category: "Compras",
    totalAmount: 105000,
    installments: 3,
    paidInstallments: 1,
    startMonth: "2026-11",
  },
  {
    id: 103,
    title: "Monitor 27 pulgadas",
    category: "Educación",
    totalAmount: 360000,
    installments: 12,
    paidInstallments: 1,
    startMonth: "2026-11",
  },
  {
    id: 104,
    title: "Pasajes a Córdoba",
    category: "Entretenimiento",
    totalAmount: 270000,
    installments: 9,
    paidInstallments: 0,
    startMonth: "2026-12",
  },
];

export const SEED_PAID_CARD_TX_IDS: number[] = [310, 209];

export const DEFAULT_WORK_PROFILE: WorkProfile = {
  monthlyIncomeArs: 850000,
  weeklyHours: 40,
};

export function safeUsdRate(rate: number): number {
  return Number.isFinite(rate) && rate > 0 ? rate : FIXED_USD_RATE;
}

export function convertFromArs(ars: number, currency: Currency, usdRate = FIXED_USD_RATE): number {
  if (currency === "ARS") return ars;
  return ars / safeUsdRate(usdRate);
}

export function convertToArs(amount: number, currency: Currency, usdRate = FIXED_USD_RATE): number {
  if (currency === "ARS") return amount;
  return Math.round(amount * safeUsdRate(usdRate));
}

export function formatDisplayMoney(
  value: number,
  currency: Currency = "ARS",
  privacy = false
): string {
  if (privacy) return currency === "USD" ? "US$ •••••" : "$ •••••";
  if (currency === "USD") {
    const abs = Math.abs(value);
    const sign = value < 0 ? "-" : "";
    const decimals = abs > 0 && abs < 100 ? 2 : 0;
    const formatted = abs.toLocaleString("es-AR", {
      minimumFractionDigits: decimals === 2 ? 2 : 0,
      maximumFractionDigits: decimals,
    });
    return `${sign}US$ ${formatted}`;
  }
  return value.toLocaleString("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  });
}

export function formatMoney(
  arsAmount: number,
  privacy = false,
  currency: Currency = "ARS",
  usdRate = FIXED_USD_RATE
): string {
  return formatDisplayMoney(convertFromArs(arsAmount, currency, usdRate), currency, privacy);
}

export function formatAxisMoney(
  n: number,
  privacy = false,
  currency: Currency = "ARS",
  usdRate = FIXED_USD_RATE,
  alreadyConverted = false
): string {
  if (privacy) return "••";
  const val = !alreadyConverted && currency === "USD" ? n / safeUsdRate(usdRate) : n;
  const prefix = currency === "USD" ? "US$ " : "$";
  if (val === 0) return `${prefix}0`;
  const abs = Math.abs(val);
  const sign = val < 0 ? "-" : "";
  if (abs >= 1_000_000) {
    const m = abs / 1_000_000;
    const str = Number.isInteger(m) ? String(m) : m.toFixed(1).replace(".", ",");
    return `${sign}${prefix}${str} M`;
  }
  if (abs >= 1_000) {
    const k = abs / 1_000;
    const str = currency === "USD" && k < 10 && !Number.isInteger(k)
      ? k.toFixed(1).replace(".", ",")
      : String(Math.round(k));
    return `${sign}${prefix}${str} mil`;
  }
  return `${sign}${prefix}${Math.round(abs)}`;
}

export function formatDuration(months: number): string {
  if (months <= 0) return "¡Meta alcanzada!";
  if (months < 12) return `${months} ${months === 1 ? "mes" : "meses"}`;
  const years = Math.floor(months / 12);
  const rem = months % 12;
  const yPart = `${years} ${years === 1 ? "año" : "años"}`;
  if (rem === 0) return yPart;
  return `${yPart} y ${rem} ${rem === 1 ? "mes" : "meses"}`;
}

export function readStore<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const MONTHS_ES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

const MONTHS_SHORT_ES = [
  "Ene", "Feb", "Mar", "Abr", "May", "Jun",
  "Jul", "Ago", "Sep", "Oct", "Nov", "Dic",
];

export function formatMonthLabel(ym: string, uppercase = false): string {
  if (ym === "all") return uppercase ? "TODO EL HISTORIAL" : "Todo el historial";
  const [y, m] = ym.split("-");
  const idx = Number(m) - 1;
  if (!y || Number.isNaN(idx) || idx < 0 || idx > 11) return ym;
  const label = `${MONTHS_ES[idx]} ${y}`;
  return uppercase ? label.toUpperCase() : label;
}

export function formatShortMonth(ym: string): string {
  const [y, m] = ym.split("-");
  const idx = Number(m) - 1;
  if (!y || Number.isNaN(idx) || idx < 0 || idx > 11) return ym;
  return `${MONTHS_SHORT_ES[idx]} ${y.slice(2)}`;
}

export function addMonthsYm(ym: string, delta: number): string {
  const [yStr, mStr] = ym.split("-");
  const y = Number(yStr);
  const m = Number(mStr);
  if (!Number.isFinite(y) || !Number.isFinite(m)) {
    const now = new Date();
    now.setMonth(now.getMonth() + delta);
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  }
  const totalMonths = y * 12 + (m - 1) + delta;
  const ny = Math.floor(totalMonths / 12);
  const nm = (totalMonths % 12) + 1;
  return `${ny}-${String(nm).padStart(2, "0")}`;
}

export function estimateArrivalDate(months: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() + Math.max(0, months));
  return `${MONTHS_ES[d.getMonth()].toLowerCase()} de ${d.getFullYear()}`;
}

export function getAvailableMonths(transactions: Tx[]): string[] {
  const set = new Set<string>();
  for (const t of transactions) {
    if (t.date && t.date.length >= 7) {
      set.add(t.date.slice(0, 7));
    }
  }
  return Array.from(set).sort((a, b) => b.localeCompare(a));
}

export function buildActivitySeries(transactions: Tx[], period: string) {
  if (period === "all") {
    const map = new Map<string, { ingresos: number; gastos: number }>();
    for (const t of transactions) {
      const ym = t.date.slice(0, 7);
      const cur = map.get(ym) ?? { ingresos: 0, gastos: 0 };
      if (t.type === "income") cur.ingresos += t.amount;
      else cur.gastos += t.amount;
      map.set(ym, cur);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([ym, vals]) => ({ label: formatShortMonth(ym), ...vals }));
  }

  const dayMap = new Map<string, { ingresos: number; gastos: number }>();
  for (const t of transactions) {
    const day = t.date.slice(8, 10);
    if (!day) continue;
    const cur = dayMap.get(day) ?? { ingresos: 0, gastos: 0 };
    if (t.type === "income") cur.ingresos += t.amount;
    else cur.gastos += t.amount;
    dayMap.set(day, cur);
  }
  return Array.from(dayMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([day, vals]) => ({ label: `Día ${day}`, ...vals }));
}

export function buildCsv(transactions: Tx[], usdRate = FIXED_USD_RATE): string {
  const rate = safeUsdRate(usdRate);
  const header = [
    "Fecha",
    "Descripción",
    "Categoría",
    "Método de pago",
    "Tipo",
    "Importe (ARS)",
    "Importe (USD)",
    "Fijo/Recurrente",
  ];
  const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const rows = transactions.map((t) => [
    t.date,
    escape(t.title),
    escape(t.category),
    escape(t.paymentMethod ?? "Sin especificar"),
    t.type === "income" ? "Ingreso" : "Gasto",
    String(t.amount),
    (t.amount / rate).toFixed(2).replace(".", ","),
    t.recurring ? "Sí" : "No",
  ]);
  return "\uFEFF" + [header.join(";"), ...rows.map((r) => r.join(";"))].join("\n");
}

export function downloadFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function computeSimulation(
  target: number,
  initial: number,
  monthly: number,
  tna: number,
  inflation: number
) {
  const valid = target > 0 && monthly > 0;
  if (!valid) {
    return {
      valid: false,
      alreadyReached: false,
      monthsNoInvest: 0,
      monthsInvest: 0,
      monthsReal: 0,
      monthsSaved: 0,
      interestEarned: 0,
      totalContributed: 0,
      finalBalance: 0,
      ownSharePct: 100,
      interestSharePct: 0,
      capped: false,
      series: [] as { mes: string; sinInvertir: number; invirtiendo: number }[],
    };
  }

  const alreadyReached = initial >= target;
  const remaining = Math.max(0, target - initial);
  const monthsNoInvest = remaining === 0 ? 0 : Math.ceil(remaining / monthly);

  const rNominal = Math.max(0, tna) / 100 / 12;
  const rInflation = Math.pow(1 + Math.max(0, inflation) / 100, 1 / 12) - 1;
  const rReal = (1 + rNominal) / (1 + rInflation) - 1;

  const MAX_MONTHS = 240;

  let balNom = initial;
  let monthsInvest = 0;
  while (balNom < target && monthsInvest < MAX_MONTHS) {
    balNom = balNom * (1 + rNominal) + monthly;
    monthsInvest++;
  }

  let balReal = initial;
  let monthsReal = 0;
  while (balReal < target && monthsReal < MAX_MONTHS) {
    balReal = Math.max(0, balReal * (1 + rReal) + monthly);
    monthsReal++;
  }

  const totalContributed = initial + monthsInvest * monthly;
  const finalBalance = Math.round(balNom);
  const interestEarned = Math.max(0, finalBalance - totalContributed);
  const monthsSaved = Math.max(0, monthsNoInvest - monthsInvest);
  const denom = Math.max(1, totalContributed + interestEarned);
  const interestSharePct = Math.round((interestEarned / denom) * 100);
  const ownSharePct = Math.max(0, 100 - interestSharePct);

  const horizon = Math.min(Math.max(monthsNoInvest, monthsInvest, 6), 48);
  const step = horizon > 24 ? 2 : 1;
  const series: { mes: string; sinInvertir: number; invirtiendo: number }[] = [];
  let sNo = initial;
  let sInv = initial;
  for (let m = 0; m <= horizon; m++) {
    if (m % step === 0 || m === horizon) {
      series.push({
        mes: m === 0 ? "Hoy" : `Mes ${m}`,
        sinInvertir: Math.round(sNo),
        invirtiendo: Math.round(sInv),
      });
    }
    sNo += monthly;
    sInv = sInv * (1 + rNominal) + monthly;
  }

  return {
    valid: true,
    alreadyReached,
    monthsNoInvest,
    monthsInvest,
    monthsReal,
    monthsSaved,
    interestEarned,
    totalContributed,
    finalBalance,
    ownSharePct,
    interestSharePct,
    capped: monthsInvest >= MAX_MONTHS,
    series,
  };
}

export type LoanScheduleRow = {
  month: number;
  label: string;
  capital: number;
  interest: number;
  iva: number;
  costExtra: number;
  totalPayment: number;
  remainingBalance: number;
};

export function computeLoanSimulation(
  principal: number,
  months: number,
  tna: number,
  includeIva: boolean
) {
  const n = Math.min(120, Math.max(1, Math.round(months)));
  const valid = principal > 0 && months >= 1;
  if (!valid) {
    return {
      valid: false,
      firstPayment: 0,
      lastPayment: 0,
      avgPayment: 0,
      totalPaid: 0,
      totalInterest: 0,
      totalIva: 0,
      totalExtra: 0,
      teaPct: 0,
      cftPct: 0,
      capitalSharePct: 100,
      extraSharePct: 0,
      schedule: [] as LoanScheduleRow[],
    };
  }

  const rMonthly = Math.max(0, tna) / 100 / 12;
  const ivaRate = includeIva ? 0.21 : 0;

  const basePayment =
    rMonthly === 0
      ? principal / n
      : (principal * (rMonthly * Math.pow(1 + rMonthly, n))) /
        (Math.pow(1 + rMonthly, n) - 1);

  let balance = principal;
  let totalInterest = 0;
  let totalIva = 0;
  let totalPaid = 0;
  const schedule: LoanScheduleRow[] = [];

  for (let m = 1; m <= n; m++) {
    const interest = balance * rMonthly;
    const capital = m === n ? balance : Math.min(balance, basePayment - interest);
    const iva = interest * ivaRate;
    const payment = capital + interest + iva;
    balance = Math.max(0, balance - capital);

    totalInterest += interest;
    totalIva += iva;
    totalPaid += payment;

    schedule.push({
      month: m,
      label: `C${m}`,
      capital: Math.round(capital),
      interest: Math.round(interest),
      iva: Math.round(iva),
      costExtra: Math.round(interest + iva),
      totalPayment: Math.round(payment),
      remainingBalance: Math.round(balance),
    });
  }

  const totalExtra = totalInterest + totalIva;
  const teaPct = (Math.pow(1 + rMonthly, 12) - 1) * 100;
  const cftPct = (Math.pow(1 + rMonthly * (1 + ivaRate), 12) - 1) * 100;
  const extraSharePct = totalPaid > 0 ? Math.round((totalExtra / totalPaid) * 100) : 0;
  const capitalSharePct = Math.max(0, 100 - extraSharePct);

  return {
    valid: true,
    firstPayment: schedule[0]?.totalPayment ?? 0,
    lastPayment: schedule[schedule.length - 1]?.totalPayment ?? 0,
    avgPayment: Math.round(totalPaid / n),
    totalPaid: Math.round(totalPaid),
    totalInterest: Math.round(totalInterest),
    totalIva: Math.round(totalIva),
    totalExtra: Math.round(totalExtra),
    teaPct,
    cftPct,
    capitalSharePct,
    extraSharePct,
    schedule,
  };
}

export function computeCashVsInstallments(
  cashPrice: number,
  installmentsTotal: number,
  count: number,
  annualInflationPct: number
) {
  const valid = cashPrice > 0 && installmentsTotal > 0 && count >= 1;
  if (!valid) {
    return {
      valid: false,
      perInstallment: 0,
      presentValue: 0,
      nominalSurchargePct: 0,
      realDiff: 0,
      realDiffPct: 0,
      winner: "tie" as "cash" | "installments" | "tie",
    };
  }

  const perInstallment = installmentsTotal / count;
  const monthlyRate = Math.pow(1 + Math.max(0, annualInflationPct) / 100, 1 / 12) - 1;

  let pv = 0;
  for (let k = 1; k <= count; k++) {
    pv += perInstallment / Math.pow(1 + monthlyRate, k);
  }

  const nominalSurchargePct = Math.round(((installmentsTotal - cashPrice) / cashPrice) * 100);
  const realDiff = Math.abs(cashPrice - pv);
  const realDiffPct = Math.round((realDiff / cashPrice) * 100);
  const winner: "cash" | "installments" | "tie" =
    realDiffPct < 2 ? "tie" : pv < cashPrice ? "installments" : "cash";

  return {
    valid: true,
    perInstallment,
    presentValue: pv,
    nominalSurchargePct,
    realDiff,
    realDiffPct,
    winner,
  };
}

export function computeInstallmentRadar(
  plans: InstallmentPlan[],
  baseMonth: string,
  monthsAhead = 12
) {
  const months: { ym: string; label: string; totalArs: number; count: number; items: string[] }[] = [];
  for (let i = 0; i < monthsAhead; i++) {
    const ym = addMonthsYm(baseMonth, i);
    months.push({ ym, label: formatShortMonth(ym), totalArs: 0, count: 0, items: [] });
  }

  let totalRemainingArs = 0;
  let activePlansCount = 0;

  for (const plan of plans) {
    const remaining = Math.max(0, plan.installments - plan.paidInstallments);
    if (remaining <= 0 || plan.installments <= 0 || plan.totalAmount <= 0) continue;
    activePlansCount++;
    const perQuota = Math.round(plan.totalAmount / plan.installments);
    totalRemainingArs += perQuota * remaining;

    for (let q = plan.paidInstallments; q < plan.installments; q++) {
      const targetYm = addMonthsYm(plan.startMonth, q);
      const slot = months.find((m) => m.ym === targetYm);
      if (slot) {
        slot.totalArs += perQuota;
        slot.count += 1;
        slot.items.push(`${plan.title} (${q + 1}/${plan.installments})`);
      }
    }
  }

  const nextMonthArs = months[0]?.totalArs ?? 0;
  const peakMonth = months.reduce(
    (best, cur) => (cur.totalArs > best.totalArs ? cur : best),
    months[0]
  );

  return {
    months,
    totalRemainingArs,
    nextMonthArs,
    activePlansCount,
    peakMonth,
  };
}

export type SplitTransfer = {
  from: string;
  to: string;
  amount: number;
};

export function computeSplitDebts(
  participants: { id: number; name: string; paid: number }[]
) {
  const clean = participants.filter((p) => p.name.trim().length > 0);
  const count = clean.length;
  const total = clean.reduce((s, p) => s + Math.max(0, p.paid), 0);
  const perPerson = count > 0 ? total / count : 0;

  const balances = clean.map((p) => ({
    id: p.id,
    name: p.name.trim(),
    paid: Math.max(0, p.paid),
    diff: Math.max(0, p.paid) - perPerson,
  }));

  const debtors = balances
    .filter((b) => b.diff < -0.5)
    .map((b) => ({ name: b.name, amount: -b.diff }))
    .sort((a, b) => b.amount - a.amount);

  const creditors = balances
    .filter((b) => b.diff > 0.5)
    .map((b) => ({ name: b.name, amount: b.diff }))
    .sort((a, b) => b.amount - a.amount);

  const transfers: SplitTransfer[] = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const move = Math.min(debtors[i].amount, creditors[j].amount);
    if (move > 0.5) {
      transfers.push({
        from: debtors[i].name,
        to: creditors[j].name,
        amount: move,
      });
    }
    debtors[i].amount -= move;
    creditors[j].amount -= move;
    if (debtors[i].amount <= 0.5) i++;
    if (creditors[j].amount <= 0.5) j++;
  }

  return { total, perPerson, balances, transfers };
}

export type CardDelayRow = {
  month: number;
  label: string;
  deudaTotal: number;
  sinAtraso: number;
  interesesAcum: number;
  costoTotal: number;
};

export function computeCardDelaySimulation(
  debtArs: number,
  bankTnaPct: number,
  months: number,
  includeIva: boolean,
  payMinimumOnly: boolean
) {
  const n = Math.min(24, Math.max(1, Math.round(months)));
  const valid = debtArs > 0 && bankTnaPct >= 0;
  if (!valid) {
    return {
      valid: false,
      finalDebt: 0,
      totalInterestAndIva: 0,
      totalPaidMinimums: 0,
      totalCost: 0,
      firstMonthPenalty: 0,
      growthPct: 0,
      cftAnnualPct: 0,
      series: [] as CardDelayRow[],
    };
  }

  const rMonthly = Math.max(0, bankTnaPct) / 100 / 12;
  const ivaMult = includeIva ? 1.21 : 1;
  const rEffMonthly = rMonthly * ivaMult;

  let balance = debtArs;
  let totalInterestAndIva = 0;
  let totalPaidMinimums = 0;
  let firstMonthPenalty = 0;

  const series: CardDelayRow[] = [
    {
      month: 0,
      label: "Hoy",
      deudaTotal: Math.round(debtArs),
      sinAtraso: Math.round(debtArs),
      interesesAcum: 0,
      costoTotal: Math.round(debtArs),
    },
  ];

  for (let m = 1; m <= n; m++) {
    let baseForInterest = balance;
    if (payMinimumOnly) {
      const minPay = balance * 0.15;
      totalPaidMinimums += minPay;
      baseForInterest = Math.max(0, balance - minPay);
    }
    const penalty = baseForInterest * rEffMonthly;
    if (m === 1) firstMonthPenalty = penalty;
    balance = baseForInterest + penalty;
    totalInterestAndIva += penalty;

    series.push({
      month: m,
      label: `Mes ${m}`,
      deudaTotal: Math.round(balance),
      sinAtraso: Math.round(debtArs),
      interesesAcum: Math.round(totalInterestAndIva),
      costoTotal: Math.round(balance + totalPaidMinimums),
    });
  }

  const finalDebt = Math.round(balance);
  const totalCost = Math.round(balance + totalPaidMinimums);
  const growthPct = Math.round(((totalCost - debtArs) / debtArs) * 100);
  const cftAnnualPct = (Math.pow(1 + rEffMonthly, 12) - 1) * 100;

  return {
    valid: true,
    finalDebt,
    totalInterestAndIva: Math.round(totalInterestAndIva),
    totalPaidMinimums: Math.round(totalPaidMinimums),
    totalCost,
    firstMonthPenalty: Math.round(firstMonthPenalty),
    growthPct,
    cftAnnualPct,
    series,
  };
}

export type HealthLight = "green" | "yellow" | "red" | "empty";

export type HealthPillar = {
  id: string;
  label: string;
  status: "green" | "yellow" | "red";
  detail: string;
};

export type FinancialHealthResult = {
  light: HealthLight;
  score: number;
  statusLabel: string;
  headline: string;
  summary: string;
  pillars: HealthPillar[];
  action: {
    text: string;
    buttonLabel: string;
    targetPage: "Inicio" | "Movimientos" | "Presupuestos" | "Ahorros" | "Herramientas" | "Aprender";
    targetTab?: "simulador" | "prestamos" | "tarjeta" | "radar" | "cash" | "hours" | "vaquita";
  };
};

export function computeFinancialHealth(params: {
  income: number;
  expenses: number;
  savingsRate: number;
  overBudgetsCount: number;
  warnBudgetsCount: number;
  totalBudgetsCount: number;
  worstBudgetName?: string;
  antTotal: number;
  cardPendingArs: number;
  privacyMode: boolean;
}): FinancialHealthResult {
  const {
    income,
    expenses,
    savingsRate,
    overBudgetsCount,
    warnBudgetsCount,
    totalBudgetsCount,
    worstBudgetName,
    antTotal,
    cardPendingArs,
    privacyMode,
  } = params;

  if (income <= 0 && expenses <= 0) {
    return {
      light: "empty",
      score: 0,
      statusLabel: "Sin datos",
      headline: "Cargá tus primeros movimientos para encender tu semáforo",
      summary:
        "Apenas registres ingresos y gastos de este período, BILLE evalúa tu mes automáticamente en verde, amarillo o rojo.",
      pillars: [],
      action: {
        text: "Empezá registrando tu ingreso principal o tus gastos de hoy.",
        buttonLabel: "Ir a Movimientos",
        targetPage: "Movimientos",
      },
    };
  }

  // 1. Ahorro (0-35 pts)
  let savingsPts = 0;
  let savingsStatus: "green" | "yellow" | "red" = "red";
  let savingsDetail = "";
  if (income <= 0) {
    savingsPts = 0;
    savingsStatus = "red";
    savingsDetail = "Sin ingresos registrados";
  } else if (savingsRate >= 20) {
    savingsPts = 35;
    savingsStatus = "green";
    savingsDetail = privacyMode ? "Por encima de la meta" : `Guardás el ${savingsRate}% (meta 20%)`;
  } else if (savingsRate >= 10) {
    savingsPts = 24;
    savingsStatus = "yellow";
    savingsDetail = privacyMode ? "Cerca del 20% ideal" : `Guardás el ${savingsRate}% (cerca del 20%)`;
  } else if (savingsRate > 0) {
    savingsPts = 12;
    savingsStatus = "yellow";
    savingsDetail = privacyMode ? "Margen ajustado" : `Guardás el ${savingsRate}% (margen justo)`;
  } else {
    savingsPts = 0;
    savingsStatus = "red";
    savingsDetail = "Gastaste igual o más de lo que entró";
  }

  // 2. Topes de gasto (0-25 pts)
  let budgetPts = 0;
  let budgetStatus: "green" | "yellow" | "red" = "green";
  let budgetDetail = "";
  if (totalBudgetsCount === 0) {
    budgetPts = 18;
    budgetStatus = "yellow";
    budgetDetail = "Sin topes configurados";
  } else if (overBudgetsCount === 0 && warnBudgetsCount === 0) {
    budgetPts = 25;
    budgetStatus = "green";
    budgetDetail = "Todos los topes en rango";
  } else if (overBudgetsCount === 0) {
    budgetPts = 18;
    budgetStatus = "yellow";
    budgetDetail = `${warnBudgetsCount} ${warnBudgetsCount === 1 ? "categoría" : "categorías"} cerca del tope`;
  } else {
    budgetPts = Math.max(0, 12 - overBudgetsCount * 6);
    budgetStatus = "red";
    budgetDetail = `Te pasaste en ${overBudgetsCount} ${overBudgetsCount === 1 ? "categoría" : "categorías"}`;
  }

  // 3. Gastos hormiga (0-20 pts)
  const antShare =
    income > 0 ? (antTotal / income) * 100 : expenses > 0 ? (antTotal / expenses) * 100 : 0;
  let antPts = 20;
  let antStatus: "green" | "yellow" | "red" = "green";
  let antDetail = "";
  if (antTotal === 0) {
    antPts = 20;
    antStatus = "green";
    antDetail = "Sin gastos hormiga";
  } else if (antShare <= 5) {
    antPts = 20;
    antStatus = "green";
    antDetail = privacyMode ? "Bajo control" : `Controlados (${Math.round(antShare)}%)`;
  } else if (antShare <= 12) {
    antPts = 12;
    antStatus = "yellow";
    antDetail = privacyMode ? "Nivel moderado" : `Ojo: ${Math.round(antShare)}% en gastos chicos`;
  } else {
    antPts = 4;
    antStatus = "red";
    antDetail = privacyMode ? "Muy altos" : `Altos (${Math.round(antShare)}% en consumos chicos)`;
  }

  // 4. Tarjeta de crédito pendiente (0-20 pts)
  const cardShare =
    income > 0 ? (cardPendingArs / income) * 100 : cardPendingArs > 0 ? 100 : 0;
  let cardPts = 20;
  let cardStatus: "green" | "yellow" | "red" = "green";
  let cardDetail = "";
  if (cardPendingArs <= 0) {
    cardPts = 20;
    cardStatus = "green";
    cardDetail = "Al día con el banco";
  } else if (cardShare <= 20) {
    cardPts = 15;
    cardStatus = "green";
    cardDetail = privacyMode ? "Saldo manejable" : `Manejable (${Math.round(cardShare)}% del ingreso)`;
  } else if (cardShare <= 35) {
    cardPts = 8;
    cardStatus = "yellow";
    cardDetail = privacyMode ? "Atención al resumen" : `Atención: ${Math.round(cardShare)}% en tarjeta`;
  } else {
    cardPts = 0;
    cardStatus = "red";
    cardDetail = privacyMode ? "Saldo exigido" : `Alto: ${Math.round(cardShare)}% comprometido`;
  }

  const score = Math.max(0, Math.min(100, savingsPts + budgetPts + antPts + cardPts));

  // Determine overall light (also downgrade if spending exceeds income)
  let light: HealthLight = score >= 72 ? "green" : score >= 45 ? "yellow" : "red";
  if (income > 0 && expenses > income && light === "green") {
    light = "yellow";
  }

  const statusLabel =
    light === "green" ? "Ordenado" : light === "yellow" ? "Atento" : "En alerta";
  const headline =
    light === "green"
      ? "¡Vas muy bien este mes!"
      : light === "yellow"
      ? "Venís bien, pero hay algo para ajustar"
      : "Frená un poco: tu mes está en zona roja";
  const summary =
    light === "green"
      ? "Tus números están equilibrados entre ingresos, gastos, topes y tarjeta."
      : light === "yellow"
      ? "Tu economía se sostiene, aunque algún indicador está cerca del límite."
      : "Tenés gastos o compromisos que están presionando demasiado tus ingresos.";

  // Pick single most impactful weekly action
  let action: FinancialHealthResult["action"];
  if (income <= 0) {
    action = {
      text: "Cargá tus ingresos del período para calcular tu margen real de ahorro.",
      buttonLabel: "Cargar ingreso",
      targetPage: "Movimientos",
    };
  } else if (expenses > income) {
    action = {
      text: "Revisá tus últimos consumos y frená gastos no esenciales hasta volver a estar en positivo.",
      buttonLabel: "Revisar movimientos",
      targetPage: "Movimientos",
    };
  } else if (overBudgetsCount > 0) {
    action = {
      text: worstBudgetName
        ? `Bajá el ritmo en ${worstBudgetName}: ya superaste el tope mensual que te pusiste.`
        : "Superaste al menos un tope mensual: revisá tus presupuestos para reequilibrar el mes.",
      buttonLabel: "Ver presupuestos",
      targetPage: "Presupuestos",
    };
  } else if (cardShare > 20) {
    action = {
      text: "Chequeá tus consumos pendientes con Tarjeta de Crédito para pagar el total a tiempo y evitar intereses.",
      buttonLabel: "Controlar tarjeta",
      targetPage: "Herramientas",
      targetTab: "tarjeta",
    };
  } else if (antShare > 10) {
    action = {
      text: "Detectamos varios gastos hormiga: recortarlos a la mitad esta semana libera plata rápido.",
      buttonLabel: "Ver gastos hormiga",
      targetPage: "Movimientos",
    };
  } else if (savingsRate < 20) {
    action = {
      text: "Apartá un pequeño monto extra a una de tus metas para acercarte al objetivo del 20%.",
      buttonLabel: "Sumar a Ahorros",
      targetPage: "Ahorros",
    };
  } else if (totalBudgetsCount === 0) {
    action = {
      text: "Poné al menos 2 topes de gasto en Presupuestos para mantener este buen ritmo todo el mes.",
      buttonLabel: "Crear topes",
      targetPage: "Presupuestos",
    };
  } else {
    action = {
      text: "¡Excelente ritmo! Probá simular cuánto crecería tu ahorro mensual si lo ponés a rendir.",
      buttonLabel: "Abrir Simulador",
      targetPage: "Herramientas",
      targetTab: "simulador",
    };
  }

  return {
    light,
    score,
    statusLabel,
    headline,
    summary,
    pillars: [
      { id: "ahorro", label: "Ahorro", status: savingsStatus, detail: savingsDetail },
      { id: "topes", label: "Topes", status: budgetStatus, detail: budgetDetail },
      { id: "hormiga", label: "Hormiga", status: antStatus, detail: antDetail },
      { id: "tarjeta", label: "Tarjeta", status: cardStatus, detail: cardDetail },
    ],
    action,
  };
}
