import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { backend } from "@/api/client";
import Sidebar from "@/components/dashboard/Sidebar";
import EmptyDashboard from "@/components/dashboard/EmptyDashboard";
import { Menu, Loader2, PiggyBank, TrendingUp, ArrowLeft, Check } from "lucide-react";
import { getDevPreviewPlan } from "@/lib/devPreview";

function fmt(v) {
  return (v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 2 });
}

export default function QuantoGuardarHoje() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState(null);
  const [savedToday, setSavedToday] = useState(false);

  useEffect(() => {
    let mounted = true;
    let unsubscribe = null;

    const devPlan = getDevPreviewPlan();
    if (devPlan !== undefined) {
      if (mounted) { setPlan(devPlan); setLoading(false); }
      return () => { mounted = false; };
    }

    (async () => {
      try {
        const me = await backend.auth.me();
        const plans = me ? await backend.entities.UserPlan.filter({ created_by_id: me.id }, "-created_date", 1) : [];
        if (mounted) setPlan(plans?.[0] || null);
      } catch { if (mounted) setPlan(null); }
      finally { if (mounted) setLoading(false); }
    })();
    unsubscribe = backend.entities.UserPlan.subscribe((event) => {
      if (event.type === "create" || event.type === "update") {
        setPlan((prev) => {
          if (!prev) return event.data;
          return new Date(event.data.updated_date || 0) >= new Date(prev.updated_date || 0) ? event.data : prev;
        });
      }
    });
    return () => { mounted = false; if (unsubscribe) unsubscribe(); };
  }, []);

  const vm = useMemo(() => {
    if (!plan || !plan.basic_interview_complete) return null;
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = now.getDate();
    const daysLeft = daysInMonth - today + 1;

    const monthlyGoal = plan.monthly_savings_needed || 0;
    const dailyGoal = monthlyGoal / daysInMonth;
    const investmentCapacity = plan.investment_capacity || 0;
    const dailyCapacity = investmentCapacity / daysInMonth;

    const shouldHaveSaved = dailyGoal * (today - 1);
    const remainingThisMonth = Math.max(0, monthlyGoal - shouldHaveSaved);
    const dailyNeededRestOfMonth = remainingThisMonth / daysLeft;

    const covers = dailyCapacity >= dailyGoal;
    const gap = dailyGoal - dailyCapacity;

    return {
      dailyGoal,
      dailyCapacity,
      dailyNeededRestOfMonth,
      monthlyGoal,
      investmentCapacity,
      daysInMonth,
      daysLeft,
      today,
      monthName: now.toLocaleDateString("pt-BR", { month: "long" }),
      covers,
      gap,
    };
  }, [plan]);

  const shell = (content) => (
    <div className="min-h-screen flex" style={{ background: "linear-gradient(135deg, #f8f4ff 0%, #f0f9ff 100%)" }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center gap-4 px-5 py-4 border-b border-purple-100 bg-white/60 backdrop-blur-sm sticky top-0 z-20">
          <button onClick={() => setSidebarOpen(true)} className="md:hidden text-muted-foreground hover:text-foreground transition-colors">
            <Menu className="w-5 h-5" />
          </button>
          <button onClick={() => navigate("/dashboard")} className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl md:text-2xl font-black text-foreground" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Quanto Guardar <span className="text-purple-700">Hoje</span>
            </h1>
            <p className="text-xs text-muted-foreground hidden md:block">Sua meta diária com base no plano</p>
          </div>
        </header>
        {content}
        <footer className="text-center py-5 text-xs text-muted-foreground border-t border-purple-100">
          © 2026 Inclusor · Todos os direitos reservados
        </footer>
      </div>
    </div>
  );

  if (loading) {
    return shell(
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
      </div>
    );
  }

  if (!vm) return shell(<EmptyDashboard />);

  return shell(
    <main className="flex-1 flex flex-col gap-5 px-5 py-8 max-w-md w-full mx-auto pb-12">
      {/* Hero - the daily number */}
      <div className="rounded-[64px] p-8 text-white shadow-xl text-center animate-fade-in-up" style={{ background: "hsl(var(--brand))" }}>
        <div className="flex justify-center mb-3">
          <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center">
            <PiggyBank className="w-7 h-7" />
          </div>
        </div>
        <p className="text-sm font-medium opacity-80 mb-1">Guarde hoje</p>
        <p className="text-5xl font-black leading-none mb-2">{fmt(vm.dailyGoal)}</p>
        <p className="text-xs opacity-70">
          {vm.today} de {vm.monthName} · {vm.daysLeft} {vm.daysLeft === 1 ? "dia restante" : "dias restantes"}
        </p>
      </div>

      {/* Quick action */}
      <button
        onClick={() => setSavedToday(true)}
        disabled={savedToday}
        className={`flex items-center justify-center gap-2 py-4 rounded-2xl text-sm font-bold shadow-md transition-all active:scale-[0.98] ${
          savedToday ? "bg-green-100 text-green-700 border border-green-200" : "text-white hover:opacity-90"
        }`}
        style={!savedToday ? { background: "hsl(var(--brand))" } : {}}
      >
        {savedToday ? (
          <>
            <Check className="w-4 h-4" /> Conquista de hoje registrada!
          </>
        ) : (
          <>
            <PiggyBank className="w-4 h-4" /> Já guardei hoje
          </>
        )}
      </button>

      {/* Context: capacity vs goal */}
      <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm space-y-3 animate-fade-in-up">
        <div className="flex items-center gap-2 mb-1">
          <TrendingUp className="w-4 h-4 text-purple-600" />
          <h2 className="font-bold text-foreground text-sm">Seu resumo</h2>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Meta mensal</span>
          <span className="font-bold text-foreground">{fmt(vm.monthlyGoal)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Você pode guardar/dia</span>
          <span className={`font-bold ${vm.covers ? "text-green-600" : "text-orange-600"}`}>{fmt(vm.dailyCapacity)}</span>
        </div>
        <div className="flex items-center justify-between text-sm border-t border-purple-50 pt-3">
          <span className="text-muted-foreground">Resto do mês ({vm.daysLeft} dias)</span>
          <span className="font-bold text-purple-600">{fmt(vm.dailyNeededRestOfMonth)}/dia</span>
        </div>
      </div>

      {/* Status */}
      <div className={`rounded-2xl px-5 py-4 border flex items-center gap-3 animate-fade-in-up ${
        vm.covers ? "bg-green-50 border-green-200" : "bg-orange-50 border-orange-200"
      }`}>
        <div className={`w-3 h-3 rounded-full flex-shrink-0 ${vm.covers ? "bg-green-400" : "bg-orange-400"}`} />
        <p className={`text-sm font-medium ${vm.covers ? "text-green-700" : "text-orange-700"}`}>
          {vm.covers
            ? "Sua capacidade diária cobre a meta. Você está no caminho!"
            : `Faltam ${fmt(vm.gap)}/dia para alcançar a meta. Converse com a IA para ajustar seu plano.`}
        </p>
      </div>

      {/* Back to dashboard */}
      <button
        onClick={() => navigate("/dashboard")}
        className="text-center text-xs font-semibold text-purple-600 hover:text-purple-800 transition-colors py-2"
      >
        ← Voltar ao painel
      </button>
    </main>
  );
}