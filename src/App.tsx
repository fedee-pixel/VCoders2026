import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import {
  LayoutDashboard, ArrowLeftRight, Target, BookOpen, Calculator,
  Plus, TrendingUp, TrendingDown, Wallet, PiggyBank, Menu, X,
  Trash2, Lightbulb, ArrowUpRight, ArrowDownRight, Sparkles,
  Eye, EyeOff, Pencil, Search, Download, Upload, RotateCcw,
  Repeat, SlidersHorizontal, ChevronLeft, ChevronRight,
  CheckCircle2, Flame, AlertTriangle, Database, HelpCircle, DollarSign, Wrench, Smartphone, WifiOff
} from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip,
  XAxis, YAxis, PieChart, Pie, Cell
} from "recharts";
import type { BudgetMap, Currency, Goal, Group, InsightItem, InstallmentPlan, PageId, PaymentMethod, ToolTab, Tx, TxType, WorkProfile } from "./types";
import {
  ANT_EXPENSE_THRESHOLD,
  DEFAULT_WORK_PROFILE,
  EXPENSE_CATEGORIES,
  FIXED_USD_RATE,
  INCOME_CATEGORIES,
  NEEDS_CATEGORIES,
  PALETTE,
  PAYMENT_METHODS,
  SEED_BUDGETS,
  SEED_GOALS,
  SEED_INSTALLMENTS,
  SEED_PAID_CARD_TX_IDS,
  SEED_TRANSACTIONS,
  WANTS_CATEGORIES,
  buildActivitySeries,
  buildCsv,
  computeFinancialHealth,
  computeInstallmentRadar,
  convertFromArs,
  convertToArs,
  downloadFile,
  formatAxisMoney,
  formatDisplayMoney,
  formatMoney,
  formatMonthLabel,
  getAvailableMonths,
  readStore,
} from "./utils";
import { LEARN_TOPICS } from "./learnContent";
import type { LearnTopic } from "./learnContent";
import ToolsView from "./ToolsView";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

type TxFormState = {
  title: string;
  category: string;
  amount: string;
  type: TxType;
  date: string;
  paymentMethod: PaymentMethod;
  recurring: boolean;
  addToRadar: boolean;
  radarQuotas: string;
};

const emptyForm = (defaultDate: string): TxFormState => ({
  title: "",
  category: EXPENSE_CATEGORIES[0],
  amount: "",
  type: "expense",
  date: defaultDate,
  paymentMethod: "Billetera Virtual",
  recurring: false,
  addToRadar: false,
  radarQuotas: "3",
});

export default function App() {
  const [page, setPage] = useState<PageId>("Inicio");
  const [activeToolTab, setActiveToolTab] = useState<ToolTab>("simulador");
  const [transactions, setTransactions] = useState<Tx[]>(() =>
    readStore("bi-transactions", SEED_TRANSACTIONS)
  );
  const [goals, setGoals] = useState<Goal[]>(() =>
    readStore("bi-goals", SEED_GOALS)
  );
  const [budgets, setBudgets] = useState<BudgetMap>(() =>
    readStore("bi-budgets", SEED_BUDGETS)
  );
  const [installments, setInstallments] = useState<InstallmentPlan[]>(() =>
    readStore("bi-installments", SEED_INSTALLMENTS)
  );
  const [workProfile, setWorkProfile] = useState<WorkProfile>(() =>
    readStore("bi-work-profile", DEFAULT_WORK_PROFILE)
  );
  const [privacyMode, setPrivacyMode] = useState<boolean>(() =>
    readStore("bi-privacy", false)
  );
  const [simCurrency, setSimCurrency] = useState<Currency>(() =>
    readStore<Currency>("bi-sim-currency", "ARS")
  );
  const [paidCardTxIds, setPaidCardTxIds] = useState<number[]>(() =>
    readStore<number[]>("bi-paid-card-txs", SEED_PAID_CARD_TX_IDS)
  );
  const [showCurrencyModal, setShowCurrencyModal] = useState(false);
  const [convArs, setConvArs] = useState("160000");
  const [convUsd, setConvUsd] = useState("100");

  const availableMonths = useMemo(
    () => getAvailableMonths(transactions),
    [transactions]
  );

  const [selectedPeriod, setSelectedPeriod] = useState<string>(() => {
    const months = getAvailableMonths(readStore("bi-transactions", SEED_TRANSACTIONS));
    return months[0] ?? new Date().toISOString().slice(0, 7);
  });

  // Modals & UI states
  const [showForm, setShowForm] = useState(false);
  const [editingTxId, setEditingTxId] = useState<number | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [form, setForm] = useState<TxFormState>(() =>
    emptyForm(new Date().toISOString().slice(0, 10))
  );

  // Goal creation, edit, filter & contribution modal
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState<number | null>(null);
  const [goalName, setGoalName] = useState("");
  const [goalTarget, setGoalTarget] = useState("");
  const [goalSaved, setGoalSaved] = useState("0");
  const [goalCurrency, setGoalCurrency] = useState<Currency>("ARS");
  const [goalFilter, setGoalFilter] = useState<"all" | "ARS" | "USD" | "active" | "completed">("all");
  const [goalSort, setGoalSort] = useState<"progress-desc" | "target-desc" | "newest">("progress-desc");
  const [contribGoalId, setContribGoalId] = useState<number | null>(null);
  const [contribAmount, setContribAmount] = useState("");
  const [contribLogTx, setContribLogTx] = useState(true);
  const [contribMethod, setContribMethod] = useState<PaymentMethod>("Transferencia Bancaria");

  // Budgets form
  const [budgetCat, setBudgetCat] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [budgetLimit, setBudgetLimit] = useState("");

  // Simulator state
  const [simTarget, setSimTarget] = useState("1200000");
  const [simInitial, setSimInitial] = useState("200000");
  const [simMonthly, setSimMonthly] = useState("120000");
  const [simTna, setSimTna] = useState("32");

  // Movements filters
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | TxType>("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterPaymentMethod, setFilterPaymentMethod] = useState<"all" | PaymentMethod>("all");
  const [filterTag, setFilterTag] = useState<"all" | "recurring" | "ant">("all");
  const [sortBy, setSortBy] = useState<"date-desc" | "date-asc" | "amount-desc" | "amount-asc">("date-desc");

  // Insights carousel
  const [insightIndex, setInsightIndex] = useState(0);

  // Learning detail modal
  const [selectedLearnId, setSelectedLearnId] = useState<string | null>(null);

  // PWA install & offline status
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalledPwa, setIsInstalledPwa] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const standaloneMatch = window.matchMedia?.("(display-mode: standalone)").matches;
    const iosStandalone = (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    return Boolean(standaloneMatch || iosStandalone);
  });
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  // Data backup modal
  const [showDataModal, setShowDataModal] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [dataFeedback, setDataFeedback] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  // Persist to localStorage
  useEffect(() => localStorage.setItem("bi-transactions", JSON.stringify(transactions)), [transactions]);
  useEffect(() => localStorage.setItem("bi-goals", JSON.stringify(goals)), [goals]);
  useEffect(() => localStorage.setItem("bi-budgets", JSON.stringify(budgets)), [budgets]);
  useEffect(() => localStorage.setItem("bi-privacy", JSON.stringify(privacyMode)), [privacyMode]);
  useEffect(() => localStorage.setItem("bi-sim-currency", JSON.stringify(simCurrency)), [simCurrency]);
  useEffect(() => localStorage.setItem("bi-paid-card-txs", JSON.stringify(paidCardTxIds)), [paidCardTxIds]);
  useEffect(() => localStorage.setItem("bi-installments", JSON.stringify(installments)), [installments]);
  useEffect(() => localStorage.setItem("bi-work-profile", JSON.stringify(workProfile)), [workProfile]);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setIsInstalledPwa(true);
      setDeferredInstallPrompt(null);
      setShowInstallModal(false);
    };
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  async function handleInstallClick() {
    if (deferredInstallPrompt) {
      await deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setIsInstalledPwa(true);
      }
      setDeferredInstallPrompt(null);
    } else {
      setShowInstallModal(true);
    }
  }

  // Keep selectedPeriod valid if months change
  useEffect(() => {
    if (selectedPeriod !== "all" && availableMonths.length > 0 && !availableMonths.includes(selectedPeriod)) {
      setSelectedPeriod(availableMonths[0]);
    }
  }, [availableMonths, selectedPeriod]);

  const money = (ars: number) => formatMoney(ars, privacyMode, "ARS");

  function handleSimCurrencyChange(next: Currency) {
    if (next === simCurrency) return;
    const convertSimField = (raw: string) => {
      const num = Number(raw);
      if (!Number.isFinite(num) || num <= 0) return raw;
      if (next === "USD") return String(Math.max(1, Math.round(num / FIXED_USD_RATE)));
      return String(Math.round(num * FIXED_USD_RATE));
    };
    setSimTarget((prev) => convertSimField(prev));
    setSimInitial((prev) => {
      const num = Number(prev);
      if (!Number.isFinite(num) || num <= 0) return prev;
      return next === "USD"
        ? String(Math.round(num / FIXED_USD_RATE))
        : String(Math.round(num * FIXED_USD_RATE));
    });
    setSimMonthly((prev) => convertSimField(prev));
    if (next === "USD") {
      if (simTna === "32" || simTna === "40") setSimTna("6");
    } else {
      if (simTna === "4" || simTna === "6" || simTna === "8") setSimTna("32");
    }
    setSimCurrency(next);
  }

  // Period-filtered transactions
  const periodTransactions = useMemo(() => {
    const list = selectedPeriod === "all"
      ? transactions
      : transactions.filter((t) => t.date.startsWith(selectedPeriod));
    return [...list].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  }, [transactions, selectedPeriod]);

  const income = useMemo(
    () => periodTransactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0),
    [periodTransactions]
  );
  const expenses = useMemo(
    () => periodTransactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0),
    [periodTransactions]
  );
  const balance = income - expenses;
  const savingsRate = income > 0 ? Math.max(0, Math.round((balance / income) * 100)) : 0;

  const incomeGroups: Group[] = useMemo(() => {
    const grouped = periodTransactions
      .filter((t) => t.type === "income")
      .reduce<Record<string, number>>((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {});
    return Object.entries(grouped)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [periodTransactions]);

  const expenseGroups: Group[] = useMemo(() => {
    const grouped = periodTransactions
      .filter((t) => t.type === "expense")
      .reduce<Record<string, number>>((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {});
    return Object.entries(grouped)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [periodTransactions]);

  const activitySeries = useMemo(
    () => buildActivitySeries(periodTransactions, selectedPeriod),
    [periodTransactions, selectedPeriod]
  );

  // Recurring & ant expenses
  const recurringExpenses = useMemo(
    () => periodTransactions.filter((t) => t.type === "expense" && t.recurring),
    [periodTransactions]
  );
  const recurringTotal = useMemo(
    () => recurringExpenses.reduce((s, t) => s + t.amount, 0),
    [recurringExpenses]
  );

  const antExpenses = useMemo(
    () => periodTransactions.filter((t) => t.type === "expense" && t.amount <= ANT_EXPENSE_THRESHOLD),
    [periodTransactions]
  );
  const antTotal = useMemo(
    () => antExpenses.reduce((s, t) => s + t.amount, 0),
    [antExpenses]
  );

  // 50/30/20 rule breakdown
  const rule503020 = useMemo(() => {
    let needs = 0;
    let wants = 0;
    let loggedSavings = 0;
    for (const t of periodTransactions) {
      if (t.type !== "expense") continue;
      if (t.category === "Ahorro") loggedSavings += t.amount;
      else if (NEEDS_CATEGORIES.has(t.category)) needs += t.amount;
      else if (WANTS_CATEGORIES.has(t.category)) wants += t.amount;
      else wants += t.amount;
    }
    const savingsTotal = Math.max(0, balance) + loggedSavings;
    const base = income > 0 ? income : needs + wants + savingsTotal;
    const pct = (val: number) => (base > 0 ? Math.round((val / base) * 100) : 0);

    return {
      hasData: base > 0,
      needs: { amount: needs, pct: pct(needs), target: 50 },
      wants: { amount: wants, pct: pct(wants), target: 30 },
      savings: { amount: savingsTotal, pct: pct(savingsTotal), target: 20 },
    };
  }, [periodTransactions, balance, income]);

  // Budget items for current period
  const budgetItems = useMemo(() => {
    const spentByCat = expenseGroups.reduce<Record<string, number>>((acc, g) => {
      acc[g.name] = g.value;
      return acc;
    }, {});
    return Object.entries(budgets)
      .filter(([, limit]) => limit > 0)
      .map(([category, limit]) => {
        const spent = spentByCat[category] || 0;
        const pct = Math.round((spent / limit) * 100);
        const status: "ok" | "warn" | "over" = pct > 100 ? "over" : pct >= 80 ? "warn" : "ok";
        return { category, limit, spent, pct, status, remaining: limit - spent };
      })
      .sort((a, b) => b.pct - a.pct);
  }, [budgets, expenseGroups]);

  // Financial health traffic light ("¿Voy bien este mes?")
  const financialHealth = useMemo(() => {
    const overList = budgetItems.filter((b) => b.status === "over");
    const warnCount = budgetItems.filter((b) => b.status === "warn").length;
    const cardPendingArs = periodTransactions
      .filter(
        (t) =>
          t.type === "expense" &&
          t.paymentMethod === "Tarjeta de Crédito" &&
          !paidCardTxIds.includes(t.id)
      )
      .reduce((s, t) => s + t.amount, 0);

    return computeFinancialHealth({
      income,
      expenses,
      savingsRate,
      overBudgetsCount: overList.length,
      warnBudgetsCount: warnCount,
      totalBudgetsCount: budgetItems.length,
      worstBudgetName: overList[0]?.category,
      antTotal,
      cardPendingArs,
      privacyMode,
    });
  }, [budgetItems, periodTransactions, paidCardTxIds, income, expenses, savingsRate, antTotal, privacyMode]);

  // Dynamic insights carousel
  const insights: InsightItem[] = useMemo(() => {
    const list: InsightItem[] = [];

    const overBudget = budgetItems.find((b) => b.status === "over");
    const warnBudget = budgetItems.find((b) => b.status === "warn");

    if (overBudget) {
      list.push({
        badge: "ALERTA DE PRESUPUESTO",
        title: `Superaste tu tope en ${overBudget.category}`,
        text: `Llevás ${formatMoney(overBudget.spent, privacyMode, "ARS")} sobre un límite de ${formatMoney(overBudget.limit, privacyMode, "ARS")} (${overBudget.pct}%). Revisá esos consumos para reequilibrar el mes.`,
        actionLabel: "Revisar presupuestos",
        targetPage: "Presupuestos",
        tone: "warning",
      });
    } else if (warnBudget) {
      list.push({
        badge: "PRESUPUESTO AL LÍMITE",
        title: `${warnBudget.category} llegó al ${warnBudget.pct}%`,
        text: `Te quedan ${formatMoney(Math.max(0, warnBudget.remaining), privacyMode, "ARS")} disponibles antes de alcanzar el tope de ${formatMoney(warnBudget.limit, privacyMode, "ARS")}.`,
        actionLabel: "Ver presupuestos",
        targetPage: "Presupuestos",
        tone: "warning",
      });
    }

    if (expenseGroups.length > 0 && expenses > 0) {
      const top = expenseGroups[0];
      const share = Math.round((top.value / expenses) * 100);
      list.push({
        badge: "INSIGHT DE GASTOS",
        title: `${top.name} concentra el ${share}% de tus gastos`,
        text: `En ${formatMonthLabel(selectedPeriod)} gastaste ${formatMoney(top.value, privacyMode, "ARS")} en ${top.name} sobre un total de ${formatMoney(expenses, privacyMode, "ARS")}.`,
        actionLabel: "Analizar movimientos",
        targetPage: "Movimientos",
      });
    }

    if (income > 0) {
      const healthy = rule503020.savings.pct >= 20;
      list.push({
        badge: "TERMÓMETRO 50/30/20",
        title: healthy
          ? `Gran ritmo de ahorro (${rule503020.savings.pct}%)`
          : `Tu ahorro está en ${rule503020.savings.pct}% (meta 20%)`,
        text: `Distribución actual: ${rule503020.needs.pct}% necesidades, ${rule503020.wants.pct}% deseos y ${rule503020.savings.pct}% ahorro.`,
        actionLabel: "Ver diagnóstico",
        targetPage: "Presupuestos",
        tone: healthy ? "positive" : "default",
      });
    }

    if (antExpenses.length > 0) {
      list.push({
        badge: "DETECTOR HORMIGA",
        title: `${antExpenses.length} gastos chicos suman ${formatMoney(antTotal, privacyMode, "ARS")}`,
        text: `Mantenidos todo el año, estos consumos de hasta ${formatMoney(ANT_EXPENSE_THRESHOLD, privacyMode, "ARS")} equivalen a ${formatMoney(antTotal * 12, privacyMode, "ARS")} anuales.`,
        actionLabel: "Ver gastos hormiga",
        targetPage: "Movimientos",
      });
    }

    const cardMonthPending = periodTransactions
      .filter(
        (t) =>
          t.type === "expense" &&
          t.paymentMethod === "Tarjeta de Crédito" &&
          !paidCardTxIds.includes(t.id)
      )
      .reduce((s, t) => s + t.amount, 0);
    if (cardMonthPending > 0) {
      list.push({
        badge: "CONTROL DE TARJETA",
        title: `Tenés ${formatMoney(cardMonthPending, privacyMode, "ARS")} pendientes con tarjeta`,
        text: "Controlá tus consumos con Tarjeta de Crédito y simulá cuánto te cobraría el banco en intereses si no pagás a tiempo.",
        actionLabel: "Ir a Control de tarjeta",
        targetPage: "Herramientas",
        targetTab: "tarjeta",
      });
    }

    const radarPreview = computeInstallmentRadar(
      installments,
      selectedPeriod === "all" ? new Date().toISOString().slice(0, 7) : selectedPeriod,
      3
    );
    if (radarPreview.nextMonthArs > 0) {
      list.push({
        badge: "RADAR DE CUOTAS",
        title: `Tenés ${formatMoney(radarPreview.nextMonthArs, privacyMode, "ARS")} en cuotas este mes`,
        text: `Contás con ${radarPreview.activePlansCount} ${radarPreview.activePlansCount === 1 ? "compra activa" : "compras activas"} y ${formatMoney(radarPreview.totalRemainingArs, privacyMode, "ARS")} pendientes en los próximos meses.`,
        actionLabel: "Abrir Radar de cuotas",
        targetPage: "Herramientas",
        targetTab: "radar",
      });
    }

    const activeGoal = goals
      .filter((g) => g.saved < g.target)
      .sort((a, b) => (b.saved / b.target) - (a.saved / a.target))[0];
    if (activeGoal) {
      const gCur = activeGoal.currency ?? "ARS";
      const left = activeGoal.target - activeGoal.saved;
      const pct = Math.round((activeGoal.saved / activeGoal.target) * 100);
      const leftLabel = formatDisplayMoney(left, gCur, privacyMode);
      list.push({
        badge: "META MÁS CERCANA",
        title: `"${activeGoal.name}" va por el ${pct}%`,
        text: `Te faltan ${leftLabel} para completar este objetivo. Un pequeño aporte extra hoy acerca la fecha.`,
        actionLabel: "Ir a ahorros",
        targetPage: "Ahorros",
        tone: "positive",
      });
    }

    if (list.length === 0) {
      list.push({
        badge: "INSIGHT FINANCIERO",
        title: "Empezá registrando tus movimientos",
        text: "Cargá tus primeros ingresos y gastos para ver recomendaciones reales basadas en tus hábitos.",
        actionLabel: "Explorar consejos",
        targetPage: "Aprender",
      });
    }

    return list;
  }, [budgetItems, expenseGroups, expenses, income, rule503020, antExpenses.length, antTotal, periodTransactions, paidCardTxIds, goals, installments, selectedPeriod, privacyMode]);

  const currentInsight = insights[insightIndex % insights.length];

  // Filtered movements for "Movimientos" tab
  const filteredMovements = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = periodTransactions.filter((t) => {
      if (filterType !== "all" && t.type !== filterType) return false;
      if (filterCategory !== "all" && t.category !== filterCategory) return false;
      if (filterPaymentMethod !== "all" && t.paymentMethod !== filterPaymentMethod) return false;
      if (filterTag === "recurring" && !t.recurring) return false;
      if (filterTag === "ant" && !(t.type === "expense" && t.amount <= ANT_EXPENSE_THRESHOLD)) return false;
      if (
        q &&
        !t.title.toLowerCase().includes(q) &&
        !t.category.toLowerCase().includes(q) &&
        !(t.paymentMethod ?? "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
    return list.sort((a, b) => {
      if (sortBy === "date-desc") return b.date.localeCompare(a.date) || b.id - a.id;
      if (sortBy === "date-asc") return a.date.localeCompare(b.date) || a.id - b.id;
      if (sortBy === "amount-desc") return b.amount - a.amount;
      return a.amount - b.amount;
    });
  }, [periodTransactions, searchQuery, filterType, filterCategory, filterPaymentMethod, filterTag, sortBy]);

  const allCategoriesUsed = useMemo(() => {
    const set = new Set<string>([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES]);
    transactions.forEach((t) => set.add(t.category));
    return Array.from(set);
  }, [transactions]);

  // Savings hub overview & filtered goals
  const savingsOverview = useMemo(() => {
    let totalSavedArs = 0;
    let totalTargetArs = 0;
    let arsSaved = 0;
    let arsCount = 0;
    let usdSaved = 0;
    let usdCount = 0;
    let completedCount = 0;

    for (const g of goals) {
      const gCur = g.currency ?? "ARS";
      const sArs = gCur === "USD" ? convertToArs(g.saved, "USD", FIXED_USD_RATE) : g.saved;
      const tArs = gCur === "USD" ? convertToArs(g.target, "USD", FIXED_USD_RATE) : g.target;
      totalSavedArs += sArs;
      totalTargetArs += tArs;
      if (gCur === "USD") {
        usdSaved += g.saved;
        usdCount++;
      } else {
        arsSaved += g.saved;
        arsCount++;
      }
      if (g.saved >= g.target) completedCount++;
    }

    const totalRemainingArs = Math.max(0, totalTargetArs - totalSavedArs);
    const globalPct =
      totalTargetArs > 0 ? Math.min(100, Math.round((totalSavedArs / totalTargetArs) * 100)) : 0;
    const usdSavedArs = convertToArs(usdSaved, "USD", FIXED_USD_RATE);
    const arsMixPct = totalSavedArs > 0 ? Math.round((arsSaved / totalSavedArs) * 100) : 0;
    const usdMixPct = totalSavedArs > 0 ? Math.max(0, 100 - arsMixPct) : 0;

    const inProgress = goals
      .filter((g) => g.saved < g.target)
      .sort((a, b) => b.saved / Math.max(1, b.target) - a.saved / Math.max(1, a.target));
    const spotlightGoal = inProgress[0] ?? goals[0] ?? null;

    return {
      totalSavedArs,
      totalTargetArs,
      totalRemainingArs,
      globalPct,
      arsSaved,
      arsCount,
      usdSaved,
      usdSavedArs,
      usdCount,
      completedCount,
      arsMixPct,
      usdMixPct,
      spotlightGoal,
    };
  }, [goals]);

  const filteredGoals = useMemo(() => {
    const list = goals.filter((g) => {
      const gCur = g.currency ?? "ARS";
      const done = g.saved >= g.target;
      if (goalFilter === "ARS") return gCur === "ARS";
      if (goalFilter === "USD") return gCur === "USD";
      if (goalFilter === "active") return !done;
      if (goalFilter === "completed") return done;
      return true;
    });

    return [...list].sort((a, b) => {
      if (goalSort === "progress-desc") {
        const pa = a.saved / Math.max(1, a.target);
        const pb = b.saved / Math.max(1, b.target);
        return pb - pa;
      }
      if (goalSort === "target-desc") {
        const ta = (a.currency ?? "ARS") === "USD" ? convertToArs(a.target, "USD", FIXED_USD_RATE) : a.target;
        const tb = (b.currency ?? "ARS") === "USD" ? convertToArs(b.target, "USD", FIXED_USD_RATE) : b.target;
        return tb - ta;
      }
      return b.id - a.id;
    });
  }, [goals, goalFilter, goalSort]);

  // Handlers
  function openNewTxModal(defaultType: TxType = "expense", defaultPayment?: PaymentMethod) {
    const defaultDate =
      selectedPeriod !== "all"
        ? `${selectedPeriod}-${new Date().toISOString().slice(8, 10)}`
        : new Date().toISOString().slice(0, 10);
    setEditingTxId(null);
    setForm({
      ...emptyForm(defaultDate),
      type: defaultType,
      category: defaultType === "income" ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0],
      paymentMethod:
        defaultPayment ?? (defaultType === "income" ? "Transferencia Bancaria" : "Billetera Virtual"),
    });
    setShowForm(true);
  }

  function openEditTxModal(tx: Tx) {
    setEditingTxId(tx.id);
    setForm({
      title: tx.title,
      category: tx.category,
      amount: String(tx.amount),
      type: tx.type,
      date: tx.date,
      paymentMethod: tx.paymentMethod ?? "Billetera Virtual",
      recurring: Boolean(tx.recurring),
      addToRadar: false,
      radarQuotas: "3",
    });
    setShowForm(true);
  }

  function saveTransaction(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const rawAmount = Number(form.amount);
    if (!form.title.trim() || !Number.isFinite(rawAmount) || rawAmount <= 0) return;
    const amount = Math.round(rawAmount);

    if (editingTxId !== null) {
      setTransactions((prev) =>
        prev.map((t) =>
          t.id === editingTxId
            ? {
                ...t,
                title: form.title.trim(),
                category: form.category,
                amount,
                type: form.type,
                date: form.date,
                paymentMethod: form.paymentMethod,
                recurring: form.recurring,
              }
            : t
        )
      );
    } else {
      const nowId = Date.now();
      const newTx: Tx = {
        id: nowId,
        title: form.title.trim(),
        category: form.category,
        amount,
        type: form.type,
        date: form.date,
        paymentMethod: form.paymentMethod,
        recurring: form.recurring,
      };
      setTransactions((prev) => [newTx, ...prev]);
      const ym = form.date.slice(0, 7);

      if (
        form.type === "expense" &&
        form.paymentMethod === "Tarjeta de Crédito" &&
        form.addToRadar
      ) {
        const quotas = Math.max(2, Math.min(48, Math.round(Number(form.radarQuotas) || 3)));
        setInstallments((prev) => [
          {
            id: nowId + 1,
            title: form.title.trim(),
            category: form.category,
            totalAmount: amount,
            installments: quotas,
            paidInstallments: 0,
            startMonth: ym || new Date().toISOString().slice(0, 7),
          },
          ...prev,
        ]);
      }

      if (selectedPeriod !== "all" && ym && ym !== selectedPeriod) {
        setSelectedPeriod(ym);
      }
    }

    setEditingTxId(null);
    setShowForm(false);
  }

  function deleteTransaction(id: number) {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    setPaidCardTxIds((prev) => prev.filter((x) => x !== id));
  }

  function togglePaidCardTx(id: number) {
    setPaidCardTxIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function markCardTxsPaid(ids: number[], paid: boolean) {
    setPaidCardTxIds((prev) => {
      if (paid) {
        return Array.from(new Set([...prev, ...ids]));
      }
      const removeSet = new Set(ids);
      return prev.filter((x) => !removeSet.has(x));
    });
  }

  function openNewGoalModal(defaultCur: Currency = "ARS") {
    setEditingGoalId(null);
    setGoalName("");
    setGoalTarget("");
    setGoalSaved("0");
    setGoalCurrency(defaultCur);
    setShowGoalModal(true);
  }

  function openEditGoalModal(goal: Goal) {
    setEditingGoalId(goal.id);
    setGoalName(goal.name);
    setGoalTarget(String(goal.target));
    setGoalSaved(String(goal.saved));
    setGoalCurrency(goal.currency ?? "ARS");
    setShowGoalModal(true);
  }

  function saveGoal(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const rawTarget = Number(goalTarget);
    const rawSaved = Math.max(0, Number(goalSaved) || 0);
    if (!goalName.trim() || !Number.isFinite(rawTarget) || rawTarget <= 0) return;
    const target = goalCurrency === "USD" ? Math.round(rawTarget * 100) / 100 : Math.round(rawTarget);
    const saved = Math.min(
      target,
      goalCurrency === "USD" ? Math.round(rawSaved * 100) / 100 : Math.round(rawSaved)
    );

    if (editingGoalId !== null) {
      setGoals((prev) =>
        prev.map((g) =>
          g.id === editingGoalId
            ? { ...g, name: goalName.trim(), target, saved, currency: goalCurrency }
            : g
        )
      );
    } else {
      setGoals((prev) => [
        { id: Date.now(), name: goalName.trim(), target, saved, currency: goalCurrency },
        ...prev,
      ]);
    }
    setEditingGoalId(null);
    setGoalName("");
    setGoalTarget("");
    setGoalSaved("0");
    setShowGoalModal(false);
  }

  function simulateGoal(goal: Goal) {
    const gCur: Currency = goal.currency ?? "ARS";
    const remaining = Math.max(0, goal.target - goal.saved);
    const suggestedMonthly =
      remaining > 0
        ? gCur === "USD"
          ? Math.max(10, Math.round(remaining / 10))
          : Math.max(10000, Math.round(remaining / 10 / 5000) * 5000)
        : gCur === "USD"
        ? 50
        : 50000;
    setSimCurrency(gCur);
    setSimTarget(String(goal.target));
    setSimInitial(String(goal.saved));
    setSimMonthly(String(suggestedMonthly));
    setSimTna(gCur === "USD" ? "6" : "32");
    setActiveToolTab("simulador");
    setPage("Herramientas");
  }

  function openContribModal(goal: Goal) {
    setContribGoalId(goal.id);
    setContribAmount("");
    setContribLogTx(true);
    setContribMethod("Transferencia Bancaria");
  }

  function submitContribution(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (contribGoalId === null) return;
    const rawValue = Number(contribAmount);
    if (!Number.isFinite(rawValue) || rawValue <= 0) return;
    const targetGoal = goals.find((g) => g.id === contribGoalId);
    if (!targetGoal) return;
    const gCur = targetGoal.currency ?? "ARS";
    const addAmount = gCur === "USD" ? Math.round(rawValue * 100) / 100 : Math.round(rawValue);

    setGoals((prev) =>
      prev.map((g) =>
        g.id === contribGoalId ? { ...g, saved: Math.min(g.target, Math.round((g.saved + addAmount) * 100) / 100) } : g
      )
    );

    if (contribLogTx) {
      const txDate =
        selectedPeriod !== "all"
          ? `${selectedPeriod}-${new Date().toISOString().slice(8, 10)}`
          : new Date().toISOString().slice(0, 10);
      const amountArs = gCur === "USD" ? convertToArs(addAmount, "USD", FIXED_USD_RATE) : addAmount;
      setTransactions((prev) => [
        {
          id: Date.now(),
          title: `Aporte: ${targetGoal.name}${gCur === "USD" ? ` (US$ ${addAmount})` : ""}`,
          category: "Ahorro",
          amount: amountArs,
          type: "expense",
          date: txDate,
          paymentMethod: contribMethod,
        },
        ...prev,
      ]);
    }

    setContribGoalId(null);
    setContribAmount("");
  }

  function addInstallmentPlan(plan: Omit<InstallmentPlan, "id">) {
    setInstallments((prev) => [{ ...plan, id: Date.now() }, ...prev]);
  }

  function markInstallmentPaid(id: number) {
    setInstallments((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, paidInstallments: Math.min(p.installments, p.paidInstallments + 1) } : p
      )
    );
  }

  function deleteInstallmentPlan(id: number) {
    setInstallments((prev) => prev.filter((p) => p.id !== id));
  }

  function logExpenseFromVaquita(payload: {
    title: string;
    amountArs: number;
    category: string;
    paymentMethod: PaymentMethod;
  }) {
    const txDate =
      selectedPeriod !== "all"
        ? `${selectedPeriod}-${new Date().toISOString().slice(8, 10)}`
        : new Date().toISOString().slice(0, 10);
    setTransactions((prev) => [
      {
        id: Date.now(),
        title: payload.title,
        category: payload.category,
        amount: payload.amountArs,
        type: "expense",
        date: txDate,
        paymentMethod: payload.paymentMethod,
      },
      ...prev,
    ]);
  }

  function saveBudget(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const rawLimit = Number(budgetLimit);
    if (!budgetCat || !Number.isFinite(rawLimit) || rawLimit <= 0) return;
    const limit = Math.round(rawLimit);
    setBudgets((prev) => ({ ...prev, [budgetCat]: limit }));
    setBudgetLimit("");
  }

  function removeBudget(category: string) {
    setBudgets((prev) => {
      const next = { ...prev };
      delete next[category];
      return next;
    });
  }

  function handleExportCsv() {
    downloadFile(buildCsv(transactions, FIXED_USD_RATE), `bille-movimientos-${new Date().toISOString().slice(0, 10)}.csv`, "text/csv;charset=utf-8");
    setDataFeedback("CSV exportado correctamente. Podés abrirlo en Excel o Google Sheets.");
  }

  function handleExportJson() {
    const payload = {
      version: 6,
      exportedAt: new Date().toISOString(),
      simCurrency,
      usdRate: FIXED_USD_RATE,
      transactions,
      goals,
      budgets,
      installments,
      paidCardTxIds,
      workProfile,
    };
    downloadFile(JSON.stringify(payload, null, 2), `bille-respaldo-${new Date().toISOString().slice(0, 10)}.json`, "application/json");
    setDataFeedback("Copia de seguridad JSON descargada.");
  }

  function handleImportJson(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as {
          transactions?: Tx[];
          goals?: Goal[];
          budgets?: BudgetMap;
          installments?: InstallmentPlan[];
          paidCardTxIds?: number[];
          workProfile?: WorkProfile;
          simCurrency?: Currency;
        };
        if (!Array.isArray(parsed.transactions)) {
          setDataFeedback("El archivo no tiene un formato de respaldo BILLE válido.");
          return;
        }
        setTransactions(parsed.transactions);
        if (Array.isArray(parsed.goals)) setGoals(parsed.goals);
        if (parsed.budgets && typeof parsed.budgets === "object") setBudgets(parsed.budgets);
        if (parsed.simCurrency === "ARS" || parsed.simCurrency === "USD") setSimCurrency(parsed.simCurrency);
        if (Array.isArray(parsed.paidCardTxIds)) setPaidCardTxIds(parsed.paidCardTxIds);
        if (Array.isArray(parsed.installments)) setInstallments(parsed.installments);
        if (parsed.workProfile && typeof parsed.workProfile.monthlyIncomeArs === "number") {
          setWorkProfile(parsed.workProfile);
        }
        const months = getAvailableMonths(parsed.transactions);
        setSelectedPeriod(months[0] ?? "all");
        setDataFeedback(`Respaldo importado: ${parsed.transactions.length} movimientos cargados.`);
      } catch {
        setDataFeedback("No se pudo leer el archivo JSON. Verificá que no esté dañado.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function handleStartFresh() {
    setTransactions([]);
    setGoals([]);
    setBudgets({});
    setInstallments([]);
    setPaidCardTxIds([]);
    setWorkProfile({ monthlyIncomeArs: 0, weeklyHours: 40 });
    setSelectedPeriod("all");
    setConfirmReset(false);
    setDataFeedback("Cuenta reiniciada en blanco. Ya podés cargar tus propios datos.");
  }

  function handleRestoreDemo() {
    setTransactions(SEED_TRANSACTIONS);
    setGoals(SEED_GOALS);
    setBudgets(SEED_BUDGETS);
    setInstallments(SEED_INSTALLMENTS);
    setPaidCardTxIds(SEED_PAID_CARD_TX_IDS);
    setWorkProfile(DEFAULT_WORK_PROFILE);
    setSelectedPeriod("2026-12");
    setConfirmReset(false);
    setDataFeedback("Datos de demostración restaurados.");
  }

  function navigateFromLearnCta(cta: { page: PageId; tab?: ToolTab; setSimCurrency?: Currency }) {
    setSelectedLearnId(null);
    if (cta.setSimCurrency) {
      handleSimCurrencyChange(cta.setSimCurrency);
    }
    if (cta.tab) {
      setActiveToolTab(cta.tab);
    }
    setPage(cta.page);
  }

  const nav: { name: PageId; icon: typeof LayoutDashboard }[] = [
    { name: "Inicio", icon: LayoutDashboard },
    { name: "Movimientos", icon: ArrowLeftRight },
    { name: "Presupuestos", icon: SlidersHorizontal },
    { name: "Ahorros", icon: Target },
    { name: "Herramientas", icon: Wrench },
    { name: "Aprender", icon: BookOpen },
  ];

  const activeContribGoal = goals.find((g) => g.id === contribGoalId) ?? null;
  const activeLearnIndex = selectedLearnId
    ? LEARN_TOPICS.findIndex((t) => t.id === selectedLearnId)
    : -1;
  const activeLearnTopic: LearnTopic | null =
    activeLearnIndex >= 0 ? LEARN_TOPICS[activeLearnIndex] : null;

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <img src="./bille-stonks-mark.png" alt="Mascota de BILLE: asesor financiero stonks" />
          </div>
          <div className="brand-copy">
            <strong>BILLE</strong>
            <small>TU PLATA, TUS DECISIONES</small>
          </div>
          <button className="mobile-close" onClick={() => setMobileOpen(false)} aria-label="Cerrar menú">
            <X />
          </button>
        </div>

        <div className="workspace-label">MENÚ PRINCIPAL</div>
        <nav>
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                className={`nav-item ${page === item.name ? "selected" : ""}`}
                onClick={() => {
                  setPage(item.name);
                  setMobileOpen(false);
                }}
              >
                <Icon size={18} />
                <span>{item.name}</span>
                {page === item.name && <i />}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon"><Lightbulb size={18} /></div>
            <strong>Un paso a la vez</strong>
            <p>Pequeños hábitos pueden generar grandes cambios.</p>
          </div>
          <div className="sidebar-tools">
            {!isInstalledPwa && (
              <button
                className="sidebar-data-btn install-highlight"
                onClick={() => {
                  setMobileOpen(false);
                  void handleInstallClick();
                }}
              >
                <Smartphone size={14} />
                <span>Instalar app (PWA)</span>
              </button>
            )}
            <button
              className="sidebar-data-btn"
              onClick={() => {
                setDataFeedback(null);
                setConfirmReset(false);
                setShowDataModal(true);
                setMobileOpen(false);
              }}
            >
              <Database size={14} />
              <span>Respaldo y datos</span>
            </button>
          </div>
          <div className="profile">
            <div className="avatar">U</div>
            <div>
              <strong>Usuario demo</strong>
              <small>Plan personal</small>
            </div>
            <span className="online-dot" />
          </div>
        </div>
      </aside>

      <main className="main-area">
        <div className="ambient-glow" aria-hidden="true">
          <span className="ambient-orb orb-purple" />
          <span className="ambient-orb orb-green" />
        </div>
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Abrir menú">
            <Menu />
          </button>
          <div className="breadcrumb">
            Tu espacio BILLE <span>/</span> <strong>{page}</strong>
          </div>
          <div className="top-actions">
            {!isOnline && (
              <span className="offline-pill" title="Sin conexión a internet. Tus cambios se guardan igual en este dispositivo.">
                <WifiOff size={12} />
                <span>Offline</span>
              </span>
            )}
            <span className="date-label">{formatMonthLabel(selectedPeriod, true)}</span>
            <button
              className={`top-icon-btn ${privacyMode ? "active" : ""}`}
              onClick={() => setPrivacyMode((p) => !p)}
              title={privacyMode ? "Mostrar importes" : "Ocultar importes (modo privacidad)"}
              aria-label={privacyMode ? "Mostrar importes" : "Ocultar importes"}
            >
              {privacyMode ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
            <button
              className="top-icon-btn"
              onClick={() => {
                setDataFeedback(null);
                setConfirmReset(false);
                setShowDataModal(true);
              }}
              title="Respaldo, CSV y reinicio"
              aria-label="Respaldo y datos"
            >
              <Download size={15} />
            </button>
            {!isInstalledPwa && (
              <button
                className="top-icon-btn install-icon-btn"
                onClick={() => void handleInstallClick()}
                title="Instalar BILLE como app en tu dispositivo"
                aria-label="Instalar aplicación"
              >
                <Smartphone size={15} />
              </button>
            )}
            <div className="top-avatar">U</div>
          </div>
        </header>

        <div className="content page-stage" key={page}>
          {page === "Inicio" && (
            <>
              <div className="page-heading">
                <div>
                  <div className="eyebrow">TU BIENESTAR FINANCIERO</div>
                  <h1>¡Hola! Hagamos que tu plata crezca. <span>✦</span></h1>
                  <p>Mirá cómo viene tu economía y qué podés mejorar.</p>
                </div>
                <button className="primary-btn" onClick={() => openNewTxModal("expense")}>
                  <Plus size={17} /> Nuevo movimiento
                </button>
              </div>

              <section className="stats-grid">
                <Stat
                  icon={<Wallet />}
                  label="Plata disponible"
                  help="Es lo que te queda después de restar tus gastos a tus ingresos."
                  value={money(balance)}
                  note={
                    balance > 0
                      ? "Te sobra plata en este período"
                      : balance < 0
                      ? "Gastaste más de lo que entró"
                      : "Ingresos y gastos empatados"
                  }
                  tone="purple"
                />
                <Stat
                  icon={<TrendingUp />}
                  label="Plata que entró"
                  help="Suma de todos tus ingresos registrados (sueldo, extras, inversiones)."
                  value={money(income)}
                  note={formatMonthLabel(selectedPeriod)}
                  tone="green"
                />
                <Stat
                  icon={<TrendingDown />}
                  label="Plata que salió"
                  help="Suma de todos los gastos que registraste en el período elegido."
                  value={money(expenses)}
                  note={formatMonthLabel(selectedPeriod)}
                  tone="orange"
                />
                <Stat
                  icon={<PiggyBank />}
                  label="Cuánto ahorrás"
                  help="Porcentaje de tus ingresos que no gastaste. Como referencia, guardar 20% o más es un gran objetivo."
                  value={privacyMode ? "••%" : `${savingsRate}%`}
                  note={
                    privacyMode
                      ? "Sobre tus ingresos"
                      : income > 0
                      ? `De cada $100 que entran, guardás $${savingsRate}`
                      : "Cargá ingresos para calcularlo"
                  }
                  tone="blue"
                />
              </section>

              {/* Semáforo de salud financiera ("¿Voy bien este mes?") */}
              <section className={`panel health-traffic-card state-${financialHealth.light}`}>
                <div className="health-left">
                  <div className="traffic-light-box" aria-label={`Semáforo en estado ${financialHealth.statusLabel}`}>
                    <span className={`tl-bulb red ${financialHealth.light === "red" ? "on" : ""}`} />
                    <span className={`tl-bulb yellow ${financialHealth.light === "yellow" ? "on" : ""}`} />
                    <span className={`tl-bulb green ${financialHealth.light === "green" ? "on" : ""}`} />
                  </div>
                  <div className="health-copy">
                    <div className="health-top-row">
                      <span className="health-eyebrow title-with-help">
                        SEMÁFORO FINANCIERO · ¿VOY BIEN ESTE MES?
                        <HelpTip text="Resume tu mes en 1 puntaje (0 a 100) combinando tu ritmo de ahorro, tus topes de gasto, tus gastos hormiga y tu saldo pendiente de tarjeta." />
                      </span>
                      <span className={`health-status-pill ${financialHealth.light}`}>
                        {financialHealth.statusLabel}
                        {financialHealth.light !== "empty" && (
                          <strong> · {privacyMode ? "••" : financialHealth.score}/100</strong>
                        )}
                      </span>
                    </div>
                    <h2>{financialHealth.headline}</h2>
                    <p>{financialHealth.summary}</p>
                    {financialHealth.pillars.length > 0 && (
                      <div className="health-pillars">
                        {financialHealth.pillars.map((p) => (
                          <div className="health-pillar-chip" key={p.id}>
                            <i className={`hp-dot ${p.status}`} />
                            <strong>{p.label}:</strong>
                            <span>{p.detail}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="health-action-box">
                  <span className="health-action-label">TU ACCIÓN DE ESTA SEMANA</span>
                  <p>{financialHealth.action.text}</p>
                  <button
                    type="button"
                    className="primary-btn health-action-btn"
                    onClick={() => {
                      if (financialHealth.action.targetTab) {
                        setActiveToolTab(financialHealth.action.targetTab);
                      }
                      setPage(financialHealth.action.targetPage);
                    }}
                  >
                    {financialHealth.action.buttonLabel} <ArrowUpRight size={14} />
                  </button>
                </div>
              </section>

              <section className="dashboard-grid">
                <div className="panel chart-panel">
                  <div className="panel-head">
                    <div>
                      <h2 className="title-with-help">
                        Actividad financiera
                        <HelpTip text="Muestra qué días (o meses) te entró más plata y cuándo gastaste más. Cuando la línea verde está arriba, ese día te fue a favor." />
                      </h2>
                      <p>Pasá el mouse por la línea para ver cuánto entró y salió cada día</p>
                    </div>
                    <select
                      className="period-select"
                      value={selectedPeriod}
                      onChange={(e) => setSelectedPeriod(e.target.value)}
                      aria-label="Filtrar período"
                    >
                      {availableMonths.map((m) => (
                        <option key={m} value={m}>{formatMonthLabel(m)}</option>
                      ))}
                      <option value="all">Todo el historial</option>
                    </select>
                  </div>
                  <div className="legend">
                    <span><i className="legend-income" />Plata que entró</span>
                    <span><i className="legend-expense" />Plata que salió</span>
                  </div>
                  {activitySeries.length > 0 ? (
                    <div className="chart-wrap">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={activitySeries} margin={{ top: 10, right: 8, left: 2, bottom: 0 }}>
                          <defs>
                            <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#39D98A" stopOpacity={0.22} />
                              <stop offset="100%" stopColor="#39D98A" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.2} />
                              <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#292b38" vertical={false} />
                          <XAxis dataKey="label" tick={{ fill: "#85879a", fontSize: 10 }} axisLine={false} tickLine={false} />
                          <YAxis
                            width={68}
                            tick={{ fill: "#85879a", fontSize: 10 }}
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={(v: number) => formatAxisMoney(v, privacyMode, "ARS")}
                          />
                          <Tooltip content={<ActivityTooltip privacyMode={privacyMode} />} />
                          <Area type="monotone" dataKey="ingresos" name="Ingresos" stroke="#39D98A" fill="url(#incomeFill)" strokeWidth={2.5} />
                          <Area type="monotone" dataKey="gastos" name="Gastos" stroke="#8B5CF6" fill="url(#expenseFill)" strokeWidth={2.5} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <Empty text="No hay movimientos registrados en este período." />
                  )}
                </div>

                <DistributionPanel
                  title="De dónde viene tu plata"
                  subtitle="Pasá el cursor por cada color para ver el detalle"
                  groups={incomeGroups}
                  total={income}
                  totalLabel="Total ingresos"
                  emptyText="Todavía no hay ingresos registrados."
                  palette={PALETTE}
                  privacyMode={privacyMode}
                />

                <DistributionPanel
                  title="En qué gastás"
                  subtitle="Pasá el cursor por cada color para ver el detalle"
                  groups={expenseGroups}
                  total={expenses}
                  totalLabel="Total gastos"
                  emptyText="Todavía no hay gastos registrados."
                  palette={PALETTE}
                  privacyMode={privacyMode}
                />
              </section>

              <section className="lower-grid">
                <div className="panel transactions-panel">
                  <div className="panel-head">
                    <div>
                      <h2>Últimos movimientos</h2>
                      <p>Tu actividad más reciente en {formatMonthLabel(selectedPeriod).toLowerCase()}</p>
                    </div>
                    <button className="text-btn" onClick={() => setPage("Movimientos")}>
                      Ver todos <ArrowUpRight size={14} />
                    </button>
                  </div>
                  <Transactions
                    items={periodTransactions.slice(0, 5)}
                    onEdit={openEditTxModal}
                    onDelete={deleteTransaction}
                    privacyMode={privacyMode}
                  />
                </div>

                <div className={`insight-card ${currentInsight.tone ?? "default"}`}>
                  <div className="insight-head-row">
                    <div className="insight-top">
                      <div className="sparkle">
                        {currentInsight.tone === "warning" ? <AlertTriangle size={16} /> : <Sparkles size={16} />}
                      </div>
                      <span>{currentInsight.badge}</span>
                    </div>
                    {insights.length > 1 && (
                      <div className="insight-pager">
                        <button
                          type="button"
                          onClick={() => setInsightIndex((i) => (i - 1 + insights.length) % insights.length)}
                          aria-label="Insight anterior"
                        >
                          <ChevronLeft size={14} />
                        </button>
                        <span>{(insightIndex % insights.length) + 1}/{insights.length}</span>
                        <button
                          type="button"
                          onClick={() => setInsightIndex((i) => (i + 1) % insights.length)}
                          aria-label="Siguiente insight"
                        >
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="insight-slide" key={`${selectedPeriod}-${insightIndex}`}>
                    <h3>{currentInsight.title}</h3>
                    <p>{currentInsight.text}</p>
                  </div>
                  <button
                    className="insight-cta"
                    onClick={() => {
                      if (currentInsight.targetTab) setActiveToolTab(currentInsight.targetTab);
                      setPage(currentInsight.targetPage);
                    }}
                  >
                    {currentInsight.actionLabel} <ArrowUpRight size={14} />
                  </button>
                </div>
              </section>

              <section className="wellness-grid">
                <div className="panel">
                  <div className="panel-head">
                    <div>
                      <h2 className="title-with-help">
                        Termómetro 50 / 30 / 20
                        <HelpTip text="Guía simple: de cada $100 que ganás, la idea es usar hasta $50 en lo básico, hasta $30 en gustos y guardar al menos $20." />
                      </h2>
                      <p>La marquita blanca en cada barra indica el límite recomendado</p>
                    </div>
                    <button className="text-btn" onClick={() => setPage("Presupuestos")}>
                      Ver detalle <ArrowUpRight size={14} />
                    </button>
                  </div>
                  <Rule503020Bars data={rule503020} privacyMode={privacyMode} compact />
                </div>

                <div className="panel">
                  <div className="panel-head">
                    <div>
                      <h2 className="title-with-help">
                        Topes de gasto
                        <HelpTip text="Son límites que elegís vos para no pasarte en una categoría (por ejemplo, salidas o comida). Verde = bien, amarillo = ojo, rojo = te pasaste." />
                      </h2>
                      <p>Cuánto llevás gastado respecto al máximo que te pusiste</p>
                    </div>
                    <button className="text-btn" onClick={() => setPage("Presupuestos")}>
                      Configurar <ArrowUpRight size={14} />
                    </button>
                  </div>
                  {budgetItems.length > 0 ? (
                    <div className="mini-budgets">
                      {budgetItems.slice(0, 3).map((b) => (
                        <div className="mini-budget-row" key={b.category}>
                          <div className="mini-budget-top">
                            <strong>{b.category}</strong>
                            <span className={`budget-badge ${b.status}`}>
                              {privacyMode ? "••%" : `${b.pct}%`}
                            </span>
                          </div>
                          <div className="progress">
                            <i className={`bar-${b.status}`} style={{ width: `${Math.min(100, b.pct)}%` }} />
                          </div>
                          <small className="muted">
                            {money(b.spent)} de {money(b.limit)}
                          </small>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <Empty text="Definí topes por categoría en Presupuestos para recibir alertas." />
                  )}
                </div>
              </section>
            </>
          )}

          {page === "Movimientos" && (
            <>
              <div className="page-heading">
                <div>
                  <div className="eyebrow">REGISTRO PERSONAL</div>
                  <h1>Mis movimientos</h1>
                  <p>Buscá, filtrá, editá y detectá gastos fijos u hormiga.</p>
                </div>
                <div className="heading-actions">
                  <button className="secondary-btn" onClick={handleExportCsv}>
                    <Download size={15} /> Exportar CSV
                  </button>
                  <button className="primary-btn" onClick={() => openNewTxModal("expense")}>
                    <Plus size={17} /> Agregar movimiento
                  </button>
                </div>
              </div>

              <section className="detector-grid">
                <div className="panel detector-card">
                  <div className="detector-icon purple"><Repeat size={16} /></div>
                  <div>
                    <span className="stat-label title-with-help">
                      Gastos fijos del mes
                      <HelpTip text="Son los gastos que se repiten todos los meses (alquiler, internet, transporte, suscripciones). Te muestran qué parte de tu plata ya está comprometida." />
                    </span>
                    <strong className="detector-val">{money(recurringTotal)}</strong>
                    <small className="muted">
                      {recurringExpenses.length} {recurringExpenses.length === 1 ? "gasto fijo" : "gastos fijos"}
                      {income > 0 && !privacyMode
                        ? ` · Ocupan el ${Math.round((recurringTotal / income) * 100)}% de tus ingresos`
                        : ` en ${formatMonthLabel(selectedPeriod).toLowerCase()}`}
                    </small>
                  </div>
                </div>
                <div className="panel detector-card">
                  <div className="detector-icon orange"><Flame size={16} /></div>
                  <div>
                    <span className="stat-label title-with-help">
                      Gastos hormiga (hasta {formatMoney(ANT_EXPENSE_THRESHOLD, false, "ARS")})
                      <HelpTip text="Son consumos chiquitos (café, kiosco, apps) que solos parecen poco, pero sumados todo el año mueven mucha plata." />
                    </span>
                    <strong className="detector-val">{money(antTotal)}</strong>
                    <small className="muted">
                      {antExpenses.length} {antExpenses.length === 1 ? "consumo chico" : "consumos chicos"} · Si repetís esto cada mes, en 1 año son <strong>{money(antTotal * 12)}</strong>
                    </small>
                  </div>
                </div>
              </section>

              <div className="panel full-panel">
                <div className="filter-bar">
                  <div className="search-input">
                    <Search size={14} />
                    <input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar por descripción o categoría..."
                    />
                  </div>
                  <select value={selectedPeriod} onChange={(e) => setSelectedPeriod(e.target.value)} aria-label="Período">
                    {availableMonths.map((m) => (
                      <option key={m} value={m}>{formatMonthLabel(m)}</option>
                    ))}
                    <option value="all">Todo el historial</option>
                  </select>
                  <select value={filterType} onChange={(e) => setFilterType(e.target.value as "all" | TxType)} aria-label="Tipo">
                    <option value="all">Todos los tipos</option>
                    <option value="expense">Solo gastos</option>
                    <option value="income">Solo ingresos</option>
                  </select>
                  <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} aria-label="Categoría">
                    <option value="all">Todas las categorías</option>
                    {allCategoriesUsed.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <select
                    value={filterPaymentMethod}
                    onChange={(e) => setFilterPaymentMethod(e.target.value as "all" | PaymentMethod)}
                    aria-label="Método de pago"
                  >
                    <option value="all">Todos los métodos</option>
                    {PAYMENT_METHODS.map((pm) => (
                      <option key={pm} value={pm}>{pm}</option>
                    ))}
                  </select>
                  <select value={filterTag} onChange={(e) => setFilterTag(e.target.value as "all" | "recurring" | "ant")} aria-label="Etiqueta">
                    <option value="all">Todas las etiquetas</option>
                    <option value="recurring">Solo fijos / recurrentes</option>
                    <option value="ant">Solo gastos hormiga</option>
                  </select>
                  <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)} aria-label="Ordenar por">
                    <option value="date-desc">Más recientes</option>
                    <option value="date-asc">Más antiguos</option>
                    <option value="amount-desc">Mayor importe</option>
                    <option value="amount-asc">Menor importe</option>
                  </select>
                </div>

                <div className="panel-head" style={{ marginTop: 14 }}>
                  <div>
                    <h2>Resultados</h2>
                    <p>{filteredMovements.length} de {periodTransactions.length} movimientos en {formatMonthLabel(selectedPeriod).toLowerCase()}</p>
                  </div>
                  {(searchQuery || filterType !== "all" || filterCategory !== "all" || filterPaymentMethod !== "all" || filterTag !== "all") && (
                    <button
                      className="text-btn"
                      onClick={() => {
                        setSearchQuery("");
                        setFilterType("all");
                        setFilterCategory("all");
                        setFilterPaymentMethod("all");
                        setFilterTag("all");
                      }}
                    >
                      Limpiar filtros
                    </button>
                  )}
                </div>

                <Transactions
                  items={filteredMovements}
                  onEdit={openEditTxModal}
                  onDelete={deleteTransaction}
                  privacyMode={privacyMode}
                />
              </div>
            </>
          )}

          {page === "Presupuestos" && (
            <>
              <div className="page-heading">
                <div>
                  <div className="eyebrow">CONTROL INTELIGENTE</div>
                  <h1>Presupuestos y regla 50/30/20</h1>
                  <p>Poné topes claros por categoría y mirá el equilibrio de tus finanzas.</p>
                </div>
                <select
                  className="period-select big"
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(e.target.value)}
                  aria-label="Período de presupuestos"
                >
                  {availableMonths.map((m) => (
                    <option key={m} value={m}>{formatMonthLabel(m)}</option>
                  ))}
                  <option value="all">Todo el historial</option>
                </select>
              </div>

              <div className="panel rule-panel">
                <div className="panel-head">
                  <div>
                    <h2 className="title-with-help">
                      Diagnóstico 50 / 30 / 20 en vivo
                      <HelpTip text="Una regla simple para organizarte: usar hasta el 50% de tus ingresos en lo indispensable, hasta el 30% en gustos y guardar al menos el 20%." />
                    </h2>
                    <p>
                      De cada $100 que ganás, la guía sugiere: hasta $50 en lo básico, hasta $30 en gustos y al menos $20 de ahorro. La línea blanca marca esa referencia.
                    </p>
                  </div>
                </div>
                <Rule503020Bars data={rule503020} privacyMode={privacyMode} />
              </div>

              <div className="goal-layout" style={{ marginTop: 16 }}>
                <div className="panel goal-form">
                  <h2>Definir tope mensual</h2>
                  <p className="muted">Elegí una categoría de gasto y su límite mensual.</p>
                  <form onSubmit={saveBudget}>
                    <label>
                      Categoría
                      <select value={budgetCat} onChange={(e) => setBudgetCat(e.target.value)}>
                        {EXPENSE_CATEGORIES.filter((c) => c !== "Ahorro").map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Tope mensual ($ARS)
                      <input
                        type="number"
                        min="1"
                        value={budgetLimit}
                        onChange={(e) => setBudgetLimit(e.target.value)}
                        placeholder={budgets[budgetCat] ? String(budgets[budgetCat]) : "100000"}
                        required
                      />
                    </label>
                    <button className="primary-btn wide">
                      <Plus size={16} /> {budgets[budgetCat] ? "Actualizar tope" : "Guardar tope"}
                    </button>
                  </form>
                </div>

                <div className="goals-list">
                  {budgetItems.length > 0 ? (
                    budgetItems.map((b) => (
                      <div className="panel goal-card" key={b.category}>
                        <div className="goal-card-head">
                          <span className={`budget-badge ${b.status}`}>
                            {b.status === "over"
                              ? "Excedido"
                              : b.status === "warn"
                              ? "Cerca del límite"
                              : "En rango"}
                          </span>
                          <button className="icon-btn" onClick={() => removeBudget(b.category)} title="Eliminar tope">
                            <Trash2 size={15} />
                          </button>
                        </div>
                        <h3>{b.category}</h3>
                        <div className="goal-numbers">
                          <strong>{money(b.spent)}</strong>
                          <span>de {money(b.limit)}</span>
                        </div>
                        <div className="progress">
                          <i className={`bar-${b.status}`} style={{ width: `${Math.min(100, b.pct)}%` }} />
                        </div>
                        <div className="goal-foot">
                          <span>{privacyMode ? "••%" : `${b.pct}%`} usado</span>
                          <span className={b.remaining < 0 ? "text-danger" : ""}>
                            {b.remaining >= 0
                              ? `Disponible: ${money(b.remaining)}`
                              : `Excedido en ${money(Math.abs(b.remaining))}`}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="panel" style={{ gridColumn: "1 / -1" }}>
                      <Empty text="Todavía no configuraste topes de gasto. Creá uno desde el panel izquierdo." />
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {page === "Ahorros" && (
            <>
              <div className="page-heading">
                <div>
                  <div className="eyebrow">PLANIFICÁ TU FUTURO</div>
                  <h1>Objetivos de ahorro</h1>
                  <p>Visualizá tu ahorro consolidado en Pesos y Dólares ($1.600 ARS) y acelerá cada meta.</p>
                </div>
                <div className="heading-actions">
                  <button
                    type="button"
                    className="secondary-btn savings-conv-btn"
                    onClick={() => setShowCurrencyModal(true)}
                  >
                    <DollarSign size={15} />
                    <span>Conversor · 1 USD = ${FIXED_USD_RATE.toLocaleString("es-AR")}</span>
                  </button>
                  <button
                    type="button"
                    className="primary-btn"
                    onClick={() => openNewGoalModal("ARS")}
                  >
                    <Plus size={16} /> Nuevo objetivo
                  </button>
                </div>
              </div>

              {/* 4 KPIs de Ahorro a ancho completo */}
              <section className="stats-grid">
                <Stat
                  icon={<PiggyBank />}
                  label="Total ahorrado"
                  help="Suma de todas tus metas en pesos y dólares convertidos a la cotización fija de $1.600 ARS."
                  value={money(savingsOverview.totalSavedArs)}
                  note={`≈ ${formatDisplayMoney(convertFromArs(savingsOverview.totalSavedArs, "USD", FIXED_USD_RATE), "USD", privacyMode)} consolidados`}
                  tone="purple"
                />
                <Stat
                  icon={<Wallet />}
                  label="Ahorrado en $ARS"
                  help="Total guardado en tus metas en pesos argentinos."
                  value={formatDisplayMoney(savingsOverview.arsSaved, "ARS", privacyMode)}
                  note={`${savingsOverview.arsCount} ${savingsOverview.arsCount === 1 ? "meta en pesos" : "metas en pesos"}`}
                  tone="blue"
                />
                <Stat
                  icon={<DollarSign />}
                  label="Ahorrado en $USD"
                  help="Total guardado en tus metas en dólares reales."
                  value={formatDisplayMoney(savingsOverview.usdSaved, "USD", privacyMode)}
                  note={`${savingsOverview.usdCount} ${savingsOverview.usdCount === 1 ? "meta" : "metas"} · ≈ ${money(savingsOverview.usdSavedArs)}`}
                  tone="green"
                />
                <Stat
                  icon={<Target />}
                  label="Avance global"
                  help="Porcentaje promedio completado sumando el valor de todos tus objetivos."
                  value={privacyMode ? "••%" : `${savingsOverview.globalPct}%`}
                  note={
                    goals.length > 0
                      ? `${savingsOverview.completedCount} de ${goals.length} ${goals.length === 1 ? "meta lograda" : "metas logradas"}`
                      : "Creá tu primera meta"
                  }
                  tone="orange"
                />
              </section>

              {/* Panorama visual de ahorros: Distribución + Meta destacada */}
              {goals.length > 0 && (
                <section className="savings-overview-grid">
                  <div className="panel savings-mix-panel">
                    <div className="panel-head">
                      <div>
                        <h2 className="title-with-help">
                          Panorama de tus ahorros
                          <HelpTip text="Muestra cuánto llevás juntado respecto al total de tus objetivos y cómo se reparte tu ahorro entre Pesos y Dólares." />
                        </h2>
                        <p>
                          Te faltan <strong>{money(savingsOverview.totalRemainingArs)}</strong> para completar todas tus metas activas
                        </p>
                      </div>
                      <span className="savings-global-pill">
                        {privacyMode ? "••%" : `${savingsOverview.globalPct}%`} global
                      </span>
                    </div>

                    <div className="savings-global-track">
                      <div className="savings-global-nums">
                        <span>Guardado: <strong>{money(savingsOverview.totalSavedArs)}</strong></span>
                        <span>Objetivo total: <strong>{money(savingsOverview.totalTargetArs)}</strong></span>
                      </div>
                      <div className="progress progress-tall">
                        <i style={{ width: `${savingsOverview.globalPct}%` }} />
                      </div>
                    </div>

                    <div className="savings-mix-section">
                      <div className="savings-mix-head">
                        <span>Composición por moneda</span>
                        <small className="muted">Cotización fija: $1.600 ARS</small>
                      </div>
                      <div className="sim-split-bar" style={{ height: 10 }}>
                        {savingsOverview.totalSavedArs > 0 ? (
                          <>
                            <span className="split-own" style={{ width: `${savingsOverview.arsMixPct}%` }} />
                            <span className="split-interest" style={{ width: `${savingsOverview.usdMixPct}%` }} />
                          </>
                        ) : (
                          <span className="split-own" style={{ width: "0%" }} />
                        )}
                      </div>
                      <div className="sim-split-legend">
                        <span>
                          <i className="dot-own" />
                          En $ARS:{" "}
                          <strong>
                            {formatDisplayMoney(savingsOverview.arsSaved, "ARS", privacyMode)}
                          </strong>{" "}
                          ({privacyMode ? "••%" : `${savingsOverview.arsMixPct}%`})
                        </span>
                        <span>
                          <i className="dot-interest" />
                          En $USD:{" "}
                          <strong className="text-green">
                            {formatDisplayMoney(savingsOverview.usdSaved, "USD", privacyMode)}
                          </strong>{" "}
                          ({privacyMode ? "••%" : `${savingsOverview.usdMixPct}%`})
                        </span>
                      </div>
                    </div>
                  </div>

                  {savingsOverview.spotlightGoal && (() => {
                    const sg = savingsOverview.spotlightGoal;
                    const sgCur: Currency = sg.currency ?? "ARS";
                    const sgPct = Math.min(100, Math.round((sg.saved / Math.max(1, sg.target)) * 100));
                    const sgRem = Math.max(0, sg.target - sg.saved);
                    const sgDone = sg.saved >= sg.target;
                    return (
                      <div className="panel savings-spotlight-panel">
                        <div className="savings-spot-badge">
                          <Sparkles size={13} />
                          <span>{sgDone ? "META COMPLETADA" : "MÁS CERCA DE CUMPLIRSE"}</span>
                        </div>
                        <div className="savings-spot-body">
                          <GoalRing pct={sgPct} tone={sgCur === "USD" ? "green" : "purple"} size={88} />
                          <div className="savings-spot-info">
                            <span className={`goal-cur-pill ${sgCur === "USD" ? "usd" : "ars"}`}>
                              {sgCur === "USD" ? "Meta en $USD" : "Meta en $ARS"}
                            </span>
                            <h3>{sg.name}</h3>
                            <div className="savings-spot-amounts">
                              <strong>{formatDisplayMoney(sg.saved, sgCur, privacyMode)}</strong>
                              <span>de {formatDisplayMoney(sg.target, sgCur, privacyMode)}</span>
                            </div>
                            <small className="muted">
                              {sgDone
                                ? "¡Felicitaciones! Ya alcanzaste este objetivo."
                                : `Solo te faltan ${formatDisplayMoney(sgRem, sgCur, privacyMode)} para lograrla.`}
                            </small>
                          </div>
                        </div>
                        <div className="savings-spot-actions">
                          {!sgDone && (
                            <button
                              type="button"
                              className="primary-btn"
                              onClick={() => openContribModal(sg)}
                            >
                              <Plus size={15} /> Sumar aporte
                            </button>
                          )}
                          <button
                            type="button"
                            className="secondary-btn"
                            onClick={() => simulateGoal(sg)}
                          >
                            <Calculator size={14} /> Proyectar en Simulador
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </section>
              )}

              {/* Barra de filtros y ordenamiento */}
              <div className="savings-toolbar">
                <div className="savings-filter-pills" role="group" aria-label="Filtrar objetivos de ahorro">
                  {(
                    [
                      { id: "all", label: `Todas (${goals.length})` },
                      { id: "ARS", label: `$ARS (${savingsOverview.arsCount})` },
                      { id: "USD", label: `$USD (${savingsOverview.usdCount})` },
                      { id: "active", label: `En curso (${goals.length - savingsOverview.completedCount})` },
                      { id: "completed", label: `Logradas (${savingsOverview.completedCount})` },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      className={`savings-filter-pill ${goalFilter === f.id ? "active" : ""}`}
                      onClick={() => setGoalFilter(f.id)}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <select
                  className="period-select"
                  value={goalSort}
                  onChange={(e) => setGoalSort(e.target.value as typeof goalSort)}
                  aria-label="Ordenar objetivos"
                >
                  <option value="progress-desc">Más cerca de lograr</option>
                  <option value="target-desc">Mayor monto</option>
                  <option value="newest">Más recientes</option>
                </select>
              </div>

              {/* Grilla de objetivos a ancho completo */}
              <div className="savings-cards-grid">
                {filteredGoals.map((g) => {
                  const gCur: Currency = g.currency ?? "ARS";
                  const pct = Math.min(100, Math.round((g.saved / Math.max(1, g.target)) * 100));
                  const completed = g.saved >= g.target;
                  const remaining = Math.max(0, g.target - g.saved);
                  const savedDisplay = formatDisplayMoney(g.saved, gCur, privacyMode);
                  const targetDisplay = formatDisplayMoney(g.target, gCur, privacyMode);
                  const remainingDisplay = formatDisplayMoney(remaining, gCur, privacyMode);
                  const equivTarget =
                    gCur === "USD"
                      ? formatDisplayMoney(convertToArs(g.target, "USD", FIXED_USD_RATE), "ARS", privacyMode)
                      : formatDisplayMoney(convertFromArs(g.target, "USD", FIXED_USD_RATE), "USD", privacyMode);

                  return (
                    <article
                      className={`panel savings-card ${completed ? "is-completed" : ""} ${gCur === "USD" ? "is-usd" : ""}`}
                      key={g.id}
                    >
                      <div className="savings-card-top">
                        <div className="goal-head-left">
                          <div className={`goal-icon ${gCur === "USD" ? "usd" : ""}`}>
                            {completed ? <CheckCircle2 size={18} /> : gCur === "USD" ? <DollarSign size={18} /> : <Target size={18} />}
                          </div>
                          <span className={`goal-cur-pill ${gCur === "USD" ? "usd" : "ars"}`}>
                            {gCur === "USD" ? "Meta en $USD" : "Meta en $ARS"}
                          </span>
                        </div>
                        <div className="tx-actions">
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => openEditGoalModal(g)}
                            title="Editar objetivo"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="delete-btn"
                            onClick={() => setGoals((prev) => prev.filter((x) => x.id !== g.id))}
                            title="Eliminar objetivo"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>

                      <div className="savings-card-main">
                        <div className="savings-card-copy">
                          <h3>{g.name}</h3>
                          <div className="goal-numbers">
                            <strong>{savedDisplay}</strong>
                            <span>de {targetDisplay}</span>
                          </div>
                          <small className="goal-equiv">≈ {equivTarget} al cambio fijo ($1.600)</small>
                        </div>
                        <GoalRing pct={pct} tone={completed || gCur === "USD" ? "green" : "purple"} size={64} />
                      </div>

                      <div className="savings-card-progress">
                        <div className="progress progress-milestones">
                          <i className={completed ? "bar-ok" : ""} style={{ width: `${pct}%` }} />
                          <span className="milestone-tick" style={{ left: "25%" }} />
                          <span className="milestone-tick" style={{ left: "50%" }} />
                          <span className="milestone-tick" style={{ left: "75%" }} />
                        </div>
                        <div className="savings-progress-meta">
                          <span>
                            {completed ? "¡Objetivo cumplido!" : `Te faltan ${remainingDisplay}`}
                          </span>
                          <strong>{privacyMode ? "••%" : `${pct}%`}</strong>
                        </div>
                      </div>

                      <div className="savings-card-actions">
                        {completed ? (
                          <span className="completed-pill savings-done-pill">
                            <CheckCircle2 size={13} /> ¡Meta lograda!
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="primary-btn savings-add-btn"
                            onClick={() => openContribModal(g)}
                          >
                            <Plus size={14} /> Sumar ahorro
                          </button>
                        )}
                        <button
                          type="button"
                          className="secondary-btn savings-sim-btn"
                          onClick={() => simulateGoal(g)}
                          title="Abrir esta meta en el Simulador de ahorro"
                        >
                          <Calculator size={13} /> Simular
                        </button>
                      </div>
                    </article>
                  );
                })}

                {/* Tarjeta rápida para crear un nuevo objetivo */}
                <button
                  type="button"
                  className="savings-add-card"
                  onClick={() => openNewGoalModal(goalFilter === "USD" ? "USD" : "ARS")}
                >
                  <div className="savings-add-icon">
                    <Plus size={22} />
                  </div>
                  <strong>Crear nuevo objetivo</strong>
                  <span>Armá una meta en $ARS o en $USD y seguí tu avance paso a paso.</span>
                </button>
              </div>
            </>
          )}

          {page === "Herramientas" && (
            <ToolsView
              activeTab={activeToolTab}
              onChangeTab={setActiveToolTab}
              simCurrency={simCurrency}
              onChangeSimCurrency={handleSimCurrencyChange}
              onOpenCurrencyConverter={() => setShowCurrencyModal(true)}
              privacyMode={privacyMode}
              monthlyIncomeArs={income}
              selectedPeriod={selectedPeriod}
              availableMonths={availableMonths}
              transactions={transactions}
              paidCardTxIds={paidCardTxIds}
              onTogglePaidCardTx={togglePaidCardTx}
              onMarkCardTxsPaid={markCardTxsPaid}
              onOpenNewCardTx={() => openNewTxModal("expense", "Tarjeta de Crédito")}
              simTarget={simTarget}
              simInitial={simInitial}
              simMonthly={simMonthly}
              simTna={simTna}
              onChangeSimTarget={setSimTarget}
              onChangeSimInitial={setSimInitial}
              onChangeSimMonthly={setSimMonthly}
              onChangeSimTna={setSimTna}
              installments={installments}
              onAddInstallment={addInstallmentPlan}
              onMarkInstallmentPaid={markInstallmentPaid}
              onDeleteInstallment={deleteInstallmentPlan}
              workProfile={workProfile}
              onUpdateWorkProfile={setWorkProfile}
              onLogExpenseFromVaquita={logExpenseFromVaquita}
            />
          )}

          {page === "Aprender" && (
            <>
              <div className="page-heading">
                <div>
                  <div className="eyebrow">APRENDÉ A TU RITMO</div>
                  <h1>Educación financiera</h1>
                  <p>Guías simples conectadas directamente con las herramientas y secciones de BILLE.</p>
                </div>
              </div>
              <div className="learning-grid">
                {LEARN_TOPICS.map((topic) => (
                  <Learn
                    key={topic.id}
                    topic={topic}
                    onOpen={() => setSelectedLearnId(topic.id)}
                  />
                ))}

              </div>
            </>
          )}
        </div>
      </main>

      {/* Modal: Nuevo / Editar Movimiento */}
      {showForm && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowForm(false);
          }}
        >
          <div className="modal">
            <div className="modal-head">
              <div>
                <h2>{editingTxId !== null ? "Editar movimiento" : "Nuevo movimiento"}</h2>
                <p>Completá los datos del registro.</p>
              </div>
              <button className="icon-btn" onClick={() => setShowForm(false)} aria-label="Cerrar">
                <X />
              </button>
            </div>
            <form onSubmit={saveTransaction}>
              <div className="type-toggle">
                <button
                  type="button"
                  className={form.type === "expense" ? "active expense" : ""}
                  onClick={() =>
                    setForm({
                      ...form,
                      type: "expense",
                      category: (EXPENSE_CATEGORIES as readonly string[]).includes(form.category)
                        ? form.category
                        : EXPENSE_CATEGORIES[0],
                    })
                  }
                >
                  Gasto
                </button>
                <button
                  type="button"
                  className={form.type === "income" ? "active income" : ""}
                  onClick={() =>
                    setForm({
                      ...form,
                      type: "income",
                      category: (INCOME_CATEGORIES as readonly string[]).includes(form.category)
                        ? form.category
                        : INCOME_CATEGORIES[0],
                    })
                  }
                >
                  Ingreso
                </button>
              </div>
              <label>
                Descripción
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Ej. Compra semanal"
                  required
                />
              </label>
              <label>
                Importe ($ARS)
                <input
                  type="number"
                  min="1"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  placeholder="25000"
                  required
                />
              </label>
              <label>
                Categoría
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {(form.type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label>
                Método de pago
                <select
                  value={form.paymentMethod}
                  onChange={(e) => setForm({ ...form, paymentMethod: e.target.value as PaymentMethod })}
                >
                  {PAYMENT_METHODS.map((pm) => (
                    <option key={pm} value={pm}>{pm}</option>
                  ))}
                </select>
              </label>
              {editingTxId === null && form.type === "expense" && form.paymentMethod === "Tarjeta de Crédito" && (
                <div className="modal-radar-box">
                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={form.addToRadar}
                      onChange={(e) => setForm({ ...form, addToRadar: e.target.checked })}
                    />
                    <span>¿Lo pagaste en cuotas? Sumarlo al Radar de cuotas</span>
                  </label>
                  {form.addToRadar && (
                    <label style={{ marginTop: 8 }}>
                      Cantidad de cuotas
                      <input
                        type="number"
                        min="2"
                        max="48"
                        value={form.radarQuotas}
                        onChange={(e) => setForm({ ...form, radarQuotas: e.target.value })}
                      />
                    </label>
                  )}
                </div>
              )}
              <label>
                Fecha
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  required
                />
              </label>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={form.recurring}
                  onChange={(e) => setForm({ ...form, recurring: e.target.checked })}
                />
                <span>Es un movimiento fijo mensual (recurrente)</span>
              </label>
              <button className="primary-btn wide">
                {editingTxId !== null ? "Guardar cambios" : "Guardar movimiento"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Crear / Editar Objetivo de ahorro */}
      {showGoalModal && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowGoalModal(false);
          }}
        >
          <div className="modal">
            <div className="modal-head">
              <div>
                <h2>{editingGoalId !== null ? "Editar objetivo" : "Nuevo objetivo de ahorro"}</h2>
                <p>Elegí si querés ahorrar en Pesos argentinos o en Dólares reales ($USD).</p>
              </div>
              <button className="icon-btn" onClick={() => setShowGoalModal(false)} aria-label="Cerrar">
                <X />
              </button>
            </div>
            <form onSubmit={saveGoal}>
              <div className="type-toggle">
                <button
                  type="button"
                  className={goalCurrency === "ARS" ? "active expense" : ""}
                  onClick={() => setGoalCurrency("ARS")}
                >
                  Meta en $ARS
                </button>
                <button
                  type="button"
                  className={goalCurrency === "USD" ? "active income" : ""}
                  onClick={() => setGoalCurrency("USD")}
                >
                  Meta en $USD
                </button>
              </div>

              {editingGoalId === null && (
                <div className="chip-row" style={{ marginTop: 0 }}>
                  <span className="chip-label">Ideas:</span>
                  {[
                    { name: "Fondo de emergencia", cur: "ARS" as Currency, target: "500000" },
                    { name: "Viaje de verano", cur: "USD" as Currency, target: "800" },
                    { name: "Renovar compu / celu", cur: "USD" as Currency, target: "600" },
                    { name: "Primer colchón USD", cur: "USD" as Currency, target: "500" },
                  ].map((tpl) => (
                    <button
                      key={tpl.name}
                      type="button"
                      className="chip"
                      onClick={() => {
                        setGoalName(tpl.name);
                        setGoalCurrency(tpl.cur);
                        setGoalTarget(tpl.target);
                      }}
                    >
                      {tpl.name}
                    </button>
                  ))}
                </div>
              )}

              <label>
                Nombre del objetivo
                <input
                  value={goalName}
                  onChange={(e) => setGoalName(e.target.value)}
                  placeholder={goalCurrency === "USD" ? "Ej. Viaje, notebook, ahorros en USD..." : "Ej. Nuevo celular, fondo..."}
                  autoFocus
                  required
                />
              </label>

              <div className="sim-two-col">
                <label>
                  Importe objetivo ({goalCurrency})
                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(e.target.value)}
                    placeholder={goalCurrency === "USD" ? "1000" : "500000"}
                    required
                  />
                </label>
                <label>
                  Ya ahorrado ({goalCurrency})
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={goalSaved}
                    onChange={(e) => setGoalSaved(e.target.value)}
                    placeholder="0"
                  />
                </label>
              </div>

              {Number(goalTarget) > 0 && (
                <small className="input-equiv">
                  Objetivo equivalente aprox. a{" "}
                  {goalCurrency === "USD"
                    ? formatDisplayMoney(convertToArs(Number(goalTarget), "USD", FIXED_USD_RATE), "ARS", false)
                    : formatDisplayMoney(convertFromArs(Number(goalTarget), "USD", FIXED_USD_RATE), "USD", false)}{" "}
                  (cotización fija $1.600)
                </small>
              )}

              <button className="primary-btn wide">
                <Plus size={16} /> {editingGoalId !== null ? "Guardar cambios" : "Crear objetivo"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Sumar aporte a objetivo de ahorro */}
      {activeContribGoal && (() => {
        const gCur: Currency = activeContribGoal.currency ?? "ARS";
        const gRemaining = Math.max(0, activeContribGoal.target - activeContribGoal.saved);
        return (
          <div
            className="modal-backdrop"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setContribGoalId(null);
            }}
          >
            <div className="modal">
              <div className="modal-head">
                <div>
                  <h2>Sumar ahorro ({gCur})</h2>
                  <p>
                    {activeContribGoal.name} · Faltan{" "}
                    {formatDisplayMoney(gRemaining, gCur, privacyMode)}
                  </p>
                </div>
                <button className="icon-btn" onClick={() => setContribGoalId(null)} aria-label="Cerrar">
                  <X />
                </button>
              </div>
              <form onSubmit={submitContribution}>
                <label>
                  ¿Cuánto querés sumar? ({gCur})
                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    value={contribAmount}
                    onChange={(e) => setContribAmount(e.target.value)}
                    placeholder={gCur === "USD" ? "50" : "25000"}
                    autoFocus
                    required
                  />
                </label>
                <div className="chip-row">
                  {(gCur === "USD" ? [25, 50, 100] : [10000, 25000, 50000]).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className="chip"
                      onClick={() => setContribAmount(String(preset))}
                    >
                      +{gCur === "USD" ? `US$ ${preset}` : `$${preset.toLocaleString("es-AR")}`}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="chip"
                    onClick={() => setContribAmount(String(Math.max(0.01, Math.round(gRemaining * 100) / 100)))}
                  >
                    Completar meta
                  </button>
                </div>
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={contribLogTx}
                    onChange={(e) => setContribLogTx(e.target.checked)}
                  />
                  <span>Registrar también como movimiento en categoría Ahorro</span>
                </label>
                {contribLogTx && (
                  <label>
                    Método de pago del aporte
                    <select
                      value={contribMethod}
                      onChange={(e) => setContribMethod(e.target.value as PaymentMethod)}
                    >
                      {PAYMENT_METHODS.map((pm) => (
                        <option key={pm} value={pm}>{pm}</option>
                      ))}
                    </select>
                  </label>
                )}
                <button className="primary-btn wide">Confirmar aporte</button>
              </form>
            </div>
          </div>
        );
      })()}

      {/* Modal: Detalle de consejo financiero (Aprender) */}
      {activeLearnTopic && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedLearnId(null);
          }}
        >
          <div className="modal learn-modal">
            <div className="modal-head">
              <div className="learn-modal-title-wrap">
                <div className="learn-modal-icon">{activeLearnTopic.icon}</div>
                <div>
                  <div className="learn-cat-pill">{activeLearnTopic.category}</div>
                  <h2>{activeLearnTopic.title}</h2>
                </div>
              </div>
              <button
                className="icon-btn"
                onClick={() => setSelectedLearnId(null)}
                aria-label="Cerrar guía"
              >
                <X />
              </button>
            </div>

            <div className="learn-modal-body learn-modal-anim" key={activeLearnTopic.id}>
              <div className="learn-intro-box">
                <span className="learn-intro-label">EN PALABRAS SIMPLES</span>
                <p className="learn-modal-intro">{activeLearnTopic.intro}</p>
              </div>

              <div className="learn-section-block">
                <h4>Lo que te sirve saber</h4>
                <div className="learn-points">
                  {activeLearnTopic.keyPoints.map((pt) => (
                    <div className="learn-point" key={pt.title}>
                      <CheckCircle2 size={15} className="learn-point-icon" />
                      <div>
                        <strong>{pt.title}</strong>
                        <p>{pt.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {activeLearnTopic.spotlight && (
                <div className="learn-spotlight">
                  <div className="learn-spotlight-badge">{activeLearnTopic.spotlight.badge}</div>
                  <h4>{activeLearnTopic.spotlight.title}</h4>
                  <p>{activeLearnTopic.spotlight.body}</p>
                  <ul>
                    {activeLearnTopic.spotlight.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="learn-callout">
                <div className="learn-callout-head">
                  <Sparkles size={14} />
                  <span>{activeLearnTopic.example.title}</span>
                </div>
                <p>{activeLearnTopic.example.body}</p>
              </div>

              <div className="learn-avoid">
                <div className="learn-avoid-head">
                  <AlertTriangle size={14} />
                  <span>Ojo con estas trampas</span>
                </div>
                <ul>
                  {activeLearnTopic.avoid.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="learn-practice-box">
                <div className="learn-practice-top">
                  <Wrench size={14} />
                  <span>PONELO EN PRÁCTICA EN BILLE · {activeLearnTopic.toolBadge.toUpperCase()}</span>
                </div>
                <p>{activeLearnTopic.practiceHint}</p>
                <div className="learn-practice-btns">
                  <button
                    type="button"
                    className="primary-btn"
                    onClick={() => navigateFromLearnCta(activeLearnTopic.cta)}
                  >
                    {activeLearnTopic.cta.label} <ArrowUpRight size={14} />
                  </button>
                  {activeLearnTopic.secondaryCta && (
                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={() => navigateFromLearnCta(activeLearnTopic.secondaryCta!)}
                    >
                      {activeLearnTopic.secondaryCta.label} <ArrowUpRight size={13} />
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="learn-modal-foot">
              <div className="learn-modal-nav">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() =>
                    setSelectedLearnId(
                      LEARN_TOPICS[(activeLearnIndex - 1 + LEARN_TOPICS.length) % LEARN_TOPICS.length].id
                    )
                  }
                >
                  <ChevronLeft size={14} /> Anterior
                </button>
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() =>
                    setSelectedLearnId(
                      LEARN_TOPICS[(activeLearnIndex + 1) % LEARN_TOPICS.length].id
                    )
                  }
                >
                  Siguiente <ChevronRight size={14} />
                </button>
              </div>
              <span className="learn-modal-counter">
                Guía {activeLearnIndex + 1} de {LEARN_TOPICS.length}
              </span>
            </div>
          </div>
        </div>
      )}

            {/* Modal: Conversor ARS ↔ USD para ahorros */}
      {showCurrencyModal && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowCurrencyModal(false);
          }}
        >
          <div className="modal currency-modal">
            <div className="modal-head">
              <div>
                <h2>Conversor de ahorro (ARS ↔ USD)</h2>
                <p>Calculá equivalencias rápidas para tus metas y simulaciones de ahorro.</p>
              </div>
              <button className="icon-btn" onClick={() => setShowCurrencyModal(false)} aria-label="Cerrar">
                <X />
              </button>
            </div>

            <div className="currency-modal-body">
              <div className="currency-block">
                <span className="currency-block-label">COTIZACIÓN FIJA DE REFERENCIA</span>
                <div className="fixed-rate-banner">
                  <DollarSign size={16} />
                  <div>
                    <strong>1 Dólar ($USD) = ${FIXED_USD_RATE.toLocaleString("es-AR")} ARS</strong>
                    <small>Se aplica automáticamente en Objetivos de ahorro y en el Simulador de ahorro.</small>
                  </div>
                </div>
              </div>

              <div className="currency-block converter-box">
                <span className="currency-block-label">CALCULADORA RÁPIDA ARS ↔ USD</span>
                <div className="converter-grid">
                  <label>
                    Pesos ($ARS)
                    <div className="input-money">
                      <span>$</span>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={convArs}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setConvArs(raw);
                          const n = Number(raw);
                          if (raw === "" || !Number.isFinite(n)) setConvUsd("");
                          else setConvUsd(String(Math.round((n / FIXED_USD_RATE) * 100) / 100));
                        }}
                      />
                    </div>
                  </label>
                  <div className="converter-arrow" aria-hidden="true">
                    <ArrowLeftRight size={16} />
                  </div>
                  <label>
                    Dólares ($USD)
                    <div className="input-money">
                      <span>US$</span>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={convUsd}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setConvUsd(raw);
                          const n = Number(raw);
                          if (raw === "" || !Number.isFinite(n)) setConvArs("");
                          else setConvArs(String(Math.round(n * FIXED_USD_RATE)));
                        }}
                      />
                    </div>
                  </label>
                </div>
                <div className="chip-row" style={{ marginTop: 6 }}>
                  <span className="chip-label">Atajos:</span>
                  {[50, 100, 250, 500, 1000].map((usd) => (
                    <button
                      key={usd}
                      type="button"
                      className="chip"
                      onClick={() => {
                        setConvUsd(String(usd));
                        setConvArs(String(usd * FIXED_USD_RATE));
                      }}
                    >
                      US$ {usd}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              className="primary-btn wide"
              style={{ marginTop: 18 }}
              onClick={() => setShowCurrencyModal(false)}
            >
              Listo
            </button>
          </div>
        </div>
      )}

      {/* Modal: Instalar BILLE como App (PWA) */}
      {showInstallModal && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowInstallModal(false);
          }}
        >
          <div className="modal pwa-modal">
            <div className="modal-head">
              <div>
                <h2>Instalar BILLE en tu dispositivo</h2>
                <p>Usala en pantalla completa como una app nativa y sin necesidad de internet.</p>
              </div>
              <button className="icon-btn" onClick={() => setShowInstallModal(false)} aria-label="Cerrar">
                <X />
              </button>
            </div>

            <div className="pwa-steps">
              <div className="pwa-step-card">
                <span className="pwa-os-badge">ANDROID / CHROME / EDGE</span>
                <p>
                  Tocá el menú del navegador (<strong>⋮</strong>) o el ícono de <strong>Instalar</strong> en la barra de direcciones y elegí <strong>"Instalar aplicación"</strong> o <strong>"Agregar a pantalla principal"</strong>.
                </p>
              </div>
              <div className="pwa-step-card">
                <span className="pwa-os-badge ios">IPHONE / IPAD (SAFARI)</span>
                <p>
                  Tocá el botón <strong>Compartir</strong> (el cuadrado con la flecha hacia arriba) en la barra inferior y elegí <strong>"Agregar a inicio"</strong>.
                </p>
              </div>
              <div className="pwa-note">
                <CheckCircle2 size={15} />
                <span>
                  Todos tus movimientos, metas y herramientas funcionan <strong>100% offline</strong> una vez abierta la app desde HTTPS (como GitHub Pages).
                </span>
              </div>
            </div>

            <button
              type="button"
              className="primary-btn wide"
              style={{ marginTop: 16 }}
              onClick={() => setShowInstallModal(false)}
            >
              Entendido
            </button>
          </div>
        </div>
      )}

      {/* Modal: Respaldo y gestión de datos */}
      {showDataModal && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowDataModal(false);
          }}
        >
          <div className="modal">
            <div className="modal-head">
              <div>
                <h2>Respaldo y datos</h2>
                <p>Tus datos viven en este navegador. Exportalos o reiniciá cuando quieras.</p>
              </div>
              <button className="icon-btn" onClick={() => setShowDataModal(false)} aria-label="Cerrar">
                <X />
              </button>
            </div>

            <div className="data-actions">
              <button type="button" className="data-action-btn" onClick={handleExportCsv}>
                <Download size={16} />
                <div>
                  <strong>Exportar movimientos a CSV</strong>
                  <small>Compatible con Excel y Google Sheets</small>
                </div>
              </button>

              <button type="button" className="data-action-btn" onClick={handleExportJson}>
                <Database size={16} />
                <div>
                  <strong>Descargar copia de seguridad (JSON)</strong>
                  <small>Incluye movimientos, objetivos y presupuestos</small>
                </div>
              </button>

              <button
                type="button"
                className="data-action-btn"
                onClick={() => importInputRef.current?.click()}
              >
                <Upload size={16} />
                <div>
                  <strong>Importar copia de seguridad (JSON)</strong>
                  <small>Restaurá un archivo guardado previamente</small>
                </div>
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json,.json"
                style={{ display: "none" }}
                onChange={handleImportJson}
              />

              <div className="data-divider" />

              {!confirmReset ? (
                <button
                  type="button"
                  className="data-action-btn danger"
                  onClick={() => setConfirmReset(true)}
                >
                  <Trash2 size={16} />
                  <div>
                    <strong>Arrancar de cero</strong>
                    <small>Borra los datos demo para empezar con tu cuenta vacía</small>
                  </div>
                </button>
              ) : (
                <div className="confirm-box">
                  <p>¿Seguro que querés borrar todos los movimientos, presupuestos y objetivos?</p>
                  <div className="confirm-actions">
                    <button type="button" className="secondary-btn" onClick={() => setConfirmReset(false)}>
                      Cancelar
                    </button>
                    <button type="button" className="danger-btn" onClick={handleStartFresh}>
                      Sí, borrar todo
                    </button>
                  </div>
                </div>
              )}

              <button type="button" className="data-action-btn" onClick={handleRestoreDemo}>
                <RotateCcw size={16} />
                <div>
                  <strong>Restaurar datos de demostración</strong>
                  <small>Vuelve a cargar los movimientos y metas de ejemplo</small>
                </div>
              </button>
            </div>

            {dataFeedback && <div className="data-feedback">{dataFeedback}</div>}
          </div>
        </div>
      )}
    </div>
  );
}

function DistributionPanel({
  title,
  subtitle,
  groups,
  total,
  totalLabel,
  emptyText,
  palette,
  privacyMode,
}: {
  title: string;
  subtitle: string;
  groups: Group[];
  total: number;
  totalLabel: string;
  emptyText: string;
  palette: string[];
  privacyMode: boolean;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);

  const hoveredGroup = hoveredIdx !== null ? groups[hoveredIdx] : null;
  const hoveredColor =
    hoveredIdx !== null ? palette[hoveredIdx % palette.length] : palette[0];
  const hoveredPct =
    hoveredGroup && total > 0 ? Math.round((hoveredGroup.value / total) * 100) : 0;

  const flipLeft =
    typeof window !== "undefined" && cursorPos ? cursorPos.x > window.innerWidth - 250 : false;
  const flipBelow = cursorPos ? cursorPos.y < 64 : false;

  return (
    <div className="panel distribution-panel">
      <div className="panel-head">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
      </div>
      {groups.length ? (
        <>
          <div
            className="donut-wrap"
            onMouseEnter={(e) => setCursorPos({ x: e.clientX, y: e.clientY })}
            onMouseMove={(e) => setCursorPos({ x: e.clientX, y: e.clientY })}
            onMouseLeave={() => {
              setHoveredIdx(null);
              setCursorPos(null);
            }}
          >
            <div className="donut-center">
              <strong>{formatMoney(total, privacyMode, "ARS")}</strong>
              <small>{totalLabel}</small>
            </div>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={groups}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={56}
                  outerRadius={77}
                  paddingAngle={4}
                  stroke="none"
                  onMouseEnter={(_, index) => setHoveredIdx(index)}
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  {groups.map((g, i) => (
                    <Cell
                      key={g.name}
                      fill={palette[i % palette.length]}
                      fillOpacity={hoveredIdx === null || hoveredIdx === i ? 1 : 0.45}
                      style={{ cursor: "pointer", transition: "fill-opacity 0.15s ease" }}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          {hoveredGroup && cursorPos && typeof document !== "undefined" &&
            createPortal(
              <div
                className="donut-tooltip-portal"
                style={{
                  left: flipLeft ? cursorPos.x - 14 : cursorPos.x + 14,
                  top: flipBelow ? cursorPos.y + 18 : cursorPos.y - 46,
                  transform: flipLeft ? "translateX(-100%)" : "none",
                }}
              >
                <div className="donut-tooltip donut-tooltip-anim">
                  <span className="donut-tooltip-dot" style={{ background: hoveredColor }} />
                  <span className="donut-tooltip-name">{hoveredGroup.name}</span>
                  <strong className="donut-tooltip-val">
                    {formatMoney(hoveredGroup.value, privacyMode, "ARS")}
                  </strong>
                  <span className="donut-tooltip-pct">
                    {privacyMode ? "••%" : `${hoveredPct}%`}
                  </span>
                </div>
              </div>,
              document.body
            )}
          <div className="category-list">
            {groups.map((g, i) => (
              <div className="category-row" key={g.name}>
                <span><i style={{ background: palette[i % palette.length] }} />{g.name}</span>
                <div className="category-row-vals">
                  <small>{formatMoney(g.value, privacyMode, "ARS")}</small>
                  <strong>{privacyMode ? "••%" : `${total > 0 ? Math.round((g.value / total) * 100) : 0}%`}</strong>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <Empty text={emptyText} />
      )}
    </div>
  );
}

function HelpTip({ text }: { text: string }) {
  return (
    <span className="help-tip" tabIndex={0} aria-label={text}>
      <HelpCircle size={13} />
      <span className="help-tip-bubble" role="tooltip">
        {text}
      </span>
    </span>
  );
}

function ActivityTooltip({
  active,
  payload,
  label,
  privacyMode,
}: {
  active?: boolean;
  payload?: Array<{ dataKey?: string; value?: number }>;
  label?: string;
  privacyMode: boolean;
}) {
  if (!active || !payload || !payload.length) return null;
  const inc = Number(payload.find((p) => p.dataKey === "ingresos")?.value ?? 0);
  const exp = Number(payload.find((p) => p.dataKey === "gastos")?.value ?? 0);
  const net = inc - exp;

  return (
    <div className="chart-light-tooltip">
      <div className="clt-title">{label}</div>
      <div className="clt-row">
        <span><i className="clt-dot green" />Entró</span>
        <strong>+{formatMoney(inc, privacyMode, "ARS")}</strong>
      </div>
      <div className="clt-row">
        <span><i className="clt-dot purple" />Salió</span>
        <strong>−{formatMoney(exp, privacyMode, "ARS")}</strong>
      </div>
      <div className="clt-divider" />
      <div className="clt-row total">
        <span>Saldo de ese día</span>
        <strong className={net >= 0 ? "clt-pos" : "clt-neg"}>
          {net >= 0 ? "+" : "−"}
          {formatMoney(Math.abs(net), privacyMode, "ARS")}
        </strong>
      </div>
    </div>
  );
}

function Rule503020Bars({
  data,
  privacyMode,
  compact = false,
}: {
  data: {
    hasData: boolean;
    needs: { amount: number; pct: number; target: number };
    wants: { amount: number; pct: number; target: number };
    savings: { amount: number; pct: number; target: number };
  };
  privacyMode: boolean;
  compact?: boolean;
}) {
  if (!data.hasData) {
    return <Empty text="Cargá ingresos y gastos para ver cómo se reparte tu plata." />;
  }
  const rows = [
    {
      label: "Lo indispensable",
      targetLabel: "Ideal hasta 50%",
      targetPct: 50,
      amount: data.needs.amount,
      pct: data.needs.pct,
      tone: data.needs.pct <= 55 ? "ok" : data.needs.pct <= 65 ? "warn" : "over",
      hint:
        data.needs.pct <= 50
          ? "¡Bien! Tus gastos básicos están equilibrados."
          : data.needs.pct <= 65
          ? "Un poco arriba del 50%; revisá servicios o comida."
          : "Lo básico se está llevando gran parte de tu ingreso.",
    },
    {
      label: "Gustos y salidas",
      targetLabel: "Ideal hasta 30%",
      targetPct: 30,
      amount: data.wants.amount,
      pct: data.wants.pct,
      tone: data.wants.pct <= 33 ? "ok" : data.wants.pct <= 45 ? "warn" : "over",
      hint:
        data.wants.pct <= 30
          ? "Disfrutás sin descuidar el resto del mes."
          : "Estás destinando más del 30% a gastos no esenciales.",
    },
    {
      label: "Ahorro",
      targetLabel: "Ideal 20% o más",
      targetPct: 20,
      amount: data.savings.amount,
      pct: data.savings.pct,
      tone: data.savings.pct >= 20 ? "ok" : data.savings.pct >= 10 ? "warn" : "over",
      hint:
        data.savings.pct >= 20
          ? "¡Excelente! Estás guardando por encima de la meta."
          : "Todavía podés acercarte un poco más al 20% ideal.",
    },
  ];

  return (
    <div className={`rule-bars ${compact ? "compact" : ""}`}>
      {rows.map((r) => (
        <div className="rule-row" key={r.label}>
          <div className="rule-row-head">
            <span>
              <strong>{r.label}</strong> <small className="muted">({r.targetLabel})</small>
            </span>
            <span className="rule-row-vals">
              <small>{formatMoney(r.amount, privacyMode, "ARS")}</small>
              <strong className={`budget-badge ${r.tone}`}>{privacyMode ? "••%" : `${r.pct}%`}</strong>
            </span>
          </div>
          <div className="progress progress-marked">
            <i className={`bar-${r.tone}`} style={{ width: `${Math.min(100, r.pct)}%` }} />
            <span
              className="progress-marker"
              style={{ left: `${r.targetPct}%` }}
              title={r.targetLabel}
            />
          </div>
          {!compact && <small className="rule-hint">{r.hint}</small>}
        </div>
      ))}
    </div>
  );
}

function Stat({
  icon,
  label,
  help,
  value,
  note,
  tone,
}: {
  icon: ReactNode;
  label: string;
  help?: string;
  value: string;
  note: string;
  tone: string;
}) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}>{icon}</div>
      <span className="stat-label title-with-help">
        {label}
        {help && <HelpTip text={help} />}
      </span>
      <strong className="stat-value">{value}</strong>
      <small>{note}</small>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <div className="empty-state">{text}</div>;
}

function Transactions({
  items,
  onEdit,
  onDelete,
  privacyMode,
}: {
  items: Tx[];
  onEdit: (tx: Tx) => void;
  onDelete: (id: number) => void;
  privacyMode: boolean;
}) {
  if (!items.length) return <Empty text="No hay movimientos que coincidan con este criterio." />;
  return (
    <div className="transaction-list">
      {items.map((t) => {
        const isAnt = t.type === "expense" && t.amount <= ANT_EXPENSE_THRESHOLD;
        return (
          <div className="transaction" key={t.id}>
            <div className={`transaction-icon ${t.type}`}>
              {t.type === "income" ? <ArrowDownRight /> : <ArrowUpRight />}
            </div>
            <div className="transaction-info">
              <div className="tx-title-row">
                <strong>{t.title}</strong>
                {t.recurring && <span className="tx-tag recurring">Fijo</span>}
                {isAnt && <span className="tx-tag ant">Hormiga</span>}
              </div>
              <small className="tx-meta-line">
                <span>{t.category}</span>
                {t.paymentMethod && <span className="tx-pm-pill">{t.paymentMethod}</span>}
                <span>· {new Date(t.date + "T12:00:00").toLocaleDateString("es-AR")}</span>
              </small>
            </div>
            <strong className={`transaction-amount ${t.type}`}>
              {t.type === "income" ? "+" : "−"}
              {formatMoney(t.amount, privacyMode, "ARS")}
            </strong>
            <div className="tx-actions">
              <button className="icon-btn" title="Editar movimiento" onClick={() => onEdit(t)}>
                <Pencil size={14} />
              </button>
              <button className="delete-btn" title="Eliminar movimiento" onClick={() => onDelete(t.id)}>
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Learn({ topic, onOpen }: { topic: LearnTopic; onOpen: () => void }) {
  return (
    <article className="panel learn-card">
      <div className="learn-card-top">
        <div className="learn-emoji-box">{topic.icon}</div>
        <span className="learn-cat-pill">{topic.category}</span>
      </div>
      <h3>{topic.title}</h3>
      <p className="learn-summary">{topic.summary}</p>
      <div className="learn-card-footer">
        <span className="learn-tool-pill">
          <Wrench size={11} />
          <span>{topic.toolBadge}</span>
        </span>
        <button type="button" className="learn-more-btn" onClick={onOpen}>
          <span>VER MÁS</span>
          <ArrowUpRight size={14} />
        </button>
      </div>
    </article>
  );
}

function GoalRing({
  pct,
  tone = "purple",
  size = 64,
}: {
  pct: number;
  tone?: "purple" | "green";
  size?: number;
}) {
  const clamped = Math.max(0, Math.min(100, pct));
  const stroke = size >= 80 ? 7 : 6;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - clamped / 100);
  const strokeColor = tone === "green" ? "#39D98A" : "#8B5CF6";

  return (
    <div className="goal-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#27223d"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={strokeColor}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset 0.55s cubic-bezier(0.22, 1, 0.36, 1)" }}
        />
      </svg>
      <span className={size >= 80 ? "goal-ring-val big" : "goal-ring-val"}>{clamped}%</span>
    </div>
  );
}
