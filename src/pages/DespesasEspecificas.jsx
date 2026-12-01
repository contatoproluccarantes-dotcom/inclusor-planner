import { useState, useEffect, useMemo, useCallback } from "react";
import { backend } from "@/api/client";
import { Menu, Loader2, FileDown, Calendar, TrendingUp, AlertTriangle, X } from "lucide-react";
import Sidebar from "@/components/dashboard/Sidebar";
import MobileBackButton from "@/components/MobileBackButton";
import ExpenseCategoryCard from "@/components/despesas/ExpenseCategoryCard";
import ExpenseFAB from "@/components/despesas/ExpenseFAB";
import QuickExpenseForm from "@/components/despesas/QuickExpenseForm";
import RepeatExpenseSheet from "@/components/despesas/RepeatExpenseSheet";
import ReceiptUpload from "@/components/despesas/ReceiptUpload";
import EmptyExpenses from "@/components/despesas/EmptyExpenses";
import { EXPENSE_CATEGORIES, getCurrentMonthYear, getPreviousMonthYear, formatCurrency, getCategoryMeta } from "@/data/expenseCategories";
import { exportExpenseReport } from "@/lib/expenseReport";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { getDevPreviewPlan } from "@/lib/devPreview";

const MONTH_NAMES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

export default function DespesasEspecificas() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [expenses, setExpenses] = useState([]);
  const [plan, setPlan] = useState(null);
  const [activeSheet, setActiveSheet] = useState(null);
  const [alertMsg, setAlertMsg] = useState(null);
  const [seeded, setSeeded] = useState(false);

  const currentMY = getCurrentMonthYear();
  const lastMY = getPreviousMonthYear(currentMY);

  const loadExpenses = useCallback(async (userId) => {
    const data = await backend.entities.Expense.filter({ created_by_id: userId }, "-date", 200);
    return data;
  }, []);

  const syncToPlan = useCallback(async (allExpenses, existingPlan) => {
    if (!existingPlan) return;
    // Aggregate expenses by category for current month and update UserPlan fields
    const updates = {};
    EXPENSE_CATEGORIES.forEach((cat) => {
      const catExpenses = allExpenses.filter((e) => e.category === cat.id);
      const monthExpenses = catExpenses.filter((e) => e.month_year === currentMY);
      const total = monthExpenses.reduce((a, e) => a + (e.amount || 0), 0);
      if (cat.planField && total > 0) {
        updates[cat.planField] = total;
      }
    });
    // Also update total_expenses
    const monthTotal = allExpenses
      .filter((e) => e.month_year === currentMY)
      .reduce((a, e) => a + (e.amount || 0), 0);
    if (monthTotal > 0) {
      updates.total_expenses = monthTotal;
    }
    if (Object.keys(updates).length > 0) {
      try {
        await backend.entities.UserPlan.update(existingPlan.id, updates);
      } catch (e) {
        console.error("Erro ao sincronizar com plano:", e);
      }
    }
  }, [currentMY]);

  // Seed expenses from UserPlan aggregate values if no Expense records exist
  const seedFromPlan = useCallback(async (existingPlan) => {
    if (!existingPlan || seeded) return false;
    if (!existingPlan.basic_interview_complete) return false;
    const records = [];
    const today = new Date().toISOString().split("T")[0];
    const my = currentMY;

    EXPENSE_CATEGORIES.forEach((cat) => {
      const val = existingPlan[cat.planField];
      if (val && val > 0) {
        records.push({
          category: cat.id,
          subcategory: cat.subcategories?.[0] || null,
          amount: val,
          date: today,
          is_recurring: true,
          origin: "chat",
          notes: "Captado na conversa com o Planner",
          month_year: my,
          receipt_url: null,
        });
      }
    });

    if (records.length > 0) {
      try {
        await backend.entities.Expense.bulkCreate(records);
        return true;
      } catch (e) {
        console.error("Erro ao semear despesas:", e);
      }
    }
    return false;
  }, [currentMY, seeded]);

  useEffect(() => {
    let mounted = true;
    let unsubscribe = null;

    const devPlan = getDevPreviewPlan();
    if (devPlan !== undefined) {
      if (mounted) { setPlan(devPlan); setExpenses([]); setLoading(false); }
      return () => { mounted = false; };
    }

    (async () => {
      try {
        const me = await backend.auth.me();
        if (!me) { setLoading(false); return; }

        const plans = await backend.entities.UserPlan.filter({ created_by_id: me.id }, "-created_date", 1);
        const existingPlan = plans && plans.length > 0 ? plans[0] : null;
        if (mounted) setPlan(existingPlan);

        let expData = await loadExpenses(me.id);

        // If no expenses but plan has aggregate values, seed from plan
        if ((!expData || expData.length === 0) && existingPlan) {
          const didSeed = await seedFromPlan(existingPlan);
          if (didSeed && mounted) {
            setSeeded(true);
            expData = await loadExpenses(me.id);
          }
        }

        if (mounted) setExpenses(expData || []);
      } catch (e) {
        console.error("Erro ao carregar despesas:", e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    unsubscribe = backend.entities.Expense.subscribe((event) => {
      if (event.type === "create") {
        setExpenses((prev) => prev.some((e) => e.id === event.data.id) ? prev : [event.data, ...prev]);
      } else if (event.type === "update") {
        setExpenses((prev) => prev.map((e) => e.id === event.data.id ? event.data : e));
      } else if (event.type === "delete") {
        setExpenses((prev) => prev.filter((e) => e.id !== event.data.id));
      }
    });

    return () => { mounted = false; if (unsubscribe) unsubscribe(); };
  }, [loadExpenses, seedFromPlan]);

  const { pullDistance, refreshing: ptrRefreshing } = usePullToRefresh(async () => {
    const devPlan = getDevPreviewPlan();
    if (devPlan !== undefined) { setPlan(devPlan); setExpenses([]); return; }
    try {
      const me = await backend.auth.me();
      if (!me) return;
      const [plans, expData] = await Promise.all([
        backend.entities.UserPlan.filter({ created_by_id: me.id }, "-created_date", 1),
        backend.entities.Expense.filter({ created_by_id: me.id }, "-date", 200),
      ]);
      setPlan(plans?.[0] || null);
      setExpenses(expData || []);
    } catch (e) { /* keep current data on error */ }
  });

  // Sync to plan when expenses change
  useEffect(() => {
    if (expenses.length > 0 && plan) {
      syncToPlan(expenses, plan);
    }
  }, [expenses, plan, syncToPlan]);

  const categorySummaries = useMemo(() => {
    const summaries = {};
    EXPENSE_CATEGORIES.forEach((cat) => {
      const monthExpenses = expenses.filter((e) => e.category === cat.id && e.month_year === currentMY);
      const lastMonthExpenses = expenses.filter((e) => e.category === cat.id && e.month_year === lastMY);
      const total = monthExpenses.reduce((a, e) => a + (e.amount || 0), 0);
      const lastMonthTotal = lastMonthExpenses.reduce((a, e) => a + (e.amount || 0), 0);
      const recurring = monthExpenses.some((e) => e.is_recurring);
      summaries[cat.id] = { total, count: monthExpenses.length, lastMonthTotal, recurring };
    });
    return summaries;
  }, [expenses, currentMY, lastMY]);

  const monthTotal = useMemo(() => {
    return expenses
      .filter((e) => e.month_year === currentMY)
      .reduce((a, e) => a + (e.amount || 0), 0);
  }, [expenses, currentMY]);

  const lastMonthTotal = useMemo(() => {
    return expenses
      .filter((e) => e.month_year === lastMY)
      .reduce((a, e) => a + (e.amount || 0), 0);
  }, [expenses, lastMY]);

  const monthChangePct = lastMonthTotal > 0 ? ((monthTotal - lastMonthTotal) / lastMonthTotal) * 100 : 0;

  const handleSaveExpense = async (data) => {
    // Optimistically append so the UI updates instantly on slow connections.
    const tempId = `temp-${Date.now()}`;
    setExpenses((prev) => [{ ...data, id: tempId }, ...prev]);
    try {
      const created = await backend.entities.Expense.create(data);
      // Replace the optimistic temp item with the real record, or drop it if
      // the subscription already synced the real one in.
      setExpenses((prev) => {
        const realExists = prev.some((e) => e.id === created.id);
        return realExists
          ? prev.filter((e) => e.id !== tempId)
          : prev.map((e) => (e.id === tempId ? created : e));
      });
      // Check for alert
      const cat = data.category;
      const lastMonthCatTotal = expenses
        .filter((e) => e.category === cat && e.month_year === lastMY)
        .reduce((a, e) => a + (e.amount || 0), 0);
      if (lastMonthCatTotal > 0) {
        const currentCatTotal = expenses
          .filter((e) => e.category === cat && e.month_year === currentMY)
          .reduce((a, e) => a + (e.amount || 0), 0) + data.amount;
        const changePct = ((currentCatTotal - lastMonthCatTotal) / lastMonthCatTotal) * 100;
        if (changePct >= 20) {
          const meta = getCategoryMeta(cat);
          setAlertMsg(`${meta.label} ficou ${changePct.toFixed(0)}% mais cara este mês. Quer ajustar a projeção do seu plano?`);
        }
      }
      setActiveSheet(null);
    } catch (e) {
      // Rollback the optimistic item on failure
      setExpenses((prev) => prev.filter((e) => e.id !== tempId));
      console.error("Erro ao salvar despesa:", e);
    }
  };

  const handleReport = () => {
    const year = new Date().getFullYear();
    exportExpenseReport(expenses, plan, year);
  };

  const monthLabel = `${MONTH_NAMES[parseInt(currentMY.split("-")[1]) - 1]} ${currentMY.split("-")[0]}`;

  const shell = (content) => (
    <div className="min-h-screen flex" style={{ background: "linear-gradient(135deg, #f8f4ff 0%, #f0f9ff 100%)" }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center gap-4 px-5 py-4 border-b border-purple-100 bg-white/60 backdrop-blur-sm sticky top-0 z-20 safe-area-top">
          <MobileBackButton />
          <button onClick={() => setSidebarOpen(true)} className="md:hidden text-muted-foreground hover:text-foreground transition-colors">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-black text-foreground" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Suas <span className="text-purple-700">Despesas</span> Específicas
            </h1>
            <p className="text-xs text-muted-foreground hidden md:block">{monthLabel}</p>
          </div>
          <button
            onClick={handleReport}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white shadow-sm hover:opacity-90 transition-opacity"
            style={{ background: "hsl(var(--brand))" }}>
            <FileDown className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Relatório do ano</span>
          </button>
        </header>
        {(pullDistance > 0 || ptrRefreshing) && (
          <div className="flex items-center justify-center overflow-hidden transition-all" style={{ height: `${pullDistance}px` }}>
            <Loader2 className={`w-5 h-5 text-purple-500 ${ptrRefreshing ? "animate-spin" : ""}`} />
          </div>
        )}
        {content}
        <footer className="text-center py-5 text-xs text-muted-foreground border-t border-purple-100">
          © 2026 Inclusor · Todos os direitos reservados
        </footer>
      </div>
      <ExpenseFAB onAction={(action) => setActiveSheet(action)} />
    </div>
  );

  if (loading) {
    return shell(
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
      </div>
    );
  }

  if (!plan || !plan.basic_interview_complete) {
    return shell(<EmptyExpenses />);
  }

  return shell(
    <main className="flex-1 flex flex-col gap-5 px-5 py-5 max-w-2xl w-full mx-auto pb-24">
      {/* Month summary */}
      <div className="rounded-[64px] p-5 text-white shadow-lg animate-fade-in-up" style={{ background: "hsl(var(--brand))" }}>
        <div className="flex items-center gap-2 mb-2">
          <Calendar className="w-4 h-4" />
          <p className="text-sm font-bold">{monthLabel}</p>
        </div>
        <p className="text-3xl font-black mb-1">{formatCurrency(monthTotal)}</p>
        <div className="flex items-center gap-2">
          {lastMonthTotal > 0 ? (
            <div className={`flex items-center gap-1 text-xs font-semibold ${monthChangePct > 0 ? "text-orange-200" : "text-green-200"}`}>
              {monthChangePct > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingUp className="w-3 h-3 rotate-180" />}
              {monthChangePct > 0 ? "+" : ""}{monthChangePct.toFixed(0)}% vs mês anterior
            </div>
          ) : (
            <p className="text-xs opacity-80">Total de despesas neste mês</p>
          )}
        </div>
      </div>

      {/* Alert */}
      {alertMsg && (
        <div className="flex items-start gap-2 rounded-2xl border border-orange-200 bg-orange-50 p-4 animate-fade-in-up">
          <AlertTriangle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm text-orange-800 font-medium">{alertMsg}</p>
          </div>
          <button onClick={() => setAlertMsg(null)} className="text-orange-400 hover:text-orange-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Category cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {EXPENSE_CATEGORIES.map((cat) => (
          <ExpenseCategoryCard
            key={cat.id}
            category={cat.id}
            summary={categorySummaries[cat.id] || { total: 0, count: 0, lastMonthTotal: 0, recurring: false }}
            onAdd={() => setActiveSheet("quick")}
          />
        ))}
      </div>

      {/* Recent transactions */}
      <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm animate-fade-in-up">
        <h2 className="font-bold text-foreground text-base mb-3">Lançamentos recentes</h2>
        {expenses.filter((e) => e.month_year === currentMY).length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">Nenhum lançamento neste mês ainda. Toque no + para adicionar.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {expenses
              .filter((e) => e.month_year === currentMY)
              .slice(0, 10)
              .map((exp) => {
                const meta = getCategoryMeta(exp.category);
                return (
                  <div key={exp.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-muted/30">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0" style={{ background: `${meta.color}15` }}>
                      {meta.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {meta.label}{exp.subcategory ? ` · ${exp.subcategory}` : ""}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {new Date(exp.date).toLocaleDateString("pt-BR")} · {exp.origin === "chat" ? "Chat" : exp.origin === "ocr" ? "Recibo" : exp.origin === "repeat" ? "Repetido" : "Manual"}
                      </p>
                    </div>
                    <p className="text-sm font-bold" style={{ color: meta.color }}>{formatCurrency(exp.amount)}</p>
                  </div>
                );
              })}
          </div>
        )}
      </div>

      {/* Sheets */}
      {activeSheet === "quick" && (
        <QuickExpenseForm onSave={handleSaveExpense} onClose={() => setActiveSheet(null)} />
      )}
      {activeSheet === "repeat" && (
        <RepeatExpenseSheet expenses={expenses} onRepeat={handleSaveExpense} onClose={() => setActiveSheet(null)} />
      )}
      {activeSheet === "receipt" && (
        <ReceiptUpload onSave={handleSaveExpense} onClose={() => setActiveSheet(null)} />
      )}
    </main>
  );
}