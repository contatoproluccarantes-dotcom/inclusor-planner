import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { backend } from "@/api/client";
import { calculateScenarioProjection, fmtBRL } from "@/lib/scenarioCalculations";
import Sidebar from "@/components/dashboard/Sidebar";
import MobileBackButton from "@/components/MobileBackButton";
import PresetButtons from "@/components/simulacao/PresetButtons";
import ScenarioSliders from "@/components/simulacao/ScenarioSliders";
import ProjectionChart from "@/components/simulacao/ProjectionChart";
import SavedScenarios from "@/components/simulacao/SavedScenarios";
import ScenarioChatInput from "@/components/simulacao/ScenarioChatInput";
import { Menu, Save, Loader2, Sliders, ArrowRight, Wallet, TrendingUp, Target, AlertCircle } from "lucide-react";
import { getDevPreviewPlan } from "@/lib/devPreview";

function ProfileSummary({ plan }) {
  if (!plan) return null;
  const items = [
    { icon: Wallet, label: "Renda mensal", value: fmtBRL(plan.family_income || 0) },
    { icon: TrendingUp, label: "Você guarda", value: `${fmtBRL(plan.investment_capacity || 0)}/mês` },
    { icon: Target, label: "Meta mensal", value: fmtBRL(plan.monthly_savings_needed || 0) },
  ];
  return (
    <div className="rounded-[64px] p-5 text-white shadow-lg animate-fade-in-up" style={{ background: "hsl(var(--brand))" }}>
      <p className="text-sm font-medium opacity-80 mb-2">Dados do seu perfil</p>
      <div className="grid grid-cols-3 gap-3">
        {items.map((it, i) => {
          const Icon = it.icon;
          return (
            <div key={i}>
              <div className="flex items-center gap-1.5 opacity-80 mb-0.5">
                <Icon className="w-3 h-3" />
                <span className="text-[10px] uppercase tracking-wide">{it.label}</span>
              </div>
              <p className="text-base font-black leading-tight">{it.value}</p>
            </div>
          );
        })}
      </div>
      <p className="text-[11px] opacity-70 mt-3">Dados vindos do Planner chatbot — ajuste sua conversa para atualizar</p>
    </div>
  );
}

export default function SimulacaoCenario() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState(null);
  const [scenarios, setScenarios] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [params, setParams] = useState({
    monthly_contribution: 200,
    income_change: 0,
    new_expense: 0,
    unexpected_expense: 0,
    duration_months: 120,
    horizon_years: 10,
    preset_type: "personalizado",
  });
  const [scenarioName, setScenarioName] = useState("");
  const [showSaveForm, setShowSaveForm] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;

    const devPlan = getDevPreviewPlan();
    if (devPlan !== undefined) {
      if (mounted) {
        setPlan(devPlan);
        setParams((prev) => ({
          ...prev,
          monthly_contribution: devPlan.investment_capacity || 200,
          horizon_years: Math.min(30, Math.max(1, devPlan.years_to_adulthood || 10)),
        }));
        setLoading(false);
      }
      return () => { mounted = false; };
    }

    (async () => {
      try {
        const me = await backend.auth.me();
        if (!me) { setLoading(false); return; }
        const [plans, savedScenarios] = await Promise.all([
          backend.entities.UserPlan.filter({ created_by_id: me.id }, "-created_date", 1),
          backend.entities.Scenario.filter({ created_by_id: me.id }, "-created_date", 20),
        ]);
        if (!mounted) return;
        const userPlan = plans?.[0] || null;
        setPlan(userPlan);
        setScenarios(savedScenarios || []);
        if (userPlan) {
          setParams((prev) => ({
            ...prev,
            monthly_contribution: userPlan.investment_capacity || 200,
            horizon_years: Math.min(30, Math.max(1, userPlan.years_to_adulthood || 10)),
          }));
        }
      } catch (e) {
        console.error("[SimulacaoCenario] Erro ao carregar:", e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    const unsubPlan = backend.entities.UserPlan.subscribe((event) => {
      if (event.type === "update" || event.type === "create") {
        setPlan((prev) => {
          if (!prev) return event.data;
          return new Date(event.data.updated_date || 0) >= new Date(prev.updated_date || 0) ? event.data : prev;
        });
      }
    });
    const unsubScen = backend.entities.Scenario.subscribe((event) => {
      setScenarios((prev) => {
        if (event.type === "delete") return prev.filter((s) => s.id !== event.data?.id);
        if (event.type === "create") return [event.data, ...prev];
        if (event.type === "update") return prev.map((s) => (s.id === event.data?.id ? event.data : s));
        return prev;
      });
    });
    return () => { mounted = false; unsubPlan(); unsubScen(); };
  }, []);

  const projection = useMemo(() => calculateScenarioProjection(params, plan), [params, plan]);

  const selectedScenarios = useMemo(() => scenarios.filter((s) => selectedIds.includes(s.id)), [scenarios, selectedIds]);
  const comparisonProjection = useMemo(() => {
    if (selectedScenarios.length !== 2) return null;
    const s = selectedScenarios[1];
    return calculateScenarioProjection(s, plan);
  }, [selectedScenarios, plan]);

  const handlePreset = useCallback((presetParams, label) => {
    setParams(presetParams);
    setScenarioName(label);
    setSelectedIds([]);
  }, []);

  const handleAIScenario = useCallback((scenarioParams, label, _explanation) => {
    setParams(scenarioParams);
    setScenarioName(label);
    setSelectedIds([]);
  }, []);

  const handleToggleSelect = useCallback((id) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  }, []);

  const handleDelete = useCallback(async (id) => {
    try {
      await backend.entities.Scenario.delete(id);
      setSelectedIds((prev) => prev.filter((x) => x !== id));
    } catch (e) {
      console.error("[SimulacaoCenario] Erro ao deletar:", e);
    }
  }, []);

  const handleSave = useCallback(async () => {
    const name = scenarioName.trim() || `Cenário ${scenarios.length + 1}`;
    setSaving(true);
    try {
      await backend.entities.Scenario.create({ ...params, name });
      setScenarioName("");
      setShowSaveForm(false);
    } catch (e) {
      console.error("[SimulacaoCenario] Erro ao salvar:", e);
    } finally {
      setSaving(false);
    }
  }, [scenarioName, params, scenarios.length]);

  const activeProjection = selectedScenarios.length === 2 ? calculateScenarioProjection(selectedScenarios[0], plan) : projection;
  const activeName = selectedScenarios.length === 2 ? selectedScenarios[0].name : scenarioName || "Cenário atual";
  const comparisonName = selectedScenarios.length === 2 ? selectedScenarios[1].name : null;

  const shell = (content) => (
    <div className="min-h-screen flex" style={{ background: "linear-gradient(135deg, #f8f4ff 0%, #f0f9ff 100%)" }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center gap-4 px-5 py-4 border-b border-purple-100 bg-white/60 backdrop-blur-sm sticky top-0 z-20">
          <MobileBackButton />
          <button onClick={() => setSidebarOpen(true)} className="md:hidden text-muted-foreground hover:text-foreground transition-colors">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 flex items-center justify-center">
              <Sliders className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-foreground" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Simule um <span className="text-purple-700">Cenário</span>
              </h1>
              <p className="text-xs text-muted-foreground hidden md:block">Teste decisões e veja o impacto no plano da família</p>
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

  if (!plan || !plan.basic_interview_complete) {
    return shell(
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 bg-purple-50">
          <AlertCircle className="w-8 h-8 text-purple-400" />
        </div>
        <h2 className="text-lg font-bold text-foreground mb-1">Você ainda não tem um plano</h2>
        <p className="text-sm text-muted-foreground mb-4 max-w-xs">Converse com o Planner chatbot primeiro para que seus dados reais alimentem os cenários.</p>
        <button
          onClick={() => navigate("/planner")}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold text-white shadow-md"
          style={{ background: "hsl(var(--brand))" }}>
          Ir para o Planner <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return shell(
    <main className="flex-1 flex flex-col gap-4 px-5 py-5 max-w-2xl w-full mx-auto pb-12">
      <ProfileSummary plan={plan} />

      <PresetButtons plan={plan} onSelect={handlePreset} />

      <ScenarioChatInput plan={plan} onScenarioGenerated={handleAIScenario} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ScenarioSliders params={params} onChange={(p) => { setParams(p); setSelectedIds([]); }} />
        <ProjectionChart
          projection={activeProjection}
          comparisonProjection={comparisonProjection}
          scenarioName={activeName}
          comparisonName={comparisonName}
        />
      </div>

      {/* Save scenario */}
      {!showSaveForm ? (
        <button
          onClick={() => setShowSaveForm(true)}
          className="flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-bold text-white shadow-md hover:opacity-90 active:scale-[0.98] transition-all"
          style={{ background: "hsl(var(--brand))" }}>
          <Save className="w-4 h-4" /> Salvar este cenário
        </button>
      ) : (
        <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm space-y-3">
          <h3 className="font-bold text-foreground text-sm">Nomear e salvar cenário</h3>
          <input
            type="text"
            value={scenarioName}
            onChange={(e) => setScenarioName(e.target.value)}
            placeholder="Ex: Se perdermos a renda por 6 meses"
            className="w-full px-4 py-3 rounded-xl border border-purple-100 bg-purple-50/50 text-sm focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
            autoFocus
          />
          <div className="flex gap-2">
            <button
              onClick={() => setShowSaveForm(false)}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground bg-muted hover:bg-muted/80 transition-colors">
              Cancelar
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold text-white shadow-sm disabled:opacity-50"
              style={{ background: "hsl(var(--brand))" }}>
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Salvar
            </button>
          </div>
        </div>
      )}

      <SavedScenarios
        scenarios={scenarios}
        selectedIds={selectedIds}
        onToggleSelect={handleToggleSelect}
        onDelete={handleDelete}
        onNew={() => { setSelectedIds([]); setScenarioName(""); }}
      />
    </main>
  );
}