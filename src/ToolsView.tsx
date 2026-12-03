import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  Scale,
  Clock,
  CreditCard,
  Users,
  Plus,
  Trash2,
  CheckCircle2,
  Copy,
  ArrowRight,
  HelpCircle,
  Sparkles,
  Check,
  Calculator,
  Landmark,
  DollarSign,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Circle,
  Lock,
  CalendarClock,
  AlertTriangle,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  Currency,
  InstallmentPlan,
  PaymentMethod,
  ToolTab,
  Tx,
  WorkProfile,
} from "./types";
import {
  EXPENSE_CATEGORIES,
  FIXED_ANNUAL_INFLATION,
  FIXED_USD_RATE,
  PAYMENT_METHODS,
  addMonthsYm,
  computeCardDelaySimulation,
  computeCashVsInstallments,
  computeInstallmentRadar,
  computeLoanSimulation,
  computeSimulation,
  computeSplitDebts,
  estimateArrivalDate,
  formatAxisMoney,
  formatDisplayMoney,
  formatDuration,
  formatMoney,
  formatMonthLabel,
} from "./utils";

type ToolsViewProps = {
  activeTab: ToolTab;
  onChangeTab: (tab: ToolTab) => void;
  simCurrency: Currency;
  onChangeSimCurrency: (cur: Currency) => void;
  onOpenCurrencyConverter: () => void;
  privacyMode: boolean;
  monthlyIncomeArs: number;
  selectedPeriod: string;
  availableMonths: string[];
  transactions: Tx[];
  paidCardTxIds: number[];
  onTogglePaidCardTx: (id: number) => void;
  onMarkCardTxsPaid: (ids: number[], paid: boolean) => void;
  onOpenNewCardTx: () => void;
  simTarget: string;
  simInitial: string;
  simMonthly: string;
  simTna: string;
  onChangeSimTarget: (v: string) => void;
  onChangeSimInitial: (v: string) => void;
  onChangeSimMonthly: (v: string) => void;
  onChangeSimTna: (v: string) => void;
  installments: InstallmentPlan[];
  onAddInstallment: (plan: Omit<InstallmentPlan, "id">) => void;
  onMarkInstallmentPaid: (id: number) => void;
  onDeleteInstallment: (id: number) => void;
  workProfile: WorkProfile;
  onUpdateWorkProfile: (next: WorkProfile) => void;
  onLogExpenseFromVaquita: (payload: {
    title: string;
    amountArs: number;
    category: string;
    paymentMethod: PaymentMethod;
  }) => void;
};

type Participant = {
  id: number;
  name: string;
  paid: string;
};

const TOOL_ORDER: ToolTab[] = [
  "simulador",
  "prestamos",
  "tarjeta",
  "radar",
  "cash",
  "hours",
  "vaquita",
];

function getCircularOffset(index: number, activeIndex: number, length: number): number {
  let diff = index - activeIndex;
  const half = Math.floor(length / 2);
  if (diff > half) diff -= length;
  if (diff < -half) diff += length;
  return diff;
}

function ToolHelp({ text }: { text: string }) {
  return (
    <span className="help-tip" tabIndex={0} aria-label={text}>
      <HelpCircle size={13} />
      <span className="help-tip-bubble" role="tooltip">
        {text}
      </span>
    </span>
  );
}

function RadarTooltip({
  active,
  payload,
  privacyMode,
}: {
  active?: boolean;
  payload?: Array<{
    payload?: {
      ym: string;
      label: string;
      totalArs: number;
      count: number;
      items: string[];
    };
  }>;
  privacyMode: boolean;
}) {
  if (!active || !payload || !payload.length || !payload[0].payload) return null;
  const row = payload[0].payload;
  return (
    <div className="chart-light-tooltip">
      <div className="clt-title">{formatMonthLabel(row.ym)}</div>
      <div className="clt-row">
        <span>Total en cuotas</span>
        <strong>{formatMoney(row.totalArs, privacyMode, "ARS")}</strong>
      </div>
      <div className="clt-row">
        <span>Compras activas</span>
        <strong>{row.count}</strong>
      </div>
      {row.items.length > 0 && (
        <>
          <div className="clt-divider" />
          <div className="radar-tt-list">
            {row.items.slice(0, 4).map((it) => (
              <div key={it}>• {it}</div>
            ))}
            {row.items.length > 4 && <div>+ {row.items.length - 4} más</div>}
          </div>
        </>
      )}
    </div>
  );
}

function SimChartTooltip({
  active,
  payload,
  label,
  privacyMode,
  currency,
}: {
  active?: boolean;
  payload?: Array<{ dataKey?: string; value?: number }>;
  label?: string;
  privacyMode: boolean;
  currency: Currency;
}) {
  if (!active || !payload || !payload.length) return null;
  const inv = Number(payload.find((p) => p.dataKey === "invirtiendo")?.value ?? 0);
  const noInv = Number(payload.find((p) => p.dataKey === "sinInvertir")?.value ?? 0);
  const extra = Math.max(0, inv - noInv);

  return (
    <div className="chart-light-tooltip">
      <div className="clt-title">{label}</div>
      <div className="clt-row">
        <span><i className="clt-dot green" />Invirtiendo</span>
        <strong>{formatDisplayMoney(inv, currency, privacyMode)}</strong>
      </div>
      <div className="clt-row">
        <span><i className="clt-dot purple" />Sin invertir</span>
        <strong>{formatDisplayMoney(noInv, currency, privacyMode)}</strong>
      </div>
      {extra > 0 && (
        <>
          <div className="clt-divider" />
          <div className="clt-row total">
            <span>Extra por intereses</span>
            <strong className="clt-pos">+{formatDisplayMoney(extra, currency, privacyMode)}</strong>
          </div>
        </>
      )}
    </div>
  );
}

function LoanChartTooltip({
  active,
  payload,
  privacyMode,
}: {
  active?: boolean;
  payload?: Array<{
    payload?: {
      month: number;
      capital: number;
      interest: number;
      iva: number;
      costExtra: number;
      totalPayment: number;
      remainingBalance: number;
    };
  }>;
  privacyMode: boolean;
}) {
  if (!active || !payload || !payload.length || !payload[0].payload) return null;
  const row = payload[0].payload;
  return (
    <div className="chart-light-tooltip">
      <div className="clt-title">Cuota {row.month}</div>
      <div className="clt-row">
        <span><i className="clt-dot green" />Capital devuelto</span>
        <strong>{formatMoney(row.capital, privacyMode, "ARS")}</strong>
      </div>
      <div className="clt-row">
        <span><i className="clt-dot orange" />Intereses + IVA</span>
        <strong>{formatMoney(row.costExtra, privacyMode, "ARS")}</strong>
      </div>
      <div className="clt-divider" />
      <div className="clt-row total">
        <span>Total de esta cuota</span>
        <strong>{formatMoney(row.totalPayment, privacyMode, "ARS")}</strong>
      </div>
      <div className="clt-row">
        <span>Saldo pendiente</span>
        <strong>{formatMoney(row.remainingBalance, privacyMode, "ARS")}</strong>
      </div>
    </div>
  );
}

function CardDelayTooltip({
  active,
  payload,
  privacyMode,
  payMinimumOnly,
}: {
  active?: boolean;
  payload?: Array<{
    payload?: {
      month: number;
      label: string;
      deudaTotal: number;
      sinAtraso: number;
      interesesAcum: number;
      costoTotal: number;
    };
  }>;
  privacyMode: boolean;
  payMinimumOnly: boolean;
}) {
  if (!active || !payload || !payload.length || !payload[0].payload) return null;
  const row = payload[0].payload;
  return (
    <div className="chart-light-tooltip">
      <div className="clt-title">{row.label}</div>
      <div className="clt-row">
        <span><i className="clt-dot red" />{payMinimumOnly ? "Costo total acumulado" : "Deuda acumulada"}</span>
        <strong>{formatMoney(payMinimumOnly ? row.costoTotal : row.deudaTotal, privacyMode, "ARS")}</strong>
      </div>
      <div className="clt-row">
        <span><i className="clt-dot green" />Si pagabas a tiempo</span>
        <strong>{formatMoney(row.sinAtraso, privacyMode, "ARS")}</strong>
      </div>
      {row.interesesAcum > 0 && (
        <>
          <div className="clt-divider" />
          <div className="clt-row total">
            <span>Intereses por atraso</span>
            <strong className="clt-neg">+{formatMoney(row.interesesAcum, privacyMode, "ARS")}</strong>
          </div>
        </>
      )}
    </div>
  );
}

export default function ToolsView({
  activeTab,
  onChangeTab,
  simCurrency,
  onChangeSimCurrency,
  onOpenCurrencyConverter,
  privacyMode,
  monthlyIncomeArs,
  selectedPeriod,
  availableMonths,
  transactions,
  paidCardTxIds,
  onTogglePaidCardTx,
  onMarkCardTxsPaid,
  onOpenNewCardTx,
  simTarget,
  simInitial,
  simMonthly,
  simTna,
  onChangeSimTarget,
  onChangeSimInitial,
  onChangeSimMonthly,
  onChangeSimTna,
  installments,
  onAddInstallment,
  onMarkInstallmentPaid,
  onDeleteInstallment,
  workProfile,
  onUpdateWorkProfile,
  onLogExpenseFromVaquita,
}: ToolsViewProps) {
  // =========================================================
  // CAROUSEL & OVERLAPPING DECK TRANSITION STATE
  // =========================================================
  const [prevTab, setPrevTab] = useState<ToolTab | null>(null);
  const [slideDir, setSlideDir] = useState<"next" | "prev">("next");
  const lastTabRef = useRef<ToolTab>(activeTab);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (activeTab !== lastTabRef.current) {
      const oldIdx = TOOL_ORDER.indexOf(lastTabRef.current);
      const newIdx = TOOL_ORDER.indexOf(activeTab);
      const offset = getCircularOffset(newIdx, oldIdx, TOOL_ORDER.length);
      setSlideDir(offset >= 0 ? "next" : "prev");
      setPrevTab(lastTabRef.current);
      lastTabRef.current = activeTab;

      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setPrevTab(null);
        timerRef.current = null;
      }, 420);
    }
  }, [activeTab]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const activeToolIndex = Math.max(0, TOOL_ORDER.indexOf(activeTab));

  function stepCarousel(delta: number) {
    const nextIdx = (activeToolIndex + delta + TOOL_ORDER.length) % TOOL_ORDER.length;
    onChangeTab(TOOL_ORDER[nextIdx]);
  }

  // Helpers: ARS for spending tools, simCurrency only for Simulador de ahorro
  const ars = (val: number) => formatMoney(val, privacyMode, "ARS");
  const simPrefix = simCurrency === "USD" ? "US$" : "$";
  const simDisp = (val: number) => formatDisplayMoney(val, simCurrency, privacyMode);
  const simInflationValue = simCurrency === "USD" ? 3 : FIXED_ANNUAL_INFLATION;
  const inflationLabelEs = FIXED_ANNUAL_INFLATION.toLocaleString("es-AR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  // =========================================================
  // TAB 0: SIMULADOR DE AHORRO (ARS / USD)
  // =========================================================
  const sim = useMemo(
    () =>
      computeSimulation(
        Number(simTarget) || 0,
        Math.max(0, Number(simInitial) || 0),
        Number(simMonthly) || 0,
        Number(simTna) || 0,
        simInflationValue
      ),
    [simTarget, simInitial, simMonthly, simTna, simInflationValue]
  );

  // =========================================================
  // TAB 1: SIMULADOR DE PRÉSTAMOS BANCARIOS (ARS)
  // =========================================================
  const [loanPrincipal, setLoanPrincipal] = useState("1500000");
  const [loanMonths, setLoanMonths] = useState("18");
  const [loanTna, setLoanTna] = useState("65");
  const [loanIncludeIva, setLoanIncludeIva] = useState(true);
  const [showLoanTable, setShowLoanTable] = useState(false);

  const loan = useMemo(
    () =>
      computeLoanSimulation(
        Number(loanPrincipal) || 0,
        Number(loanMonths) || 0,
        Number(loanTna) || 0,
        loanIncludeIva
      ),
    [loanPrincipal, loanMonths, loanTna, loanIncludeIva]
  );

  const loanReferenceIncome = monthlyIncomeArs > 0 ? monthlyIncomeArs : workProfile.monthlyIncomeArs;
  const loanIncomeSharePct =
    loan.valid && loanReferenceIncome > 0
      ? Math.round((loan.firstPayment / loanReferenceIncome) * 100)
      : 0;

  // =========================================================
  // TAB 2: CONTROL DE PAGOS DE TARJETA DE CRÉDITO + SIMULADOR DE MORA
  // =========================================================
  const [cardPeriod, setCardPeriod] = useState<string>(selectedPeriod);
  const [cardBankTna, setCardBankTna] = useState("95");
  const [cardDelayMonths, setCardDelayMonths] = useState("12");
  const [cardDelayIncludeIva, setCardDelayIncludeIva] = useState(true);
  const [cardPayMinimum, setCardPayMinimum] = useState(false);
  const [cardCustomDebt, setCardCustomDebt] = useState<string>("");

  const effectiveCardPeriod =
    cardPeriod !== "all" && availableMonths.length > 0 && !availableMonths.includes(cardPeriod)
      ? availableMonths[0]
      : cardPeriod;

  const cardTransactions = useMemo(() => {
    return transactions
      .filter((t) => {
        if (t.type !== "expense" || t.paymentMethod !== "Tarjeta de Crédito") return false;
        if (effectiveCardPeriod !== "all" && !t.date.startsWith(effectiveCardPeriod)) return false;
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  }, [transactions, effectiveCardPeriod]);

  const paidCardSet = useMemo(() => new Set(paidCardTxIds), [paidCardTxIds]);

  const cardTxTotalArs = useMemo(
    () => cardTransactions.reduce((s, t) => s + t.amount, 0),
    [cardTransactions]
  );

  const cardTxPendingArs = useMemo(
    () => cardTransactions.filter((t) => !paidCardSet.has(t.id)).reduce((s, t) => s + t.amount, 0),
    [cardTransactions, paidCardSet]
  );

  const cardTxPaidArs = Math.max(0, cardTxTotalArs - cardTxPendingArs);
  const cardPendingCount = cardTransactions.filter((t) => !paidCardSet.has(t.id)).length;
  const allCardTxsPaid =
    cardTransactions.length > 0 && cardPendingCount === 0;

  const effectiveDelayDebt =
    cardCustomDebt.trim() !== ""
      ? Math.max(0, Number(cardCustomDebt) || 0)
      : cardTxPendingArs > 0
      ? cardTxPendingArs
      : cardTxTotalArs > 0
      ? cardTxTotalArs
      : 150000;

  const cardDelaySim = useMemo(
    () =>
      computeCardDelaySimulation(
        effectiveDelayDebt,
        Number(cardBankTna) || 0,
        Number(cardDelayMonths) || 12,
        cardDelayIncludeIva,
        cardPayMinimum
      ),
    [effectiveDelayDebt, cardBankTna, cardDelayMonths, cardDelayIncludeIva, cardPayMinimum]
  );

  // =========================================================
  // TAB 3: RADAR DE CUOTAS FUTURAS (SEPARADO DEL CONTROL DE TARJETA)
  // =========================================================
  const [planTitle, setPlanTitle] = useState("");
  const [planCategory, setPlanCategory] = useState<string>("Compras");
  const [planTotal, setPlanTotal] = useState("");
  const [planQuotas, setPlanQuotas] = useState("6");
  const [planPaid, setPlanPaid] = useState("0");
  const [planStartMonth, setPlanStartMonth] = useState(
    selectedPeriod === "all" ? new Date().toISOString().slice(0, 7) : selectedPeriod
  );

  const radarBaseMonth =
    selectedPeriod === "all"
      ? availableMonths[0] ?? new Date().toISOString().slice(0, 7)
      : selectedPeriod;

  const radar = useMemo(
    () => computeInstallmentRadar(installments, radarBaseMonth, 12),
    [installments, radarBaseMonth]
  );

  function submitPlan(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const rawTotal = Number(planTotal);
    const count = Math.max(1, Math.min(60, Math.round(Number(planQuotas) || 1)));
    const paid = Math.max(0, Math.min(count - 1, Math.round(Number(planPaid) || 0)));
    if (!planTitle.trim() || !Number.isFinite(rawTotal) || rawTotal <= 0) return;

    onAddInstallment({
      title: planTitle.trim(),
      category: planCategory,
      totalAmount: Math.round(rawTotal),
      installments: count,
      paidInstallments: paid,
      startMonth: planStartMonth || radarBaseMonth,
    });
    setPlanTitle("");
    setPlanTotal("");
    setPlanPaid("0");
  }

  // =========================================================
  // TAB 4: ¿CONTADO O CUOTAS? (ARS, inflación fija 33,1%)
  // =========================================================
  const [cashPrice, setCashPrice] = useState("240000");
  const [installmentsTotal, setInstallmentsTotal] = useState("295000");
  const [quotaCount, setQuotaCount] = useState("6");

  const cashCalc = useMemo(
    () =>
      computeCashVsInstallments(
        Number(cashPrice) || 0,
        Number(installmentsTotal) || 0,
        Number(quotaCount) || 0,
        FIXED_ANNUAL_INFLATION
      ),
    [cashPrice, installmentsTotal, quotaCount]
  );

  // =========================================================
  // TAB 5: TRADUCTOR "EN HORAS DE TRABAJO" (ARS)
  // =========================================================
  const [itemName, setItemName] = useState("Celular nuevo");
  const [itemPrice, setItemPrice] = useState("480000");

  const workMetrics = useMemo(() => {
    const monthlyHours = Math.max(1, workProfile.weeklyHours * 4.33);
    const hourlyArs =
      workProfile.monthlyIncomeArs > 0 ? workProfile.monthlyIncomeArs / monthlyHours : 0;
    const dailyHours = Math.max(1, workProfile.weeklyHours / 5);
    const itemArs = Number(itemPrice) || 0;
    const hoursNeeded = hourlyArs > 0 && itemArs > 0 ? itemArs / hourlyArs : 0;
    const daysNeeded = dailyHours > 0 ? hoursNeeded / dailyHours : 0;
    const pctOfSalary =
      workProfile.monthlyIncomeArs > 0 && itemArs > 0
        ? Math.round((itemArs / workProfile.monthlyIncomeArs) * 100)
        : 0;

    return {
      valid: hourlyArs > 0 && itemArs > 0,
      hourlyArs,
      dailyArs: hourlyArs * dailyHours,
      hoursNeeded,
      daysNeeded,
      pctOfSalary,
    };
  }, [workProfile, itemPrice]);

  // =========================================================
  // TAB 6: DIVISOR DE GASTOS CON AMIGOS ("LA VAQUITA") (ARS)
  // =========================================================
  const [eventName, setEventName] = useState("Asado de fin de año");
  const [vaquitaCategory, setVaquitaCategory] = useState<string>("Entretenimiento");
  const [vaquitaMethod, setVaquitaMethod] = useState<PaymentMethod>("Billetera Virtual");
  const [participants, setParticipants] = useState<Participant[]>([
    { id: 1, name: "Vos", paid: "64000" },
    { id: 2, name: "Sofi", paid: "28000" },
    { id: 3, name: "Mati", paid: "12000" },
    { id: 4, name: "Lucas", paid: "0" },
  ]);
  const [newPersonName, setNewPersonName] = useState("");
  const [vaquitaFeedback, setVaquitaFeedback] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const vaquitaCalc = useMemo(
    () =>
      computeSplitDebts(
        participants.map((p) => ({
          id: p.id,
          name: p.name,
          paid: Number(p.paid) || 0,
        }))
      ),
    [participants]
  );

  function addParticipant(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!newPersonName.trim()) return;
    setParticipants((prev) => [
      ...prev,
      { id: Date.now(), name: newPersonName.trim(), paid: "0" },
    ]);
    setNewPersonName("");
  }

  function handleCopyVaquita() {
    const lines = [
      `🤝 La Vaquita — ${eventName || "Gastos compartidos"}`,
      `Total: ${formatDisplayMoney(vaquitaCalc.total, "ARS", false)} (${formatDisplayMoney(vaquitaCalc.perPerson, "ARS", false)} c/u)`,
      "",
      ...(vaquitaCalc.transfers.length > 0
        ? [
            "Transferencias para quedar a mano:",
            ...vaquitaCalc.transfers.map(
              (tr) => `• ${tr.from} → ${tr.to}: ${formatDisplayMoney(tr.amount, "ARS", false)}`
            ),
          ]
        : ["¡Ya están todos a mano!"]),
    ];
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(lines.join("\n")).catch(() => {});
    }
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2400);
  }

  function handleLogMyShare() {
    if (vaquitaCalc.perPerson <= 0) return;
    onLogExpenseFromVaquita({
      title: `Mi parte: ${eventName.trim() || "La Vaquita"}`,
      amountArs: Math.round(vaquitaCalc.perPerson),
      category: vaquitaCategory,
      paymentMethod: vaquitaMethod,
    });
    setVaquitaFeedback(
      `¡Listo! Guardamos tu parte (${formatDisplayMoney(vaquitaCalc.perPerson, "ARS", false)}) en Mis movimientos con ${vaquitaMethod}.`
    );
    setTimeout(() => setVaquitaFeedback(null), 4500);
  }

  // =========================================================
  // CAROUSEL METADATA FOR THE 7 TOOLS
  // =========================================================
  const toolsMeta: {
    id: ToolTab;
    label: string;
    shortDesc: string;
    tag: string;
    icon: typeof Scale;
    accent: "purple" | "amber" | "red" | "blue" | "green";
    badge?: string;
  }[] = [
    {
      id: "simulador",
      label: "Simulador de ahorro",
      shortDesc: "Proyectá tu meta en $ARS o $USD con intereses",
      tag: "AHORRO",
      icon: Calculator,
      accent: "green",
    },
    {
      id: "prestamos",
      label: "Simulador de préstamos",
      shortDesc: "Calculá cuotas, TEA y CFT bancario real",
      tag: "BANCOS",
      icon: Landmark,
      accent: "amber",
    },
    {
      id: "tarjeta",
      label: "Control de tarjeta",
      shortDesc: "Tus pagos al banco y el costo de atrasarte",
      tag: "RESUMEN",
      icon: CreditCard,
      accent: "red",
      badge: cardPendingCount > 0 ? String(cardPendingCount) : undefined,
    },
    {
      id: "radar",
      label: "Radar de cuotas",
      shortDesc: "Línea de tiempo con tus cuotas de los próximos 12 meses",
      tag: "CUOTAS",
      icon: CalendarClock,
      accent: "purple",
      badge: radar.activePlansCount > 0 ? String(radar.activePlansCount) : undefined,
    },
    {
      id: "cash",
      label: "¿Contado o cuotas?",
      shortDesc: "Descubrí qué opción conviene en plata de hoy",
      tag: "DECISIÓN",
      icon: Scale,
      accent: "blue",
    },
    {
      id: "hours",
      label: "Horas de trabajo",
      shortDesc: "Traducí cualquier precio a horas de tu esfuerzo",
      tag: "CONSCIENCIA",
      icon: Clock,
      accent: "amber",
    },
    {
      id: "vaquita",
      label: "La Vaquita",
      shortDesc: "Dividí gastos con amigos y copiá para WhatsApp",
      tag: "GRUPOS",
      icon: Users,
      accent: "green",
    },
  ];

  // =========================================================
  // RENDERER FOR EACH TOOL CONTENT
  // =========================================================
  function renderToolContent(tabId: ToolTab) {
    if (tabId === "simulador") {
      return (
        <div>
          <div className="savings-currency-bar">
            <div className="savings-currency-left">
              <span className="savings-currency-label">Simular ahorro en:</span>
              <div className="currency-switch" role="group" aria-label="Moneda del simulador de ahorro">
                <button
                  type="button"
                  className={simCurrency === "ARS" ? "active" : ""}
                  onClick={() => onChangeSimCurrency("ARS")}
                >
                  $ARS
                </button>
                <button
                  type="button"
                  className={simCurrency === "USD" ? "active usd" : ""}
                  onClick={() => onChangeSimCurrency("USD")}
                >
                  $USD
                </button>
              </div>
              <span className="fixed-ref-pill">
                <DollarSign size={12} />
                1 USD = ${FIXED_USD_RATE.toLocaleString("es-AR")} ARS
              </span>
            </div>
            <button
              type="button"
              className="secondary-btn"
              onClick={onOpenCurrencyConverter}
            >
              <DollarSign size={14} /> Conversor ARS ↔ USD
            </button>
          </div>

          <div className="sim-layout">
            <div className="panel sim-form">
              <h2>Completá tus números</h2>
              <p className="muted">
                Descubrí cuánto tardás en llegar a tu meta y cuánta plata extra te regalan los intereses si invertís.
              </p>
              <label>
                ¿Cuánto necesitás juntar? ({simCurrency})
                <div className="input-money">
                  <span>{simPrefix}</span>
                  <input type="number" min="1" value={simTarget} onChange={(e) => onChangeSimTarget(e.target.value)} />
                </div>
              </label>
              <label>
                ¿Ya tenés algo ahorrado? (opcional)
                <div className="input-money">
                  <span>{simPrefix}</span>
                  <input type="number" min="0" value={simInitial} onChange={(e) => onChangeSimInitial(e.target.value)} />
                </div>
              </label>
              <label>
                ¿Cuánto podés guardar por mes? ({simCurrency})
                <div className="input-money">
                  <span>{simPrefix}</span>
                  <input type="number" min="1" value={simMonthly} onChange={(e) => onChangeSimMonthly(e.target.value)} />
                </div>
              </label>
              <div className="sim-two-col">
                <label>
                  <span className="title-with-help">
                    Interés anual (TNA %)
                    <ToolHelp text="Es el porcentaje que te paga en 1 año una billetera virtual, plazo fijo o inversión. Si la guardás en efectivo, poné 0." />
                  </span>
                  <div className="input-money">
                    <span>%</span>
                    <input type="number" min="0" max="200" step="1" value={simTna} onChange={(e) => onChangeSimTna(e.target.value)} />
                  </div>
                </label>
                <label>
                  <span className="title-with-help">
                    Inflación anual (fija)
                    <ToolHelp
                      text={
                        simCurrency === "USD"
                          ? "Referencia estimada de inflación del dólar (3% anual). En pesos argentinos se usa la referencia fija del 33,1% anual."
                          : "Valor de referencia fijo del 33,1% anual en Argentina. Sirve para estimar cuánto tardarías si el precio de tu meta también sube."
                      }
                    />
                  </span>
                  <div className="input-locked">
                    <Lock size={12} />
                    <strong>{simCurrency === "USD" ? "3,0% anual" : `${inflationLabelEs}% anual`}</strong>
                  </div>
                </label>
              </div>
              <div className="chip-row">
                <span className="chip-label">Probá rápido:</span>
                {simCurrency === "USD" ? (
                  <>
                    <button type="button" className="chip" onClick={() => onChangeSimTna("0")}>Quieto (0%)</button>
                    <button type="button" className="chip" onClick={() => onChangeSimTna("4")}>Conservador (~4%)</button>
                    <button type="button" className="chip" onClick={() => onChangeSimTna("8")}>Inversión (~8%)</button>
                  </>
                ) : (
                  <>
                    <button type="button" className="chip" onClick={() => onChangeSimTna("0")}>Quieto (0%)</button>
                    <button type="button" className="chip" onClick={() => onChangeSimTna("32")}>Billetera (~32%)</button>
                    <button type="button" className="chip" onClick={() => onChangeSimTna("40")}>Plazo fijo (~40%)</button>
                  </>
                )}
              </div>
            </div>

            <div className="sim-result">
              <div className="sim-result-icon"><Calculator /></div>
              <span>{Number(simTna) > 0 ? "LLEGÁS A TU META EN" : "GUARDANDO SIN INVERTIR LLEGÁS EN"}</span>
              <strong className="sim-big-time">
                {sim.valid
                  ? sim.capped
                    ? "Más de 20 años"
                    : formatDuration(sim.monthsInvest)
                  : "—"}
              </strong>
              <p>
                {sim.valid
                  ? sim.alreadyReached
                    ? "¡Tu ahorro inicial ya cubre el objetivo completo!"
                    : `Guardando ${simDisp(Number(simMonthly) || 0)} por mes, llegarías aprox. en ${estimateArrivalDate(sim.monthsInvest)}.`
                  : "Ingresá cuánto querés juntar y cuánto podés guardar por mes."}
              </p>

              {sim.valid && !sim.alreadyReached && (
                <>
                  <div className="sim-split-box">
                    <div className="sim-split-head">
                      <span>¿De dónde sale la plata final?</span>
                      <strong>{simDisp(sim.finalBalance)}</strong>
                    </div>
                    <div className="sim-split-bar">
                      <span className="split-own" style={{ width: `${sim.ownSharePct}%` }} />
                      {sim.interestSharePct > 0 && (
                        <span className="split-interest" style={{ width: `${sim.interestSharePct}%` }} />
                      )}
                    </div>
                    <div className="sim-split-legend">
                      <span>
                        <i className="dot-own" />
                        Ponés de tu bolsillo: <strong>{simDisp(sim.totalContributed)}</strong>
                      </span>
                      <span>
                        <i className="dot-interest" />
                        Ganás en intereses: <strong className="text-green">+{simDisp(sim.interestEarned)}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="sim-metrics">
                    <div>
                      <small>Si NO invertís (0%)</small>
                      <strong>{formatDuration(sim.monthsNoInvest)}</strong>
                    </div>
                    <div>
                      <small>Tiempo que te ahorrás</small>
                      <strong className="text-green">
                        {sim.monthsSaved > 0 ? `${formatDuration(sim.monthsSaved)} antes` : "Sin diferencia"}
                      </strong>
                    </div>
                    <div>
                      <small>
                        Con inflación ({simCurrency === "USD" ? "3%" : `${inflationLabelEs}%`} anual)
                      </small>
                      <strong>
                        {sim.monthsReal >= 240 ? "Más de 20 años" : `~${formatDuration(sim.monthsReal)}`}
                      </strong>
                    </div>
                    <div>
                      <small>Ayuda de los intereses</small>
                      <strong className="text-green">
                        {privacyMode ? "••%" : `${sim.interestSharePct}% del total`}
                      </strong>
                    </div>
                  </div>
                </>
              )}

              <div className="sim-note">
                {sim.valid && sim.interestEarned > 0
                  ? `En criollo: poniendo tu plata a rendir al ${simTna}% anual, los intereses cubren ${simDisp(sim.interestEarned)} de tu meta sin que tengas que trabajar horas extra.`
                  : simCurrency === "USD"
                  ? "Probá tocar 'Conservador (~4%)' o 'Inversión (~8%)' para ver cómo los intereses te ayudan a llegar antes."
                  : "Probá tocar 'Billetera (~32%)' o 'Plazo fijo (~40%)' para ver cómo los intereses te ayudan a llegar antes."}
              </div>
            </div>
          </div>

          {sim.valid && sim.series.length > 1 && (
            <div className="panel sim-chart-panel">
              <div className="panel-head">
                <div>
                  <h2>¿Cómo crece tu ahorro mes a mes?</h2>
                  <p>La línea punteada celeste marca tu meta ({simDisp(Number(simTarget) || 0)}): mirá qué curva llega primero</p>
                </div>
              </div>
              <div className="legend">
                <span><i className="legend-income" />Poniéndola a rendir ({simTna || 0}% anual)</span>
                <span><i className="legend-expense" />Guardándola quieta (0%)</span>
                <span><i className="legend-meta" />Tu meta ({simDisp(Number(simTarget) || 0)})</span>
              </div>
              <div className="chart-wrap sim-chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={sim.series} margin={{ top: 28, right: 16, left: 6, bottom: 0 }}>
                    <defs>
                      <linearGradient id="simInvFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#39D98A" stopOpacity={0.25} />
                        <stop offset="100%" stopColor="#39D98A" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="simNoFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.18} />
                        <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#292b38" vertical={false} />
                    <XAxis dataKey="mes" tick={{ fill: "#85879a", fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis
                      width={74}
                      domain={[
                        0,
                        (dataMax: number) =>
                          Math.ceil(Math.max(dataMax, Number(simTarget) || 0) * 1.18),
                      ]}
                      tick={{ fill: "#85879a", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v: number) =>
                        formatAxisMoney(v, privacyMode, simCurrency, FIXED_USD_RATE, true)
                      }
                    />
                    <Tooltip content={<SimChartTooltip privacyMode={privacyMode} currency={simCurrency} />} />
                    <Area type="monotone" dataKey="invirtiendo" name="Invirtiendo" stroke="#39D98A" fill="url(#simInvFill)" strokeWidth={2.5} />
                    <Area type="monotone" dataKey="sinInvertir" name="Sin invertir" stroke="#8B5CF6" fill="url(#simNoFill)" strokeWidth={2.2} />
                    <ReferenceLine
                      y={Number(simTarget) || 0}
                      stroke="#7DD3FC"
                      strokeDasharray="7 5"
                      strokeWidth={2}
                      ifOverflow="extendDomain"
                      label={(props: unknown) => {
                        const vb = (props as { viewBox?: { x?: number; y?: number } } | undefined)?.viewBox;
                        const vx = vb?.x ?? 0;
                        const vy = vb?.y ?? 0;
                        const badgeText = `Meta: ${simDisp(Number(simTarget) || 0)}`;
                        return (
                          <text
                            x={vx + 8}
                            y={Math.max(12, vy - 8)}
                            fill="#BAE6FD"
                            fontSize={11}
                            fontWeight={700}
                            fontFamily="Manrope, sans-serif"
                          >
                            {badgeText}
                          </text>
                        );
                      }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      );
    }

    if (tabId === "prestamos") {
      return (
        <div>
          <div className="sim-layout">
            <div className="panel sim-form">
              <h2>Simulá un préstamo bancario</h2>
              <p className="muted">
                Calculá cuánto te saldría cada cuota, los intereses reales y el CFT antes de pedir plata al banco.
              </p>

              <label>
                ¿Cuánta plata querés pedir? ($ARS)
                <div className="input-money">
                  <span>$</span>
                  <input
                    type="number"
                    min="1000"
                    step="10000"
                    value={loanPrincipal}
                    onChange={(e) => setLoanPrincipal(e.target.value)}
                  />
                </div>
              </label>

              <div className="chip-row" style={{ marginTop: 8 }}>
                <span className="chip-label">Montos:</span>
                {["300000", "500000", "1000000", "2500000"].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    className={`chip ${loanPrincipal === amt ? "chip-selected" : ""}`}
                    onClick={() => setLoanPrincipal(amt)}
                  >
                    {formatAxisMoney(Number(amt), false, "ARS")}
                  </button>
                ))}
              </div>

              <div className="sim-two-col">
                <label>
                  Plazo (en cuotas mensuales)
                  <div className="input-money">
                    <span>#</span>
                    <input
                      type="number"
                      min="1"
                      max="120"
                      value={loanMonths}
                      onChange={(e) => setLoanMonths(e.target.value)}
                    />
                  </div>
                </label>

                <label>
                  <span className="title-with-help">
                    Tasa anual del banco (TNA %)
                    <ToolHelp text="Es la Tasa Nominal Anual que publica el banco. El simulador calcula además la TEA y el CFT real con impuestos." />
                  </span>
                  <div className="input-money">
                    <span>%</span>
                    <input
                      type="number"
                      min="0"
                      max="300"
                      step="1"
                      value={loanTna}
                      onChange={(e) => setLoanTna(e.target.value)}
                    />
                  </div>
                </label>
              </div>

              <div className="chip-row">
                <span className="chip-label">Plazo:</span>
                {["6", "12", "18", "24", "36"].map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`chip ${loanMonths === m ? "chip-selected" : ""}`}
                    onClick={() => setLoanMonths(m)}
                  >
                    {m} cuotas
                  </button>
                ))}
              </div>

              <div className="chip-row">
                <span className="chip-label">Tasas típicas:</span>
                <button
                  type="button"
                  className={`chip ${loanTna === "45" ? "chip-selected" : ""}`}
                  onClick={() => setLoanTna("45")}
                >
                  Tasa pref. (45%)
                </button>
                <button
                  type="button"
                  className={`chip ${loanTna === "65" ? "chip-selected" : ""}`}
                  onClick={() => setLoanTna("65")}
                >
                  Banco personal (65%)
                </button>
                <button
                  type="button"
                  className={`chip ${loanTna === "95" ? "chip-selected" : ""}`}
                  onClick={() => setLoanTna("95")}
                >
                  Financiera / app (95%)
                </button>
              </div>

              <label className="checkbox-row" style={{ marginTop: 16 }}>
                <input
                  type="checkbox"
                  checked={loanIncludeIva}
                  onChange={(e) => setLoanIncludeIva(e.target.checked)}
                />
                <span className="title-with-help">
                  Incluir IVA sobre intereses (21%)
                  <ToolHelp text="En Argentina, los préstamos personales para individuos llevan 21% de IVA sobre los intereses de cada cuota. Mantenerlo activado da una cuota mucho más cercana a la real del banco." />
                </span>
              </label>
            </div>

            <div className="sim-result loan-result">
              <div className="sim-result-icon"><Landmark size={20} /></div>
              <span>{loanIncludeIva ? "PRIMERA CUOTA ESTIMADA (CON IVA)" : "CUOTA MENSUAL FIJA ESTIMADA"}</span>
              <strong className="sim-big-time">
                {loan.valid ? ars(loan.firstPayment) : "—"}
              </strong>

              {loan.valid ? (
                <>
                  <p>
                    {loanIncludeIva && loan.firstPayment !== loan.lastPayment
                      ? `En sistema francés con IVA, la cuota arranca en ${ars(loan.firstPayment)} y va bajando hasta ${ars(loan.lastPayment)} en la última cuota (promedio: ${ars(loan.avgPayment)}/mes).`
                      : `Pagarías ${loanMonths} cuotas mensuales de ${ars(loan.firstPayment)} durante ${formatDuration(Number(loanMonths) || 0)}.`}
                  </p>

                  <div className="sim-split-box">
                    <div className="sim-split-head">
                      <span>¿A dónde va la plata que devolvés?</span>
                      <strong>{ars(loan.totalPaid)}</strong>
                    </div>
                    <div className="sim-split-bar">
                      <span className="split-own" style={{ width: `${loan.capitalSharePct}%` }} />
                      {loan.extraSharePct > 0 && (
                        <span className="split-loan-interest" style={{ width: `${loan.extraSharePct}%` }} />
                      )}
                    </div>
                    <div className="sim-split-legend">
                      <span>
                        <i className="dot-own" />
                        Capital que recibís: <strong>{ars(Number(loanPrincipal) || 0)}</strong>
                      </span>
                      <span>
                        <i className="dot-loan-interest" />
                        Intereses{loanIncludeIva ? " + IVA" : ""}:{" "}
                        <strong className="text-amber">+{ars(loan.totalExtra)}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="sim-metrics">
                    <div>
                      <small>Total que devolvés</small>
                      <strong>{ars(loan.totalPaid)}</strong>
                    </div>
                    <div>
                      <small>Pagás de más al banco</small>
                      <strong className="text-amber">
                        +{ars(loan.totalExtra)} ({privacyMode ? "••%" : `${loan.extraSharePct}%`})
                      </strong>
                    </div>
                    <div>
                      <small className="title-with-help">
                        TEA (tasa efectiva)
                        <ToolHelp text="Tasa Efectiva Anual: muestra el costo compuesto de la TNA en un año sin contar impuestos." />
                      </small>
                      <strong>{loan.teaPct.toFixed(1).replace(".", ",")}%</strong>
                    </div>
                    <div>
                      <small className="title-with-help">
                        CFT estimado (clave)
                        <ToolHelp text="Costo Financiero Total anual estimado incluyendo capitalización e IVA sobre intereses. Es el dato clave para comparar dos bancos." />
                      </small>
                      <strong className="text-amber">{loan.cftPct.toFixed(1).replace(".", ",")}%</strong>
                    </div>
                  </div>

                  {loanReferenceIncome > 0 && (
                    <div className="loan-effort-box">
                      <div className="loan-effort-head">
                        <span>Peso de la cuota sobre tus ingresos ({ars(loanReferenceIncome)})</span>
                        <span
                          className={`budget-badge ${
                            loanIncomeSharePct <= 25
                              ? "ok"
                              : loanIncomeSharePct <= 35
                              ? "warn"
                              : "over"
                          }`}
                        >
                          {privacyMode ? "••%" : `${loanIncomeSharePct}% del ingreso`}
                        </span>
                      </div>
                      <small className="muted">
                        {loanIncomeSharePct <= 25
                          ? "Cuota manejable: queda dentro del margen prudente (menos del 30% de tus ingresos)."
                          : loanIncomeSharePct <= 35
                          ? "Cuota exigida: cerca del tope saludable del 30%. Evaluá si podés pedir menos o alargar el plazo."
                          : "Alerta: esta cuota supera el 35% de tus ingresos y podría complicarte los gastos básicos del mes."}
                      </small>
                    </div>
                  )}

                  <div className="sim-note">
                    Cálculo orientativo bajo <strong>Sistema Francés</strong> (el más usado en bancos argentinos). Antes de firmar, revisá si el banco agrega seguros de vida o comisiones administrativas al CFT final.
                  </div>
                </>
              ) : (
                <p>Ingresá el monto que querés pedir y la cantidad de cuotas para calcular tu préstamo.</p>
              )}
            </div>
          </div>

          {loan.valid && loan.schedule.length > 0 && (
            <div className="panel sim-chart-panel">
              <div className="panel-head">
                <div>
                  <h2>¿Cómo se reparte cada cuota? (Sistema Francés)</h2>
                  <p>Al principio pagás más intereses (naranja) y con el paso de los meses devolvés más capital (verde)</p>
                </div>
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setShowLoanTable((v) => !v)}
                >
                  {showLoanTable ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  <span>{showLoanTable ? "Ocultar tabla" : "Ver detalle cuota por cuota"}</span>
                </button>
              </div>
              <div className="legend">
                <span><i className="legend-income" />Capital que devolvés</span>
                <span><i className="legend-amber" />Intereses{loanIncludeIva ? " + IVA" : ""}</span>
              </div>
              <div className="chart-wrap" style={{ height: 225 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={loan.schedule} margin={{ top: 12, right: 10, left: 6, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#292b38" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: "#85879a", fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis
                      width={68}
                      tick={{ fill: "#85879a", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v: number) => formatAxisMoney(v, privacyMode, "ARS")}
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(139, 92, 246, 0.09)" }}
                      content={<LoanChartTooltip privacyMode={privacyMode} />}
                    />
                    <Bar dataKey="capital" stackId="a" fill="#39D98A" radius={[0, 0, 0, 0]} maxBarSize={32} />
                    <Bar dataKey="costExtra" stackId="a" fill="#F5B85C" radius={[6, 6, 0, 0]} maxBarSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {showLoanTable && (
                <div className="loan-table-wrap">
                  <table className="loan-table">
                    <thead>
                      <tr>
                        <th>Cuota</th>
                        <th>Capital</th>
                        <th>Interés</th>
                        {loanIncludeIva && <th>IVA (21%)</th>}
                        <th>Cuota total</th>
                        <th>Saldo restante</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loan.schedule.map((row) => (
                        <tr key={row.month}>
                          <td>Cuota {row.month}</td>
                          <td>{ars(row.capital)}</td>
                          <td>{ars(row.interest)}</td>
                          {loanIncludeIva && <td>{ars(row.iva)}</td>}
                          <td><strong>{ars(row.totalPayment)}</strong></td>
                          <td>{ars(row.remainingBalance)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      );
    }

    if (tabId === "tarjeta") {
      return (
        <div>
          <div className="card-control-toolbar">
            <div>
              <h2 className="title-with-help" style={{ margin: 0, fontSize: 14 }}>
                Control de pagos al banco — Tarjeta de Crédito
                <ToolHelp text="Reúne automáticamente cada gasto que cargaste con Tarjeta de Crédito y te muestra qué pasa con los intereses del banco si te atrasás en el pago." />
              </h2>
              <p className="muted" style={{ marginTop: 4 }}>
                Controlá tus consumos del resumen por separado de tus cuotas futuras.
              </p>
            </div>
            <div className="card-toolbar-actions">
              <select
                className="period-select"
                value={effectiveCardPeriod}
                onChange={(e) => setCardPeriod(e.target.value)}
                aria-label="Filtrar resumen por mes"
              >
                {availableMonths.map((m) => (
                  <option key={m} value={m}>{formatMonthLabel(m)}</option>
                ))}
                <option value="all">Todo el historial</option>
              </select>
              <button type="button" className="primary-btn" onClick={onOpenNewCardTx}>
                <Plus size={15} /> Nuevo gasto con tarjeta
              </button>
            </div>
          </div>

          <section className="stats-grid radar-kpis" style={{ marginBottom: 16 }}>
            <div className="stat-card">
              <div className="stat-icon purple"><CreditCard size={16} /></div>
              <span className="stat-label">Total con Tarjeta de Crédito</span>
              <strong className="stat-value">{ars(cardTxTotalArs)}</strong>
              <small>
                {cardTransactions.length}{" "}
                {cardTransactions.length === 1 ? "consumo en este período" : "consumos en este período"}
              </small>
            </div>
            <div className="stat-card">
              <div className="stat-icon orange"><AlertTriangle size={16} /></div>
              <span className="stat-label">Pendiente de pagar al banco</span>
              <strong className="stat-value">{ars(cardTxPendingArs)}</strong>
              <small>
                {cardPendingCount > 0
                  ? `${cardPendingCount} ${cardPendingCount === 1 ? "gasto pendiente" : "gastos pendientes"}`
                  : "¡Al día con el banco!"}
              </small>
            </div>
            <div className="stat-card">
              <div className="stat-icon green"><CheckCircle2 size={16} /></div>
              <span className="stat-label">Ya abonado al banco</span>
              <strong className="stat-value">{ars(cardTxPaidArs)}</strong>
              <small>
                {cardTxTotalArs > 0 && !privacyMode
                  ? `${Math.round((cardTxPaidArs / cardTxTotalArs) * 100)}% del resumen cubierto`
                  : "Marcá tus pagos abajo"}
              </small>
            </div>
          </section>

          {/* Listado automático de consumos con Tarjeta de Crédito */}
          <div className="panel" style={{ marginBottom: 16 }}>
            <div className="panel-head">
              <div>
                <h2>Consumos registrados con Tarjeta de Crédito ({formatMonthLabel(effectiveCardPeriod)})</h2>
                <p>Tildá cada gasto cuando ya abonaste el resumen al banco</p>
              </div>
              {cardTransactions.length > 0 && (
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() =>
                    onMarkCardTxsPaid(
                      cardTransactions.map((t) => t.id),
                      !allCardTxsPaid
                    )
                  }
                >
                  <CheckCircle2 size={14} />
                  <span>{allCardTxsPaid ? "Desmarcar pagados" : "Marcar resumen pagado"}</span>
                </button>
              )}
            </div>

            {cardTransactions.length > 0 ? (
              <div className="card-tx-list">
                {cardTransactions.map((t) => {
                  const isPaid = paidCardSet.has(t.id);
                  return (
                    <div className={`card-tx-row ${isPaid ? "is-paid" : ""}`} key={t.id}>
                      <button
                        type="button"
                        className={`card-check-btn ${isPaid ? "paid" : ""}`}
                        onClick={() => onTogglePaidCardTx(t.id)}
                        title={isPaid ? "Marcar como pendiente" : "Marcar como pagado al banco"}
                      >
                        {isPaid ? <CheckCircle2 size={17} /> : <Circle size={17} />}
                      </button>
                      <div className="card-tx-info">
                        <div className="tx-title-row">
                          <strong>{t.title}</strong>
                          {t.recurring && <span className="tx-tag recurring">Fijo</span>}
                          <span className={`card-status-pill ${isPaid ? "paid" : "pending"}`}>
                            {isPaid ? "Pagado al banco" : "Pendiente"}
                          </span>
                        </div>
                        <small>
                          {t.category} · {new Date(t.date + "T12:00:00").toLocaleDateString("es-AR")}
                        </small>
                      </div>
                      <strong className="card-tx-amount">{ars(t.amount)}</strong>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="empty-state">
                No registraste gastos con <strong>Tarjeta de Crédito</strong> en {formatMonthLabel(effectiveCardPeriod).toLowerCase()}. Cargá uno desde el botón superior o en Movimientos y aparecerá acá automáticamente.
              </div>
            )}
          </div>

          {/* Simulador de intereses por no pagar a tiempo */}
          <div className="sim-layout">
            <div className="panel sim-form">
              <h2>¿Qué pasa si no pagás a tiempo?</h2>
              <p className="muted">
                Ingresá manualmente la tasa anual de tu banco para ver cómo crece tu deuda mes a mes si dejás vencer el resumen.
              </p>

              <label>
                <span className="title-with-help">
                  Saldo impago a simular ($ARS)
                  <ToolHelp text="Por defecto toma tu saldo pendiente con Tarjeta de Crédito. También podés escribir cualquier monto para probar escenarios." />
                </span>
                <div className="input-money">
                  <span>$</span>
                  <input
                    type="number"
                    min="1"
                    step="1000"
                    value={cardCustomDebt !== "" ? cardCustomDebt : String(effectiveDelayDebt)}
                    onChange={(e) => setCardCustomDebt(e.target.value)}
                  />
                </div>
              </label>

              {cardTxPendingArs > 0 && cardCustomDebt !== "" && (
                <button
                  type="button"
                  className="text-btn"
                  style={{ marginTop: 6 }}
                  onClick={() => setCardCustomDebt("")}
                >
                  <Sparkles size={12} /> Volver a usar mi saldo pendiente real ({ars(cardTxPendingArs)})
                </button>
              )}

              <div className="sim-two-col">
                <label>
                  <span className="title-with-help">
                    Tasa anual del banco (TNA %)
                    <ToolHelp text="Podés encontrarla al pie del resumen de tu tarjeta como 'Tasa Nominal Anual de Financiación' o 'Interés compensatorio'." />
                  </span>
                  <div className="input-money">
                    <span>%</span>
                    <input
                      type="number"
                      min="0"
                      max="300"
                      step="1"
                      value={cardBankTna}
                      onChange={(e) => setCardBankTna(e.target.value)}
                    />
                  </div>
                </label>

                <label>
                  Meses sin cancelar
                  <div className="input-money">
                    <span>m</span>
                    <input
                      type="number"
                      min="1"
                      max="24"
                      value={cardDelayMonths}
                      onChange={(e) => setCardDelayMonths(e.target.value)}
                    />
                  </div>
                </label>
              </div>

              <div className="chip-row">
                <span className="chip-label">TNA banco:</span>
                {["75", "95", "120", "150"].map((r) => (
                  <button
                    key={r}
                    type="button"
                    className={`chip ${cardBankTna === r ? "chip-selected" : ""}`}
                    onClick={() => setCardBankTna(r)}
                  >
                    {r}%
                  </button>
                ))}
              </div>

              <div className="chip-row">
                <span className="chip-label">Escenario:</span>
                <button
                  type="button"
                  className={`chip ${!cardPayMinimum ? "chip-selected" : ""}`}
                  onClick={() => setCardPayMinimum(false)}
                >
                  Sin pagar (mora total)
                </button>
                <button
                  type="button"
                  className={`chip ${cardPayMinimum ? "chip-selected" : ""}`}
                  onClick={() => setCardPayMinimum(true)}
                >
                  Pagando solo el mínimo (15%)
                </button>
              </div>

              <label className="checkbox-row" style={{ marginTop: 14 }}>
                <input
                  type="checkbox"
                  checked={cardDelayIncludeIva}
                  onChange={(e) => setCardDelayIncludeIva(e.target.checked)}
                />
                <span>Sumar IVA sobre intereses (21%) como figura en el resumen</span>
              </label>
            </div>

            <div className="sim-result card-delay-result">
              <div className="sim-result-icon danger"><AlertTriangle size={20} /></div>
              <span>
                {cardPayMinimum
                  ? `COSTO TOTAL EN ${cardDelayMonths} MESES PAGANDO SOLO EL MÍNIMO`
                  : `DEUDA EN ${cardDelayMonths} MESES SI NO PAGÁS A TIEMPO`}
              </span>
              <strong className="sim-big-time">
                {cardDelaySim.valid ? ars(cardDelaySim.totalCost) : "—"}
              </strong>

              {cardDelaySim.valid ? (
                <>
                  <p>
                    Un resumen de <strong>{ars(effectiveDelayDebt)}</strong> te terminaría costando{" "}
                    <strong className="text-danger">+{ars(cardDelaySim.totalInterestAndIva)} extra</strong> solo en intereses
                    {cardDelayIncludeIva ? " e IVA" : ""} (+{cardDelaySim.growthPct}%).
                  </p>

                  <div className="sim-metrics">
                    <div>
                      <small>Solo 1 mes de atraso suma</small>
                      <strong className="text-danger">+{ars(cardDelaySim.firstMonthPenalty)}</strong>
                    </div>
                    <div>
                      <small>Intereses acumulados</small>
                      <strong className="text-amber">+{ars(cardDelaySim.totalInterestAndIva)}</strong>
                    </div>
                    <div>
                      <small>Si pagás en fecha</small>
                      <strong className="text-green">{ars(effectiveDelayDebt)}</strong>
                    </div>
                    <div>
                      <small className="title-with-help">
                        CFT anual de atraso
                        <ToolHelp text="Costo Financiero Total anualizado por financiar el saldo impago de la tarjeta con esta tasa." />
                      </small>
                      <strong className="text-danger">
                        {cardDelaySim.cftAnnualPct.toFixed(1).replace(".", ",")}%
                      </strong>
                    </div>
                  </div>

                  <div className="sim-note">
                    Por eso pagar el <strong>total del resumen antes del vencimiento</strong> evita la bola de nieve de intereses y mantiene tu historial crediticio en verde.
                  </div>
                </>
              ) : (
                <p>Ingresá un saldo y la tasa del banco para proyectar cómo crece la deuda.</p>
              )}
            </div>
          </div>

          {cardDelaySim.valid && cardDelaySim.series.length > 1 && (
            <div className="panel sim-chart-panel">
              <div className="panel-head">
                <div>
                  <h2>¿Cómo avanza tu deuda mes a mes si no pagás a tiempo?</h2>
                  <p>
                    Comparación entre cancelar a tiempo ({ars(effectiveDelayDebt)}) vs. dejar correr intereses con TNA del {cardBankTna || 0}%
                  </p>
                </div>
              </div>
              <div className="legend">
                <span>
                  <i className="legend-danger" />
                  {cardPayMinimum ? "Costo acumulado pagando solo el mínimo" : "Deuda acumulada sin pagar"}
                </span>
                <span>
                  <i className="legend-income" />
                  Pagando a tiempo ({ars(effectiveDelayDebt)})
                </span>
              </div>
              <div className="chart-wrap sim-chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={cardDelaySim.series} margin={{ top: 24, right: 16, left: 6, bottom: 0 }}>
                    <defs>
                      <linearGradient id="cardDelayFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#F87171" stopOpacity={0.32} />
                        <stop offset="100%" stopColor="#F87171" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#292b38" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: "#85879a", fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis
                      width={74}
                      tick={{ fill: "#85879a", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v: number) => formatAxisMoney(v, privacyMode, "ARS")}
                    />
                    <Tooltip
                      content={
                        <CardDelayTooltip
                          privacyMode={privacyMode}
                          payMinimumOnly={cardPayMinimum}
                        />
                      }
                    />
                    <Area
                      type="monotone"
                      dataKey={cardPayMinimum ? "costoTotal" : "deudaTotal"}
                      name="Con intereses"
                      stroke="#F87171"
                      fill="url(#cardDelayFill)"
                      strokeWidth={2.6}
                    />
                    <ReferenceLine
                      y={effectiveDelayDebt}
                      stroke="#39D98A"
                      strokeDasharray="6 5"
                      strokeWidth={2}
                      label={(props: unknown) => {
                        const vb = (props as { viewBox?: { x?: number; y?: number } } | undefined)?.viewBox;
                        const vx = vb?.x ?? 0;
                        const vy = vb?.y ?? 0;
                        return (
                          <text
                            x={vx + 8}
                            y={Math.max(12, vy - 8)}
                            fill="#6EE7B7"
                            fontSize={10.5}
                            fontWeight={700}
                            fontFamily="Manrope, sans-serif"
                          >
                            {`Pagando a tiempo: ${ars(effectiveDelayDebt)}`}
                          </text>
                        );
                      }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      );
    }

    if (tabId === "radar") {
      return (
        <div>
          <section className="stats-grid radar-kpis" style={{ marginBottom: 16 }}>
            <div className="stat-card">
              <div className="stat-icon purple"><CalendarClock size={16} /></div>
              <span className="stat-label">Cuotas de {formatMonthLabel(radarBaseMonth).toLowerCase()}</span>
              <strong className="stat-value">{ars(radar.nextMonthArs)}</strong>
              <small>
                {monthlyIncomeArs > 0 && !privacyMode
                  ? `Representa el ${Math.round((radar.nextMonthArs / monthlyIncomeArs) * 100)}% de tus ingresos del mes`
                  : "Comprometido en cuotas"}
              </small>
            </div>
            <div className="stat-card">
              <div className="stat-icon orange"><Scale size={16} /></div>
              <span className="stat-label">Total pendiente en cuotas</span>
              <strong className="stat-value">{ars(radar.totalRemainingArs)}</strong>
              <small>{radar.activePlansCount} {radar.activePlansCount === 1 ? "compra activa" : "compras activas"}</small>
            </div>
            <div className="stat-card">
              <div className="stat-icon blue"><Clock size={16} /></div>
              <span className="stat-label">Mes más pesado</span>
              <strong className="stat-value">
                {radar.peakMonth && radar.peakMonth.totalArs > 0
                  ? ars(radar.peakMonth.totalArs)
                  : ars(0)}
              </strong>
              <small>
                {radar.peakMonth && radar.peakMonth.totalArs > 0
                  ? formatMonthLabel(radar.peakMonth.ym)
                  : "Sin cuotas futuras"}
              </small>
            </div>
          </section>

          <div className="panel" style={{ marginBottom: 16 }}>
            <div className="panel-head">
              <div>
                <h2 className="title-with-help">
                  Línea de tiempo: próximos 12 meses de cuotas
                  <ToolHelp text="Te muestra cuánta plata ya tenés comprometida cada mes antes de sumar una nueva compra en cuotas." />
                </h2>
                <p>Pasá el cursor por cada barra para ver qué compras vencen en ese mes</p>
              </div>
            </div>
            {radar.totalRemainingArs > 0 ? (
              <div className="chart-wrap" style={{ height: 220 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={radar.months} margin={{ top: 12, right: 10, left: 4, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#292b38" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: "#85879a", fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis
                      width={68}
                      tick={{ fill: "#85879a", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v: number) => formatAxisMoney(v, privacyMode, "ARS")}
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(139, 92, 246, 0.09)" }}
                      content={<RadarTooltip privacyMode={privacyMode} />}
                    />
                    <Bar dataKey="totalArs" radius={[7, 7, 0, 0]} maxBarSize={38}>
                      {radar.months.map((m, idx) => (
                        <Cell
                          key={m.ym}
                          fill={
                            m.totalArs === 0
                              ? "#25213a"
                              : idx === 0
                              ? "#39D98A"
                              : "#8B5CF6"
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="empty-state">
                ¡Libre de cuotas! No tenés compras en cuotas pendientes en los próximos 12 meses.
              </div>
            )}
          </div>

          <div className="goal-layout">
            <div className="panel goal-form">
              <h2>Sumar compra en cuotas</h2>
              <p className="muted">Cargá una compra financiada para ver cómo impacta en tus próximos meses.</p>
              <form onSubmit={submitPlan}>
                <label>
                  ¿Qué compraste?
                  <input
                    value={planTitle}
                    onChange={(e) => setPlanTitle(e.target.value)}
                    placeholder="Ej. Notebook, pasajes, ropa..."
                    required
                  />
                </label>
                <label>
                  Categoría
                  <select value={planCategory} onChange={(e) => setPlanCategory(e.target.value)}>
                    {EXPENSE_CATEGORIES.filter((c) => c !== "Ahorro").map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Importe total de la compra ($ARS)
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={planTotal}
                    onChange={(e) => setPlanTotal(e.target.value)}
                    placeholder="180000"
                    required
                  />
                  {Number(planTotal) > 0 && Number(planQuotas) > 0 && (
                    <small className="input-equiv">
                      Queda en {planQuotas} cuotas de{" "}
                      {formatDisplayMoney(Number(planTotal) / Math.max(1, Number(planQuotas)), "ARS", false)}
                    </small>
                  )}
                </label>
                <div className="sim-two-col">
                  <label>
                    Cant. de cuotas
                    <input
                      type="number"
                      min="1"
                      max="48"
                      value={planQuotas}
                      onChange={(e) => setPlanQuotas(e.target.value)}
                      required
                    />
                  </label>
                  <label>
                    Ya pagadas
                    <input
                      type="number"
                      min="0"
                      max={Math.max(0, (Number(planQuotas) || 1) - 1)}
                      value={planPaid}
                      onChange={(e) => setPlanPaid(e.target.value)}
                    />
                  </label>
                </div>
                <label>
                  Mes de la 1ª cuota
                  <input
                    type="month"
                    value={planStartMonth}
                    onChange={(e) => setPlanStartMonth(e.target.value)}
                    required
                  />
                </label>
                <button className="primary-btn wide">
                  <Plus size={16} /> Agregar al radar
                </button>
              </form>
            </div>

            <div className="goals-list">
              {installments.length > 0 ? (
                installments.map((plan) => {
                  const perQuotaArs = Math.round(plan.totalAmount / Math.max(1, plan.installments));
                  const remaining = Math.max(0, plan.installments - plan.paidInstallments);
                  const pct = Math.min(100, Math.round((plan.paidInstallments / Math.max(1, plan.installments)) * 100));
                  const done = remaining === 0;
                  const endMonth = addMonthsYm(plan.startMonth, Math.max(0, plan.installments - 1));
                  return (
                    <div className="panel goal-card" key={plan.id}>
                      <div className="goal-card-head">
                        <span className={`budget-badge ${done ? "ok" : "warn"}`}>
                          {done ? "Pagada" : `Cuota ${plan.paidInstallments}/${plan.installments}`}
                        </span>
                        <button
                          className="icon-btn"
                          onClick={() => onDeleteInstallment(plan.id)}
                          title="Eliminar compra en cuotas"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <h3>{plan.title}</h3>
                      <div className="goal-numbers">
                        <strong>{ars(perQuotaArs)}</strong>
                        <span>por mes · {plan.category}</span>
                      </div>
                      <div className="progress">
                        <i className={done ? "bar-ok" : ""} style={{ width: `${pct}%` }} />
                      </div>
                      <div className="goal-foot">
                        <span>
                          {done
                            ? "Finalizada"
                            : `Terminás en ${formatMonthLabel(endMonth).toLowerCase()} · Faltan ${ars(perQuotaArs * remaining)}`}
                        </span>
                        {!done && (
                          <button type="button" onClick={() => onMarkInstallmentPaid(plan.id)}>
                            + Marcar paga
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="panel" style={{ gridColumn: "1 / -1" }}>
                  <div className="empty-state">
                    Todavía no cargaste compras en cuotas. Agregá la primera desde el panel izquierdo.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (tabId === "cash") {
      return (
        <div>
          <div className="sim-layout">
            <div className="panel sim-form">
              <h2>Compará las dos opciones</h2>
              <p className="muted">
                Ingresá el precio al contado y el total en cuotas en pesos para saber cuál te conviene realmente.
              </p>

              <label>
                Precio al contado / transferencia ($ARS)
                <div className="input-money">
                  <span>$</span>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={cashPrice}
                    onChange={(e) => setCashPrice(e.target.value)}
                  />
                </div>
              </label>

              <label>
                Precio total en cuotas ($ARS)
                <div className="input-money">
                  <span>$</span>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={installmentsTotal}
                    onChange={(e) => setInstallmentsTotal(e.target.value)}
                  />
                </div>
              </label>

              <div className="sim-two-col">
                <label>
                  Cantidad de cuotas
                  <div className="input-money">
                    <span>#</span>
                    <input
                      type="number"
                      min="1"
                      max="48"
                      value={quotaCount}
                      onChange={(e) => setQuotaCount(e.target.value)}
                    />
                  </div>
                </label>

                <label>
                  <span className="title-with-help">
                    Inflación anual (fija)
                    <ToolHelp text="Valor de referencia fijo del 33,1% anual. Con inflación, una cuota futura 'pesa' menos que pagar todo hoy." />
                  </span>
                  <div className="input-locked">
                    <Lock size={12} />
                    <strong>{inflationLabelEs}% anual</strong>
                  </div>
                </label>
              </div>

              <div className="chip-row">
                <span className="chip-label">Cuotas:</span>
                {["3", "6", "9", "12", "18"].map((q) => (
                  <button
                    key={q}
                    type="button"
                    className={`chip ${quotaCount === q ? "chip-selected" : ""}`}
                    onClick={() => setQuotaCount(q)}
                  >
                    {q} cuotas
                  </button>
                ))}
              </div>
            </div>

            <div className={`sim-result verdict-card ${cashCalc.winner}`}>
              <div className="sim-result-icon">
                <Scale size={20} />
              </div>
              <span>VEREDICTO EN PLATA DE HOY</span>
              <strong className="sim-big-time">
                {!cashCalc.valid
                  ? "Completá los datos"
                  : cashCalc.winner === "installments"
                  ? "Conviene en CUOTAS"
                  : cashCalc.winner === "cash"
                  ? "Conviene al CONTADO"
                  : "Da casi lo mismo"}
              </strong>

              {cashCalc.valid ? (
                <>
                  <p>
                    {cashCalc.winner === "installments"
                      ? `Traídas a plata de hoy (con ${inflationLabelEs}% de inflación anual), las cuotas equivalen a ${ars(cashCalc.presentValue)}. Te ahorrás aprox. ${ars(cashCalc.realDiff)} (${cashCalc.realDiffPct}%) frente al contado.`
                      : cashCalc.winner === "cash"
                      ? `Las cuotas traídas a plata de hoy equivalen a ${ars(cashCalc.presentValue)}. Pagando al contado te ahorrás aprox. ${ars(cashCalc.realDiff)} (${cashCalc.realDiffPct}%).`
                      : `Las dos opciones valen prácticamente lo mismo en plata de hoy (${ars(cashCalc.presentValue)} vs. ${ars(Number(cashPrice) || 0)}). Elegí según tu comodidad de efectivo.`}
                  </p>

                  <div className="sim-metrics">
                    <div>
                      <small>Valor de cada cuota</small>
                      <strong>
                        {quotaCount} × {ars(cashCalc.perInstallment)}
                      </strong>
                    </div>
                    <div>
                      <small>Recargo en el ticket</small>
                      <strong className={cashCalc.nominalSurchargePct > 0 ? "" : "text-green"}>
                        {cashCalc.nominalSurchargePct <= 0
                          ? "Sin recargo (0%)"
                          : `+${cashCalc.nominalSurchargePct}%`}
                      </strong>
                    </div>
                    <div>
                      <small>Costo real en plata de hoy</small>
                      <strong>{ars(cashCalc.presentValue)}</strong>
                    </div>
                    <div>
                      <small>Diferencia real estimada</small>
                      <strong className="text-green">{ars(cashCalc.realDiff)}</strong>
                    </div>
                  </div>

                  <div className="sim-note">
                    Tip BILLE: incluso cuando las cuotas convienen matemáticamente, revisá antes tu{" "}
                    <strong>Radar de cuotas</strong> para asegurarte de que no te ahoguen el mes que viene.
                  </div>
                </>
              ) : (
                <p>Ingresá el precio al contado y el precio financiado para comparar.</p>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (tabId === "hours") {
      return (
        <div>
          <div className="sim-layout">
            <div className="panel sim-form">
              <h2>¿Cuánto tiempo de laburo te sale?</h2>
              <p className="muted">
                Convertí cualquier precio en horas y días reales de tu esfuerzo antes de comprar.
              </p>

              <label>
                <span className="title-with-help">
                  Tu ingreso mensual ($ARS)
                  <ToolHelp text="Tu plata mensual en mano (sueldo, changas o freelance). Se guarda solo en tu navegador." />
                </span>
                <div className="input-money">
                  <span>$</span>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={workProfile.monthlyIncomeArs || ""}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      onUpdateWorkProfile({
                        ...workProfile,
                        monthlyIncomeArs: Number.isFinite(val) && val > 0 ? Math.round(val) : 0,
                      });
                    }}
                  />
                </div>
              </label>

              {monthlyIncomeArs > 0 && (
                <button
                  type="button"
                  className="text-btn"
                  style={{ marginTop: 6 }}
                  onClick={() =>
                    onUpdateWorkProfile({
                      ...workProfile,
                      monthlyIncomeArs,
                    })
                  }
                >
                  <Sparkles size={12} /> Usar mis ingresos registrados del mes ({ars(monthlyIncomeArs)})
                </button>
              )}

              <label>
                Horas que trabajás por semana
                <div className="input-money">
                  <span>hs</span>
                  <input
                    type="number"
                    min="1"
                    max="90"
                    value={workProfile.weeklyHours}
                    onChange={(e) => {
                      const h = Number(e.target.value);
                      if (Number.isFinite(h) && h > 0) {
                        onUpdateWorkProfile({ ...workProfile, weeklyHours: h });
                      }
                    }}
                  />
                </div>
              </label>

              <div className="chip-row">
                <span className="chip-label">Jornada:</span>
                {[20, 30, 40, 45].map((h) => (
                  <button
                    key={h}
                    type="button"
                    className={`chip ${workProfile.weeklyHours === h ? "chip-selected" : ""}`}
                    onClick={() => onUpdateWorkProfile({ ...workProfile, weeklyHours: h })}
                  >
                    {h} hs/sem
                  </button>
                ))}
              </div>

              <label>
                ¿Qué querés comprar?
                <input
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="Ej. Zapatillas, recital, celular..."
                />
              </label>

              <label>
                Precio del producto ($ARS)
                <div className="input-money">
                  <span>$</span>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={itemPrice}
                    onChange={(e) => setItemPrice(e.target.value)}
                  />
                </div>
              </label>

              <div className="chip-row">
                <span className="chip-label">Ejemplos:</span>
                {[
                  { label: "Salida ($30 mil)", val: "30000", name: "Salida del finde" },
                  { label: "Zapatillas ($140 mil)", val: "140000", name: "Zapatillas nuevas" },
                  { label: "Celular ($600 mil)", val: "600000", name: "Celular nuevo" },
                ].map((ex) => (
                  <button
                    key={ex.label}
                    type="button"
                    className="chip"
                    onClick={() => {
                      setItemName(ex.name);
                      setItemPrice(ex.val);
                    }}
                  >
                    {ex.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="sim-result">
              <div className="sim-result-icon">
                <Clock size={20} />
              </div>
              <span>{(itemName.trim() || "ESA COMPRA").toUpperCase()} TE CUESTA</span>
              <strong className="sim-big-time">
                {workMetrics.valid
                  ? `${workMetrics.hoursNeeded < 10 ? workMetrics.hoursNeeded.toFixed(1).replace(".", ",") : Math.round(workMetrics.hoursNeeded)} horas de laburo`
                  : "—"}
              </strong>

              {workMetrics.valid ? (
                <>
                  <p>
                    Equivale a{" "}
                    <strong>
                      {workMetrics.daysNeeded < 1
                        ? "menos de 1 jornada laboral"
                        : `${workMetrics.daysNeeded.toFixed(1).replace(".", ",")} días completos de trabajo`}
                    </strong>{" "}
                    ({workMetrics.pctOfSalary}% de tu ingreso mensual).
                  </p>

                  <div className="sim-split-box">
                    <div className="sim-split-head">
                      <span>Peso sobre tu sueldo del mes</span>
                      <strong>{privacyMode ? "••%" : `${workMetrics.pctOfSalary}%`}</strong>
                    </div>
                    <div className="progress" style={{ margin: "6px 0 4px" }}>
                      <i
                        className={
                          workMetrics.pctOfSalary <= 15
                            ? "bar-ok"
                            : workMetrics.pctOfSalary <= 35
                            ? "bar-warn"
                            : "bar-over"
                        }
                        style={{ width: `${Math.min(100, workMetrics.pctOfSalary)}%` }}
                      />
                    </div>
                    <small className="muted">
                      {workMetrics.pctOfSalary <= 10
                        ? "Impacto liviano: si entra en tu presupuesto de gustos, disfrutalo tranquilo."
                        : workMetrics.pctOfSalary <= 30
                        ? "Impacto medio: probá la regla de esperar 24 horas antes de confirmar."
                        : "Impacto alto: conviene planificarlo como una meta de ahorro o comparar alternativas."}
                    </small>
                  </div>

                  <div className="sim-metrics">
                    <div>
                      <small>Valor de 1 hora tuya</small>
                      <strong>{ars(Math.round(workMetrics.hourlyArs))}</strong>
                    </div>
                    <div>
                      <small>Valor de 1 día laboral</small>
                      <strong>{ars(Math.round(workMetrics.dailyArs))}</strong>
                    </div>
                  </div>
                </>
              ) : (
                <p>Completá tu ingreso mensual y el precio del producto para traducirlo a tiempo real.</p>
              )}
            </div>
          </div>
        </div>
      );
    }

    // tabId === "vaquita"
    return (
      <div>
        <div className="sim-layout vaquita-layout">
          <div className="panel sim-form">
            <h2>Armá La Vaquita</h2>
            <p className="muted">
              Anotá cuánto puso cada uno en pesos y BILLE calcula al toque quién le transfiere a quién.
            </p>

            <label>
              Nombre de la juntada o gasto
              <input
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                placeholder="Ej. Asado, previa, regalo, viaje..."
              />
            </label>

            <div className="vaquita-list">
              <div className="vaquita-list-head">
                <span>Participante</span>
                <span>Cuánto puso ($ARS)</span>
              </div>
              {participants.map((p) => (
                <div className="vaquita-row" key={p.id}>
                  <input
                    value={p.name}
                    onChange={(e) =>
                      setParticipants((prev) =>
                        prev.map((x) => (x.id === p.id ? { ...x, name: e.target.value } : x))
                      )
                    }
                    placeholder="Nombre"
                  />
                  <div className="input-money">
                    <span>$</span>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={p.paid}
                      onChange={(e) =>
                        setParticipants((prev) =>
                          prev.map((x) => (x.id === p.id ? { ...x, paid: e.target.value } : x))
                        )
                      }
                    />
                  </div>
                  <button
                    type="button"
                    className="delete-btn"
                    onClick={() =>
                      setParticipants((prev) => (prev.length > 2 ? prev.filter((x) => x.id !== p.id) : prev))
                    }
                    disabled={participants.length <= 2}
                    title="Quitar participante"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={addParticipant} className="vaquita-add-form">
              <input
                value={newPersonName}
                onChange={(e) => setNewPersonName(e.target.value)}
                placeholder="Agregar amigo (ej. Lucas)"
              />
              <button type="submit" className="secondary-btn">
                <Plus size={14} /> Sumar
              </button>
            </form>
          </div>

          <div className="panel vaquita-result">
            <div className="panel-head">
              <div>
                <h2>¿Cómo quedan las cuentas?</h2>
                <p>Dividido en partes iguales entre {vaquitaCalc.balances.length} personas</p>
              </div>
              <button type="button" className="secondary-btn" onClick={handleCopyVaquita}>
                {copiedSummary ? <Check size={14} /> : <Copy size={14} />}
                <span>{copiedSummary ? "¡Copiado!" : "Copiar para WhatsApp"}</span>
              </button>
            </div>

            <div className="vaquita-summary-grid">
              <div className="vaquita-stat">
                <small>Total gastado</small>
                <strong>{ars(vaquitaCalc.total)}</strong>
              </div>
              <div className="vaquita-stat accent">
                <small>Pone cada uno</small>
                <strong>{ars(vaquitaCalc.perPerson)}</strong>
              </div>
            </div>

            <div className="vaquita-section">
              <h4>Quién le transfiere a quién</h4>
              {vaquitaCalc.transfers.length > 0 ? (
                <div className="transfer-list">
                  {vaquitaCalc.transfers.map((tr, idx) => (
                    <div className="transfer-item" key={`${tr.from}-${tr.to}-${idx}`}>
                      <div className="transfer-people">
                        <strong>{tr.from}</strong>
                        <ArrowRight size={14} className="transfer-arrow" />
                        <strong className="text-green">{tr.to}</strong>
                      </div>
                      <span className="transfer-amount">{ars(tr.amount)}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="vaquita-even">
                  <CheckCircle2 size={16} />
                  <span>¡Están todos a mano! Nadie le debe plata a nadie.</span>
                </div>
              )}
            </div>

            <div className="vaquita-section">
              <h4>Registrar solo tu parte en BILLE</h4>
              <div className="sim-two-col" style={{ marginBottom: 10 }}>
                <label className="mini-field">
                  Categoría
                  <select value={vaquitaCategory} onChange={(e) => setVaquitaCategory(e.target.value)}>
                    {EXPENSE_CATEGORIES.filter((c) => c !== "Ahorro").map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label className="mini-field">
                  Método de pago
                  <select
                    value={vaquitaMethod}
                    onChange={(e) => setVaquitaMethod(e.target.value as PaymentMethod)}
                  >
                    {PAYMENT_METHODS.map((pm) => (
                      <option key={pm} value={pm}>{pm}</option>
                    ))}
                  </select>
                </label>
              </div>
              <button
                type="button"
                className="primary-btn wide"
                disabled={vaquitaCalc.perPerson <= 0}
                onClick={handleLogMyShare}
              >
                <Plus size={15} /> Registrar mi parte ({ars(vaquitaCalc.perPerson)}) en Movimientos
              </button>
              {vaquitaFeedback && <div className="data-feedback">{vaquitaFeedback}</div>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">HERRAMIENTAS Y SIMULADORES</div>
          <h1>Herramientas financieras</h1>
          <p>Deslizá el carrusel o tocá cualquier tarjeta para superponer la herramienta que necesites.</p>
        </div>
        <div className="carousel-counter-pill">
          <span>{activeToolIndex + 1} / {toolsMeta.length}</span>
        </div>
      </div>

      {/* =====================================================
          CAROUSEL DECK SELECTOR (OVERLAPPING CARDS)
          ===================================================== */}
      <div className="tools-carousel-shell" role="tablist" aria-label="Carrusel de herramientas financieras">
        <button
          type="button"
          className="carousel-arrow prev"
          onClick={() => stepCarousel(-1)}
          aria-label="Herramienta anterior"
        >
          <ChevronLeft size={18} />
        </button>

        <div className="tools-carousel-viewport">
          {toolsMeta.map((tool, index) => {
            const Icon = tool.icon;
            const offset = getCircularOffset(index, activeToolIndex, toolsMeta.length);
            const absOffset = Math.abs(offset);
            const posClass =
              offset === 0
                ? "is-center"
                : offset === -1
                ? "is-left-1"
                : offset === 1
                ? "is-right-1"
                : offset === -2
                ? "is-left-2"
                : offset === 2
                ? "is-right-2"
                : "is-hidden";

            return (
              <button
                key={tool.id}
                type="button"
                role="tab"
                aria-selected={offset === 0}
                tabIndex={absOffset <= 2 ? 0 : -1}
                className={`carousel-tool-card accent-${tool.accent} ${posClass}`}
                onClick={() => onChangeTab(tool.id)}
              >
                <div className="ctc-top">
                  <div className={`ctc-icon ${tool.accent}`}>
                    <Icon size={17} />
                  </div>
                  <span className="ctc-tag">{tool.tag}</span>
                  {tool.badge && <em className="tool-tab-badge">{tool.badge}</em>}
                </div>
                <strong className="ctc-title">{tool.label}</strong>
                <span className="ctc-desc">{tool.shortDesc}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="carousel-arrow next"
          onClick={() => stepCarousel(1)}
          aria-label="Siguiente herramienta"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Carousel dots */}
      <div className="carousel-dots" aria-label="Selector rápido de herramientas">
        {toolsMeta.map((tool) => (
          <button
            key={tool.id}
            type="button"
            className={`carousel-dot ${activeTab === tool.id ? "active" : ""}`}
            onClick={() => onChangeTab(tool.id)}
            title={tool.label}
            aria-label={tool.label}
          />
        ))}
      </div>

      {/* =====================================================
          OVERLAPPING DECK STAGE (NEW TOOL OVERLAPS PREVIOUS)
          ===================================================== */}
      <div className={`tools-stage-stack ${prevTab ? "is-transitioning" : ""}`}>
        {prevTab && prevTab !== activeTab && (
          <div className="tool-layer tool-layer-under" aria-hidden="true">
            {renderToolContent(prevTab)}
          </div>
        )}
        <div
          className={`tool-layer tool-layer-over ${prevTab ? `anim-${slideDir}` : "anim-idle"}`}
          key={activeTab}
        >
          {renderToolContent(activeTab)}
        </div>
      </div>
    </>
  );
}
