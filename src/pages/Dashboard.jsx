import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { backend } from "@/api/client";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Calendar, Menu, Users, PiggyBank, FileText, Loader2, Briefcase, Receipt, Sliders, CalendarDays, Trophy } from "lucide-react";
import Sidebar from "@/components/dashboard/Sidebar";
import EmptyDashboard from "@/components/dashboard/EmptyDashboard";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { getDevPreviewPlan } from "@/lib/devPreview";

const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

const CATEGORY_META = [
{ key: "terapias", label: "Terapias", color: "#6b38d4" },
{ key: "educacao", label: "Educação", color: "#0058be" },
{ key: "adaptacoes", label: "Adaptações", color: "#8B5CF6" },
{ key: "cuidados_adulto", label: "Cuidados adulto", color: "#3B82F6" },
{ key: "aposentadoria_pais", label: "Aposentadoria", color: "#6366F1" }];


function fmt(v) {
  return (v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const val = payload[0]?.value;
  return (
    <div className="bg-white rounded-2xl shadow-xl border border-purple-100 p-4 min-w-[140px]">
      <p className="font-bold text-foreground mb-1">{label}</p>
      <p className="text-xs text-muted-foreground">Acumulado: <span className="font-semibold text-purple-600">{fmt(val)}</span></p>
    </div>);

}

export default function Dashboard() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState(null);
  // Nome do responsável (pai/mãe/cuidador) que criou a conta — usado na saudação.
  const [guardianName, setGuardianName] = useState("");

  useEffect(() => {
    let mounted = true;
    let unsubscribe = null;

    const devPlan = getDevPreviewPlan();
    if (devPlan !== undefined) {
      if (mounted) {setPlan(devPlan);setLoading(false);}
      return () => {mounted = false;};
    }

    (async () => {
      try {
        const me = await backend.auth.me();
        const plans = me ? await backend.entities.UserPlan.filter({ created_by_id: me.id }, "-created_date", 20) : [];
        if (mounted) {
          setGuardianName(me?.full_name ? String(me.full_name).split(" ")[0] : "");
          setPlan(plans && plans.length > 0 ? plans[0] : null);
        }
      } catch (e) {
        if (mounted) setPlan(null);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    unsubscribe = backend.entities.UserPlan.subscribe((event) => {
      if (event.type === "create" || event.type === "update") {
        setPlan((prev) => {
          const updated = event.data;
          if (!prev) return updated;
          return new Date(updated.updated_date || 0) >= new Date(prev.updated_date || 0) ? updated : prev;
        });
      }
    });
    return () => {mounted = false;if (unsubscribe) unsubscribe();};
  }, []);

  const { pullDistance, refreshing: ptrRefreshing } = usePullToRefresh(async () => {
    const devPlan = getDevPreviewPlan();
    if (devPlan !== undefined) {setPlan(devPlan);return;}
    try {
      const me = await backend.auth.me();
      const plans = me ? await backend.entities.UserPlan.filter({ created_by_id: me.id }, "-created_date", 20) : [];
      setPlan(plans && plans.length > 0 ? plans[0] : null);
    } catch (e) {/* keep current plan on error */}
  });

  const vm = useMemo(() => {
    if (!plan || !plan.basic_interview_complete) return null;
    const childName = plan.child_name || "sua criança";
    const childAge = plan.child_age;
    const monthlyGoal = plan.monthly_savings_needed || 0;
    const totalProjection = plan.total_30year_projection || 0;
    const projections = plan.projections_by_category || {};
    const portfolio = plan.portfolio_suggestion || [];
    const investmentCapacity = plan.investment_capacity || 0;
    const yearsToAdulthood = plan.years_to_adulthood || 18 - (childAge || 0);

    const chartData = MONTHS.map((m, i) => ({ mes: m, acumulado: Math.round(monthlyGoal * (i + 1)) }));

    const categories = CATEGORY_META.
    map((c) => ({ ...c, value: projections[c.key] || 0 })).
    filter((c) => c.value > 0);
    const catTotal = categories.reduce((a, c) => a + c.value, 0);

    const milestones = [];
    if (projections.terapias) milestones.push({ age: (childAge || 0) + 2, label: "Terapias e reabilitação", value: projections.terapias });
    if (projections.educacao) milestones.push({ age: (childAge || 0) + 4, label: "Educação especializada", value: projections.educacao });
    if (projections.adaptacoes) milestones.push({ age: (childAge || 0) + 6, label: "Adaptações residenciais", value: projections.adaptacoes });
    if (projections.cuidados_adulto) milestones.push({ age: 18, label: "Transição para vida adulta", value: projections.cuidados_adulto });
    if (projections.aposentadoria_pais) milestones.push({ age: (childAge || 0) + yearsToAdulthood + 5, label: "Aposentadoria dos pais", value: projections.aposentadoria_pais });

    const diag = plan.diagnosis;
    const diagReason = plan.diagnosis_reason || "";
    let status;
    if (diag === "verde") {
      status = { color: "bg-green-400", label: "Você está no caminho certo 🟢", text: "text-green-700", bg: "bg-green-50 border-green-200" };
    } else if (diag === "amarelo") {
      status = { color: "bg-yellow-400", label: "Atenção necessária 🟡", text: "text-yellow-700", bg: "bg-yellow-50 border-yellow-200" };
    } else if (diag === "laranja") {
      status = { color: "bg-orange-400", label: "Vamos reforçar o plano 🟠", text: "text-orange-700", bg: "bg-orange-50 border-orange-200" };
    } else if (diag === "vermelho") {
      status = { color: "bg-red-400", label: "Ação urgente 🔴", text: "text-red-700", bg: "bg-red-50 border-red-200" };
    } else if (monthlyGoal > 0 && investmentCapacity >= monthlyGoal) {
      status = { color: "bg-green-400", label: "Você está no caminho 🟢", text: "text-green-700", bg: "bg-green-50 border-green-200" };
    } else if (monthlyGoal > 0 && investmentCapacity >= monthlyGoal * 0.7) {
      status = { color: "bg-yellow-400", label: "Vale ajustar o orçamento 🟡", text: "text-yellow-700", bg: "bg-yellow-50 border-yellow-200" };
    } else {
      status = { color: "bg-red-400", label: "Vamos ajustar juntos 🔴", text: "text-red-700", bg: "bg-red-50 border-red-200" };
    }

    const fundingPct = monthlyGoal > 0 ? Math.min(100, investmentCapacity / monthlyGoal * 100) : 0;

    return { childName, childAge, monthlyGoal, totalProjection, chartData, categories, catTotal, milestones, portfolio, status, fundingPct, investmentCapacity, diagReason };
  }, [plan]);

  const shell = (content) =>
  <div className="min-h-screen flex bg-background">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center gap-4 px-5 md:px-8 py-5 md:py-7 sticky top-0 z-20 bg-background safe-area-top">
          <button onClick={() => setSidebarOpen(true)} className="md:hidden text-mTextMuted hover:text-mText transition-colors">
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl md:text-[34px] font-extrabold tracking-tight text-mText leading-none">
              Olá, {guardianName || plan?.guardian_name || "Inclusor"}!
            </h1>
            <div className="flex items-center gap-2 mt-2">
              <span className="w-2 h-2 rounded-full bg-mGreen inline-block" />
              <p className="text-sm text-mTextMuted font-medium">
                {vm ? `Plano de ${vm.childName}${vm.childAge ? ` · ${vm.childAge} anos` : ""}` : "Vamos começar o plano do seu filho(a)"}
              </p>
            </div>
          </div>
        </header>
        {(pullDistance > 0 || ptrRefreshing) &&
      <div className="flex items-center justify-center overflow-hidden transition-all" style={{ height: `${pullDistance}px` }}>
            <Loader2 className={`w-5 h-5 text-purple-500 ${ptrRefreshing ? "animate-spin" : ""}`} />
          </div>
      }
        {content}
        <footer className="text-center py-5 text-xs text-mTextMuted">
          © 2026 Inclusor · Todos os direitos reservados
        </footer>
      </div>
    </div>;


  if (loading) {
    return shell(
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
      </div>
    );
  }

  if (!vm) {
    return shell(<EmptyDashboard />);
  }

  return shell(
    <main className="flex-1 flex flex-col gap-4 px-5 md:px-8 py-2 max-w-3xl w-full mx-auto pb-12">

      {/* Destaque — meta mensal (flat, estilo Invest) */}
      <div className="bg-card rounded-[28px] p-6 md:p-7 animate-fade-in-up">
        <div className="flex items-center gap-2 mb-3">
          <PiggyBank className="w-4 h-4 text-mGreen" />
          <p className="text-[11px] font-bold tracking-wider uppercase text-mTextMuted">Plano de {vm.childName} · meta mensal</p>
        </div>
        <p className="text-5xl font-extrabold text-mText leading-none tracking-tight">
          {fmt(vm.monthlyGoal)}<span className="text-lg font-medium text-mTextMuted">/mês</span>
        </p>
        <p className="text-sm text-mTextMuted mt-2">Meta de 30 anos: {fmt(vm.totalProjection)}</p>
        <div className="mt-5 flex items-center gap-3">
          <div className="flex-1 h-2 bg-mInput rounded-full overflow-hidden">
            <div className="h-full bg-mGreen rounded-full transition-all" style={{ width: `${vm.fundingPct.toFixed(1)}%` }} />
          </div>
          <span className="text-xs font-bold text-mGreen">{vm.fundingPct.toFixed(0)}%</span>
        </div>
        <p className="text-xs text-mTextMuted mt-2">Você pode investir {fmt(vm.investmentCapacity)}/mês hoje</p>
      </div>

      {/* Quick access squircles */}
      <div className="grid grid-cols-2 gap-3 animate-fade-in-up">
        <button
          onClick={() => navigate("/meu-plano")}
          className="relative col-span-2 flex flex-col items-start justify-between p-5 rounded-[28px] bg-card hover:bg-mInput active:scale-[0.97] transition-all text-left overflow-hidden min-h-[120px]">
          <span className="absolute top-4 right-4 text-[10px] font-bold px-2.5 py-1 rounded-full bg-mGreenLight text-mGreen">
            Plano detalhado
          </span>
          <div className="flex items-center justify-center">
            <FileText className="w-5 h-5 text-mGreen" />
          </div>
          <div className="mt-3">
            <p className="text-2xl font-extrabold text-mText leading-tight tracking-tight">Meu Plano</p>
            <p className="text-sm text-mTextMuted mt-0.5">Ver planejamento completo</p>
          </div>
        </button>

        <button
          onClick={() => navigate("/quanto-guardar-hoje")}
          className="relative col-span-1 flex flex-col items-start justify-between p-5 rounded-[28px] bg-card hover:bg-mInput active:scale-[0.97] transition-all text-left overflow-hidden min-h-[120px]">
          <div className="flex items-center justify-center">
            <PiggyBank className="w-5 h-5 text-mGreen" />
          </div>
          <div className="mt-3">
            <p className="text-sm font-bold text-foreground leading-tight">Quanto Guardar Hoje?</p>
            <p className="text-xs text-muted-foreground mt-0.5">Calcule sua meta do dia</p>
          </div>
        </button>

        <button
          onClick={() => navigate("/despesas")}
          className="relative col-span-1 flex flex-col items-start justify-between p-5 rounded-[28px] bg-card hover:bg-mInput active:scale-[0.97] transition-all text-left overflow-hidden min-h-[120px]">
          <div className="flex items-center justify-center">
            <Receipt className="w-5 h-5 text-mGreen" />
          </div>
          <div className="mt-3">
            <p className="text-sm font-bold text-foreground leading-tight">Despesas Específicas</p>
            <p className="text-xs text-muted-foreground mt-0.5">Organize seus gastos</p>
          </div>
        </button>

        <button
          onClick={() => navigate("/simulacao")}
          className="relative col-span-1 flex flex-col items-start justify-between p-5 rounded-[28px] bg-card hover:bg-mInput active:scale-[0.97] transition-all text-left overflow-hidden min-h-[120px]">
          <div className="flex items-center justify-center">
            <Sliders className="w-5 h-5 text-mGreen" />
          </div>
          <div className="mt-3">
            <p className="text-sm font-bold text-foreground leading-tight">Simule um Cenário</p>
            <p className="text-xs text-muted-foreground mt-0.5">Projeções e simulações</p>
          </div>
        </button>

        <button
          onClick={() => navigate("/linha-do-tempo")}
          className="relative col-span-1 flex flex-col items-start justify-between p-5 rounded-[28px] bg-card hover:bg-mInput active:scale-[0.97] transition-all text-left overflow-hidden min-h-[120px]">
          <div className="flex items-center justify-center">
            <CalendarDays className="w-5 h-5 text-mGreen" />
          </div>
          <div className="mt-3">
            <p className="text-sm font-bold text-foreground leading-tight">Linha do Tempo</p>
            <p className="text-xs text-muted-foreground mt-0.5">Marcos de desenvolvimento</p>
          </div>
        </button>

        <button
          onClick={() => navigate("/conquistas")}
          className="relative col-span-1 flex flex-col items-start justify-between p-5 rounded-[28px] bg-card hover:bg-mInput active:scale-[0.97] transition-all text-left overflow-hidden min-h-[120px]">
          <div className="flex items-center justify-center">
            <Trophy className="w-5 h-5 text-mGreen" />
          </div>
          <div className="mt-3">
            <p className="text-sm font-bold text-foreground leading-tight">Conquistas</p>
            <p className="text-xs text-muted-foreground mt-0.5">Seus progressos privados</p>
          </div>
        </button>

        <button
          onClick={() => navigate("/cuidador-multiplo")}
          className="relative col-span-1 flex flex-col items-start justify-between p-5 rounded-[28px] bg-card hover:bg-mInput active:scale-[0.97] transition-all text-left overflow-hidden min-h-[120px]">
          <div className="flex items-center justify-center">
            <Users className="w-5 h-5 text-mGreen" />
          </div>
          <div className="mt-3">
            <p className="text-sm font-bold text-foreground leading-tight">Modo Cuidador Múltiplo</p>
            <p className="text-xs text-muted-foreground mt-0.5">Gerencie mais de uma pessoa</p>
          </div>
        </button>
      </div>

      {/* Semaphore */}
      <div className={`rounded-[28px] px-5 py-4 flex items-center gap-3 bg-card animate-fade-in-up`}>
        <div className={`w-3 h-3 rounded-full flex-shrink-0 ${vm.status.color}`} />
        <div>
          <p className={`text-sm font-semibold ${vm.status.text}`}>{vm.status.label}</p>
          {vm.diagReason && <p className="text-xs text-muted-foreground mt-0.5">{vm.diagReason}</p>}
        </div>
      </div>

      {/* Chart */}
      <div className="bg-card rounded-[28px] p-5 animate-fade-in-up">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-bold text-foreground text-base">Trajetória de poupança</h2>
            <p className="text-xs text-muted-foreground">Acumulado projetado em 12 meses</p>
          </div>
          <span className="flex items-center gap-1 text-xs"><span className="w-3 h-0.5 bg-accentBlue inline-block rounded" />Projetado</span>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={vm.chartData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#9aa3b2" strokeOpacity={0.25} />
            <XAxis dataKey="mes" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "#9ca3af" }} axisLine={false} tickLine={false} tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="acumulado" stroke="#3B82F6" strokeWidth={2.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Category distribution */}
      {vm.categories.length > 0 &&
      <div className="bg-card rounded-[28px] p-5 animate-fade-in-up">
          <h2 className="font-bold text-foreground text-base mb-1">Distribuição do plano</h2>
          <p className="text-xs text-muted-foreground mb-4">Como o capital projetado se divide</p>
          <div className="flex flex-col gap-3">
            {vm.categories.map((c, i) => {
            const pct = vm.catTotal > 0 ? c.value / vm.catTotal * 100 : 0;
            return (
              <div key={i}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: c.color }} />
                      <span className="font-semibold text-foreground">{c.label}</span>
                    </div>
                    <span className="font-bold text-foreground">{fmt(c.value)} <span className="text-muted-foreground font-normal">({pct.toFixed(0)}%)</span></span>
                  </div>
                  <div className="h-2 bg-purple-50 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: c.color }} />
                  </div>
                </div>);

          })}
          </div>
        </div>
      }

      {/* Timeline */}
      {vm.milestones.length > 0 &&
      <div className="bg-card rounded-[28px] p-5 animate-fade-in-up">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-4 h-4 text-mGreen" />
            <h2 className="font-bold text-foreground text-base">Linha do tempo de {vm.childName}</h2>
          </div>
          <div className="flex flex-col gap-3">
            {vm.milestones.map((m, i, arr) => {
            const yearsLeft = m.age - (vm.childAge || 0);
            return (
              <div key={i} className="flex gap-3 items-start">
                  <div className="flex flex-col items-center gap-1 flex-shrink-0 mt-1">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: "hsl(var(--brand))" }}>
                      {m.age}
                    </div>
                    {i < arr.length - 1 && <div className="w-0.5 h-4 bg-purple-100" />}
                  </div>
                  <div className="flex-1 pb-1">
                    <p className="text-sm font-semibold text-foreground">{m.label}</p>
                    <p className="text-xs text-muted-foreground">Daqui a {Math.max(0, yearsLeft)} {yearsLeft === 1 ? "ano" : "anos"} · Meta: <span className="font-semibold text-purple-600">{fmt(m.value)}</span></p>
                  </div>
                </div>);

          })}
          </div>
        </div>
      }

      {/* Portfolio */}
      {vm.portfolio.length > 0 &&
      <div className="bg-card rounded-[28px] p-5 animate-fade-in-up">
          <div className="flex items-center gap-2 mb-4">
            <Briefcase className="w-4 h-4 text-mPurple" />
            <h2 className="font-bold text-foreground text-base">Portfólio sugerido</h2>
          </div>
          <div className="flex flex-col gap-3">
            {vm.portfolio.map((fund, i) =>
          <div key={i} className="flex items-start justify-between gap-3 pb-3 border-b border-purple-50 last:border-0 last:pb-0">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground">{fund.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{fund.description}</p>
                  <p className="text-xs text-muted-foreground mt-1">Risco: {fund.risk} · {fund.type}{fund.esg ? " · ESG ✓" : ""}</p>
                </div>
                <span className="text-sm font-bold text-purple-600 flex-shrink-0">{fmt(fund.monthly_value)}/mês</span>
              </div>
          )}
          </div>
        </div>
      }

      {/* CTA */}
      <button
        onClick={() => navigate("/planner")}
        className="w-full py-4 rounded-full text-sm font-bold text-onAccent bg-mGreen hover:opacity-90 active:scale-[0.98] transition-all animate-fade-in-up">
        Atualizar planejamento com a IA
      </button>

    </main>
  );
}