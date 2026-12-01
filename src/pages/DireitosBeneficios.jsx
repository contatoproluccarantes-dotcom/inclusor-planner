import { useState, useEffect, useMemo } from "react";
import { backend } from "@/api/client";
import { Menu, Loader2, Sparkles, Info } from "lucide-react";
import Sidebar from "@/components/dashboard/Sidebar";
import EmptyDireitos from "@/components/direitos/EmptyDireitos";
import BenefitCard from "@/components/direitos/BenefitCard";
import { BENEFIT_CATEGORIES, getEligibleBenefits, getKnownCount } from "@/data/benefitsCatalog";
import { getDevPreviewPlan } from "@/lib/devPreview";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";

export default function DireitosBeneficios() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState(null);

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
        const plans = me ? await backend.entities.UserPlan.filter({ created_by_id: me.id }, "-created_date", 20) : [];
        if (mounted) setPlan(plans && plans.length > 0 ? plans[0] : null);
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
    return () => { mounted = false; if (unsubscribe) unsubscribe(); };
  }, []);

  const { pullDistance, refreshing: ptrRefreshing } = usePullToRefresh(async () => {
    const devPlan = getDevPreviewPlan();
    if (devPlan !== undefined) { setPlan(devPlan); return; }
    try {
      const me = await backend.auth.me();
      const plans = me ? await backend.entities.UserPlan.filter({ created_by_id: me.id }, "-created_date", 20) : [];
      setPlan(plans && plans.length > 0 ? plans[0] : null);
    } catch (e) { /* keep current plan on error */ }
  });

  const benefits = useMemo(() => getEligibleBenefits(plan), [plan]);
  const statuses = plan?.benefit_statuses || [];
  const knownCount = getKnownCount(statuses);
  const totalShown = benefits.length;
  const progressPct = totalShown > 0 ? Math.round((knownCount / totalShown) * 100) : 0;

  const getStatus = (benefitId) => {
    const entry = statuses.find((s) => s.benefit_id === benefitId);
    return entry?.status || "nao_visto";
  };

  const handleStatusChange = async (benefitId, newStatus) => {
    if (!plan) return;
    const currentStatuses = plan.benefit_statuses || [];
    const existing = currentStatuses.find((s) => s.benefit_id === benefitId);
    let updatedStatuses;
    if (existing) {
      updatedStatuses = currentStatuses.map((s) =>
        s.benefit_id === benefitId
          ? { ...s, status: newStatus, updated_date: new Date().toISOString() }
          : s
      );
    } else {
      updatedStatuses = [...currentStatuses, { benefit_id: benefitId, status: newStatus, updated_date: new Date().toISOString() }];
    }
    setPlan((prev) => ({ ...prev, benefit_statuses: updatedStatuses }));
    if (getDevPreviewPlan() !== undefined) return;
    try {
      await backend.entities.UserPlan.update(plan.id, { benefit_statuses: updatedStatuses });
    } catch (e) {
      console.error("Erro ao salvar status do benefício:", e);
    }
  };

  const hasProfile = plan && plan.state && plan.disability_type && plan.basic_interview_complete;

  const groupedBenefits = useMemo(() => {
    if (!hasProfile) return {};
    const grouped = {};
    BENEFIT_CATEGORIES.forEach((cat) => { grouped[cat.id] = []; });
    benefits.forEach((b) => {
      if (grouped[b.category]) grouped[b.category].push(b);
    });
    return grouped;
  }, [benefits, hasProfile]);

  const shell = (content) => (
    <div className="min-h-screen flex" style={{ background: "linear-gradient(135deg, #f8f4ff 0%, #f0f9ff 100%)" }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center gap-4 px-5 py-4 border-b border-purple-100 bg-white/60 backdrop-blur-sm sticky top-0 z-20 safe-area-top">
          <button onClick={() => setSidebarOpen(true)} className="md:hidden text-muted-foreground hover:text-foreground transition-colors">
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-foreground" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Seus <span className="text-purple-700">Direitos</span> e Benefícios
            </h1>
            <p className="text-xs text-muted-foreground hidden md:block">Personalizado para o seu perfil</p>
          </div>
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
    </div>
  );

  if (loading) {
    return shell(
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
      </div>
    );
  }

  if (!hasProfile) {
    return shell(<EmptyDireitos />);
  }

  return shell(
    <main className="flex-1 flex flex-col gap-5 px-5 py-5 max-w-2xl w-full mx-auto pb-12">
      {/* Gamification progress */}
      <div className="rounded-[64px] p-5 text-white shadow-lg animate-fade-in-up" style={{ background: "hsl(var(--brand))" }}>
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-5 h-5" />
          <p className="text-sm font-bold">Seu progresso</p>
        </div>
        <p className="text-lg font-black mb-3">
          Você já conhece {knownCount} de {totalShown} benefícios disponíveis pra você
        </p>
        <div className="flex items-center gap-2">
          <div className="flex-1 h-2 bg-white/20 rounded-full overflow-hidden">
            <div className="h-full bg-white rounded-full transition-all duration-500" style={{ width: `${Math.max(3, progressPct)}%` }} />
          </div>
          <span className="text-xs font-bold">{progressPct}%</span>
        </div>
        <p className="text-xs opacity-80 mt-2">Marque os benefícios como "Já uso", "Quero solicitar" ou "Não se aplica" para avançar.</p>
      </div>

      {/* Profile-based alert */}
      <div className="flex items-start gap-2 rounded-2xl border border-purple-100 bg-purple-50/50 p-3 animate-fade-in-up">
        <Info className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-muted-foreground leading-relaxed">
          Estes benefícios foram filtrados para o perfil: <strong className="text-purple-700">{plan.disability_type}</strong> · <strong className="text-purple-700">{plan.state}</strong>
          {plan.child_age != null && <> · {plan.child_age} anos</>}. Converse com o Planner para atualizar seu perfil e ver os cards mudarem.
        </p>
      </div>

      {/* Benefit cards by category */}
      {BENEFIT_CATEGORIES.map((cat) => {
        const catBenefits = groupedBenefits[cat.id] || [];
        if (catBenefits.length === 0) return null;
        return (
          <div key={cat.id} className="animate-fade-in-up">
            <div className="flex items-center gap-2 mb-3 px-1">
              <span className="text-lg">{cat.icon}</span>
              <h2 className="text-sm font-bold text-foreground uppercase tracking-wide">{cat.label}</h2>
            </div>
            <div className="flex flex-col gap-3">
              {catBenefits.map((benefit) => (
                <BenefitCard
                  key={benefit.id}
                  benefit={{ ...benefit, _state: plan.state }}
                  currentStatus={getStatus(benefit.id)}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>
          </div>
        );
      })}

      {/* Disclaimer */}
      <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-4 animate-fade-in-up">
        <p className="text-xs text-yellow-800 leading-relaxed">
          <strong>Importante:</strong> A elegibilidade de cada benefício depende de critérios oficiais, renda, laudo médico, estado e análise vigente dos órgãos responsáveis. O Inclusor Planner oferece informações educativas e nunca promete concessão automática. Sempre confirme com o órgão competente.
        </p>
      </div>
    </main>
  );
}