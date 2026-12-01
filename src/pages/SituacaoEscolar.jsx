import { useState, useEffect } from "react";
import { backend } from "@/api/client";
import { Menu, Loader2, GraduationCap, BookOpen, Lightbulb, DollarSign, ShieldCheck, ArrowRight, AlertCircle, CheckCircle2, Clock } from "lucide-react";
import Sidebar from "@/components/dashboard/Sidebar";
import MobileBackButton from "@/components/MobileBackButton";
import EmptyEscolar from "@/components/escolar/EmptyEscolar";
import SectionCard from "@/components/meuplano/SectionCard";
import { getDevPreviewPlan } from "@/lib/devPreview";

const SITUATION_LABELS = {
  creche: { label: "Creche", color: "text-cyan-700", bg: "bg-cyan-50 border-cyan-200" },
  escola_regular: { label: "Escola regular", color: "text-purple-700", bg: "bg-purple-50 border-purple-200" },
  escola_inclusiva: { label: "Escola inclusiva com apoio", color: "text-green-700", bg: "bg-green-50 border-green-200" },
  escola_especifica: { label: "Escola específica para PcDs", color: "text-indigo-700", bg: "bg-indigo-50 border-indigo-200" },
  escola_com_acompanhante: { label: "Escola com acompanhante", color: "text-blue-700", bg: "bg-blue-50 border-blue-200" },
  homeschooling: { label: "Homeschooling", color: "text-amber-700", bg: "bg-amber-50 border-amber-200" },
  sem_rotina: { label: "Sem rotina educacional", color: "text-red-700", bg: "bg-red-50 border-red-200" },
  nao_informado: { label: "Não informado", color: "text-gray-700", bg: "bg-gray-50 border-gray-200" },
};

const OPTION_LABELS = {
  escola_tradicional: "Escola tradicional",
  escola_com_acompanhante: "Escola tradicional com acompanhante",
  escola_inclusiva: "Escola inclusiva com apoio",
  escola_especifica_pcd: "Escola específica para PcDs",
  homeschooling: "Homeschooling",
  ainda_nao_definido: "Ainda não definido",
};

const NEEDS_LABELS = {
  acompanhante: "Acompanhante",
  mediacao: "Mediação",
  apoio_pedagogico: "Apoio pedagógico",
  transporte: "Transporte",
  adaptacao_curricular: "Adaptação curricular",
  materiais: "Materiais",
  comunicacao: "Comunicação",
  suporte_terapeutico: "Suporte terapêutico",
};

const URGENCY_META = {
  alta: { label: "Urgência alta", icon: AlertCircle, color: "text-red-700", bg: "bg-red-50 border-red-200", dot: "bg-red-400" },
  media: { label: "Atenção necessária", icon: Clock, color: "text-orange-700", bg: "bg-orange-50 border-orange-200", dot: "bg-orange-400" },
  baixa: { label: "No caminho certo", icon: CheckCircle2, color: "text-green-700", bg: "bg-green-50 border-green-200", dot: "bg-green-400" },
};

function fmt(v) {
  return (v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

export default function SituacaoEscolar() {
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
        const plans = me ? await backend.entities.UserPlan.filter({ created_by_id: me.id }, "-created_date", 1) : [];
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

  const hasEscolarData = plan && (plan.school_situation || plan.education_option || plan.education_reason || (plan.education_needs && plan.education_needs.length > 0));

  const situationMeta = plan?.school_situation ? (SITUATION_LABELS[plan.school_situation] || SITUATION_LABELS.nao_informado) : SITUATION_LABELS.nao_informado;
  const urgencyMeta = plan?.education_urgency ? (URGENCY_META[plan.education_urgency] || URGENCY_META.baixa) : null;

  const costItems = [
    { key: "tuition", label: "Mensalidade", value: plan?.education_tuition_cost },
    { key: "transport", label: "Transporte", value: plan?.education_transport_cost },
    { key: "materials", label: "Materiais", value: plan?.education_materials_cost },
    { key: "accompanying", label: "Acompanhante", value: plan?.education_accompanying_cost },
    { key: "pedagogical", label: "Apoio pedagógico", value: plan?.education_pedagogical_cost },
    { key: "adaptation", label: "Adaptações", value: plan?.education_adaptation_cost },
    { key: "indirect", label: "Custos indiretos", value: plan?.education_indirect_cost },
  ].filter((c) => c.value != null && c.value > 0);
  const totalMonthly = costItems.reduce((a, c) => a + (c.value || 0), 0);

  const shell = (content) => (
    <div className="min-h-screen flex" style={{ background: "linear-gradient(135deg, #f8f4ff 0%, #f0f9ff 100%)" }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center gap-4 px-5 py-4 border-b border-purple-100 bg-white/60 backdrop-blur-sm sticky top-0 z-20 safe-area-top">
          <MobileBackButton />
          <button onClick={() => setSidebarOpen(true)} className="md:hidden text-muted-foreground hover:text-foreground transition-colors">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-foreground" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Situação e <span className="text-purple-700">Inclusão Escolar</span>
              </h1>
              <p className="text-xs text-muted-foreground hidden md:block">Planejamento educacional conectado ao seu plano</p>
            </div>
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

  if (!plan || !hasEscolarData) {
    return shell(<EmptyEscolar />);
  }

  return shell(
    <main className="flex-1 flex flex-col gap-4 px-5 py-5 max-w-2xl w-full mx-auto pb-12">

      {/* 1. Resumo */}
      <div className={`rounded-3xl p-5 border shadow-sm animate-fade-in-up ${situationMeta.bg}`}>
        <div className="flex items-center gap-2 mb-3">
          <GraduationCap className="w-5 h-5 text-purple-500" />
          <h2 className="font-bold text-foreground text-sm">Resumo da situação escolar</h2>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="flex-1 min-w-[140px]">
            <p className="text-[11px] text-muted-foreground mb-0.5">Situação atual</p>
            <p className={`text-sm font-bold ${situationMeta.color}`}>{situationMeta.label}</p>
          </div>
          {plan.education_option && (
            <div className="flex-1 min-w-[140px]">
              <p className="text-[11px] text-muted-foreground mb-0.5">Opção considerada</p>
              <p className="text-sm font-bold text-foreground">{OPTION_LABELS[plan.education_option] || plan.education_option}</p>
            </div>
          )}
          <div className="flex-1 min-w-[140px]">
            <p className="text-[11px] text-muted-foreground mb-0.5">Orientação</p>
            <p className={`text-sm font-bold ${plan.education_needs_guidance ? "text-orange-700" : "text-green-700"}`}>
              {plan.education_needs_guidance ? "Precisa de orientação" : "Encaminhada"}
            </p>
          </div>
        </div>
        {urgencyMeta && (
          <div className={`mt-3 flex items-center gap-2 px-3 py-2 rounded-xl border ${urgencyMeta.bg}`}>
            <urgencyMeta.icon className={`w-4 h-4 ${urgencyMeta.color}`} />
            <span className={`text-xs font-semibold ${urgencyMeta.color}`}>{urgencyMeta.label}</span>
          </div>
        )}
      </div>

      {/* 2. Bloco de opções educacionais */}
      <SectionCard icon={BookOpen} title="Opções educacionais" subtitle="Modalidades consideradas para a pessoa apoiada">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {Object.entries(OPTION_LABELS).map(([key, label]) => {
            const active = plan.education_option === key;
            return (
              <div key={key} className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm transition-all ${active ? "border-purple-300 bg-purple-50 text-purple-800 font-semibold" : "border-purple-100 text-muted-foreground"}`}>
                {active ? <CheckCircle2 className="w-4 h-4 text-purple-500 flex-shrink-0" /> : <div className="w-4 h-4 rounded-full border-2 border-purple-100 flex-shrink-0" />}
                <span className="leading-tight">{label}</span>
              </div>
            );
          })}
        </div>
      </SectionCard>

      {/* 3. Motivo da situação atual */}
      {plan.education_reason && (
        <SectionCard icon={Lightbulb} title="Motivo da situação atual" subtitle="Por que essa configuração educacional hoje">
          <p className="text-sm text-foreground leading-relaxed">{plan.education_reason}</p>
        </SectionCard>
      )}

      {/* 4. Necessidades associadas */}
      {plan.education_needs && plan.education_needs.length > 0 && (
        <SectionCard icon={BookOpen} title="Necessidades associadas" subtitle="Apoios necessários para a rotina educacional">
          <div className="flex flex-wrap gap-2">
            {plan.education_needs.map((need, i) => (
              <span key={i} className="px-3 py-1.5 rounded-full text-xs font-medium bg-purple-50 border border-purple-200 text-purple-700">
                {NEEDS_LABELS[need] || need}
              </span>
            ))}
          </div>
        </SectionCard>
      )}

      {/* 5. Custos ligados à educação */}
      {costItems.length > 0 && (
        <SectionCard icon={DollarSign} title="Custos ligados à educação" subtitle="Despesas educacionais mensais">
          <div className="flex flex-col gap-2">
            {costItems.map((c) => (
              <div key={c.key} className="flex items-center justify-between py-1.5 border-b border-purple-50 last:border-0">
                <span className="text-sm text-muted-foreground">{c.label}</span>
                <span className="text-sm font-bold text-foreground">{fmt(c.value)}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between px-3 py-2.5 rounded-xl" style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.08), rgba(6,182,212,0.08))" }}>
            <span className="text-sm font-semibold text-foreground">Total mensal</span>
            <span className="text-lg font-black text-purple-700">{fmt(totalMonthly)}</span>
          </div>
        </SectionCard>
      )}

      {/* 6. Direitos e orientação */}
      <SectionCard icon={ShieldCheck} title="Direitos e orientação" subtitle="Possíveis caminhos e documentos">
        <div className="flex flex-col gap-3">
          <div>
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">Possíveis direitos</p>
            <ul className="text-sm text-foreground space-y-1.5 leading-relaxed">
              <li>• Acompanhante/mediador em sala (quando aplicável)</li>
              <li>• Adaptação curricular e material acessível</li>
              <li>• Transporte escolar adaptado</li>
              <li>• BPC-LOAS (avaliar elegibilidade)</li>
            </ul>
          </div>
          <div className="border-t border-purple-50 pt-3">
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide mb-1.5">Documentos</p>
            <ul className="text-sm text-foreground space-y-1.5 leading-relaxed">
              <li>• Laudo médico e CID atualizados</li>
              <li>• Relatório escolar e plano pedagógico individual</li>
              <li>• Comprovantes de despesas educacionais</li>
            </ul>
          </div>
          {plan.state && (
            <div className="border-t border-purple-50 pt-3">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-cyan-50 border border-cyan-200">
                <ShieldCheck className="w-4 h-4 text-cyan-600 flex-shrink-0" />
                <p className="text-xs text-cyan-800">As regras e direitos variam por região. Verificamos as normas de <span className="font-bold">{plan.state}</span> para você.</p>
              </div>
            </div>
          )}
        </div>
      </SectionCard>

      {/* 7. Próxima ação */}
      {plan.education_next_action && (
        <div className="rounded-[64px] p-5 text-white shadow-lg animate-fade-in-up" style={{ background: "hsl(var(--brand))" }}>
          <div className="flex items-center gap-2 mb-1.5">
            <ArrowRight className="w-5 h-5" />
            <h2 className="font-bold text-sm">Próxima ação recomendada</h2>
          </div>
          <p className="text-sm opacity-95 leading-relaxed">{plan.education_next_action}</p>
        </div>
      )}

      {plan.education_priority_flag && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-amber-50 border border-amber-200 animate-fade-in-up">
          <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
          <p className="text-xs text-amber-800">Esta situação foi marcada como prioridade para acompanhamento futuro.</p>
        </div>
      )}

    </main>
  );
}