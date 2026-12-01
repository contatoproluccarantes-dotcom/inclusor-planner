import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { backend } from "@/api/client";
import Sidebar from "@/components/dashboard/Sidebar";
import MobileBackButton from "@/components/MobileBackButton";
import ProgressCard from "@/components/pos-pais/ProgressCard";
import ChecklistItemCard from "@/components/pos-pais/ChecklistItemCard";
import { CHECKLIST_ITEMS, STATUS_WEIGHTS } from "@/data/postParentsItems";
import FirstTimeEmptyState from "@/components/FirstTimeEmptyState";
import { getDevPreviewPlan } from "@/lib/devPreview";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { exportPosPaisPDF } from "@/lib/posPaisPdfExport";
import { Menu, Loader2, Heart, FileDown, MessageCircle, LayoutDashboard, CalendarDays, Sliders, ShieldCheck, Receipt } from "lucide-react";

const CONNECTIONS = [
  { icon: LayoutDashboard, label: "Meu Painel", path: "/dashboard" },
  { icon: CalendarDays, label: "Linha do Tempo", path: "/linha-do-tempo" },
  { icon: Sliders, label: "Simule um Cenário", path: "/simulacao" },
  { icon: ShieldCheck, label: "Direitos e Benefícios", path: "/direitos" },
  { icon: Receipt, label: "Despesas Específicas", path: "/despesas" },
];

export default function PosPais() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState(null);
  const [childName, setChildName] = useState(null);
  const [planId, setPlanId] = useState(null);
  const [isFirstTime, setIsFirstTime] = useState(true);
  const itemsRef = useRef([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const devPlan = getDevPreviewPlan();
        if (devPlan === null) {
          if (mounted) { setIsFirstTime(true); setLoading(false); }
          return;
        }
        if (devPlan) {
          if (mounted) {
            setIsFirstTime(false);
            setChildName(devPlan.child_name);
            setLoading(false);
          }
          return;
        }
        const me = await backend.auth.me();
        if (!me) { setLoading(false); return; }
        const [existing, userPlans] = await Promise.all([
          backend.entities.PostParentsPlan.filter({ created_by_id: me.id }, "-created_date", 1),
          backend.entities.UserPlan.filter({ created_by_id: me.id }, "-created_date", 1),
        ]);
        if (!mounted) return;
        if (existing?.[0]) {
          setPlan(existing[0]);
          setPlanId(existing[0].id);
          itemsRef.current = existing[0].checklist_items || [];
        }
        if (userPlans?.[0]?.child_name) {
          setChildName(userPlans[0].child_name);
        }
        setIsFirstTime(!userPlans?.[0]?.basic_interview_complete);
      } catch (e) {
        console.error("[PosPais] Erro ao carregar:", e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    const unsubscribe = backend.entities.PostParentsPlan.subscribe((event) => {
      if (event.type === "create" || event.type === "update") {
        setPlan((prev) => {
          if (!prev) return event.data;
          return new Date(event.data.updated_date || 0) >= new Date(prev.updated_date || 0) ? event.data : prev;
        });
        if (event.data.checklist_items) {
          itemsRef.current = event.data.checklist_items;
        }
        if (event.data.id) setPlanId(event.data.id);
      }
    });

    return () => { mounted = false; unsubscribe(); };
  }, []);

  const { pullDistance, refreshing: ptrRefreshing } = usePullToRefresh(async () => {
    const devPlan = getDevPreviewPlan();
    if (devPlan === null) { setIsFirstTime(true); return; }
    if (devPlan) { setIsFirstTime(false); setChildName(devPlan.child_name); return; }
    try {
      const me = await backend.auth.me();
      if (!me) return;
      const [existing, userPlans] = await Promise.all([
        backend.entities.PostParentsPlan.filter({ created_by_id: me.id }, "-created_date", 1),
        backend.entities.UserPlan.filter({ created_by_id: me.id }, "-created_date", 1),
      ]);
      if (existing?.[0]) {
        setPlan(existing[0]);
        setPlanId(existing[0].id);
        itemsRef.current = existing[0].checklist_items || [];
      }
      if (userPlans?.[0]?.child_name) setChildName(userPlans[0].child_name);
      setIsFirstTime(!userPlans?.[0]?.basic_interview_complete);
    } catch (e) { /* keep current data on error */ }
  });

  const savePlan = useCallback(async (items) => {
    const progress = Math.round(
      CHECKLIST_ITEMS.reduce((sum, item) => {
        const saved = items.find((i) => i.item_id === item.id);
        return sum + (STATUS_WEIGHTS[saved?.status || "nao_iniciado"] || 0);
      }, 0) / CHECKLIST_ITEMS.length
    );
    const data = {
      checklist_items: items,
      progress,
      last_updated: new Date().toISOString(),
    };
    try {
      if (planId) {
        await backend.entities.PostParentsPlan.update(planId, data);
      } else {
        const created = await backend.entities.PostParentsPlan.create(data);
        if (created?.id) setPlanId(created.id);
      }
    } catch (e) {
      console.error("[PosPais] Erro ao salvar:", e);
    }
  }, [planId]);

  const handleStatusChange = useCallback(async (itemId, newStatus) => {
    const items = [...itemsRef.current];
    const idx = items.findIndex((i) => i.item_id === itemId);
    if (idx >= 0) {
      items[idx] = { ...items[idx], status: newStatus, updated_date: new Date().toISOString() };
    } else {
      items.push({ item_id: itemId, status: newStatus, notes: "", updated_date: new Date().toISOString() });
    }
    itemsRef.current = items;
    setPlan((prev) => ({ ...prev, checklist_items: items }));
    await savePlan(items);
  }, [savePlan]);

  const handleNotesChange = useCallback(async (itemId, notes) => {
    const items = [...itemsRef.current];
    const idx = items.findIndex((i) => i.item_id === itemId);
    if (idx >= 0) {
      items[idx] = { ...items[idx], notes, updated_date: new Date().toISOString() };
    } else {
      items.push({ item_id: itemId, status: "nao_iniciado", notes, updated_date: new Date().toISOString() });
    }
    itemsRef.current = items;
    setPlan((prev) => ({ ...prev, checklist_items: items }));
    await savePlan(items);
  }, [savePlan]);

  const progress = useMemo(() => {
    const items = plan?.checklist_items || [];
    return Math.round(
      CHECKLIST_ITEMS.reduce((sum, item) => {
        const saved = items.find((i) => i.item_id === item.id);
        return sum + (STATUS_WEIGHTS[saved?.status || "nao_iniciado"] || 0);
      }, 0) / CHECKLIST_ITEMS.length
    );
  }, [plan]);

  const statusCounts = useMemo(() => {
    const items = plan?.checklist_items || [];
    const counts = { nao_iniciado: 0, em_andamento: 0, concluido: 0, precisa_orientacao: 0, falar_advogado: 0 };
    CHECKLIST_ITEMS.forEach((item) => {
      const saved = items.find((i) => i.item_id === item.id);
      const status = saved?.status || "nao_iniciado";
      if (counts[status] !== undefined) counts[status]++;
    });
    return counts;
  }, [plan]);

  const getItemStatus = (itemId) => {
    const items = plan?.checklist_items || [];
    return items.find((i) => i.item_id === itemId)?.status || "nao_iniciado";
  };

  const getItemNotes = (itemId) => {
    const items = plan?.checklist_items || [];
    return items.find((i) => i.item_id === itemId)?.notes || "";
  };

  const shell = (content) => (
    <div className="min-h-screen flex" style={{ background: "linear-gradient(135deg, #f8f4ff 0%, #f0f9ff 100%)" }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center gap-4 px-5 py-4 border-b border-purple-100 bg-white/60 backdrop-blur-sm sticky top-0 z-20 safe-area-top">
          <MobileBackButton />
          <button onClick={() => setSidebarOpen(true)} className="md:hidden text-muted-foreground hover:text-foreground transition-colors">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 flex items-center justify-center">
              <Heart className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-foreground" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Pós-<span className="text-purple-700">Pais</span>
              </h1>
              <p className="text-xs text-muted-foreground hidden md:block">E quando não estivermos mais aqui? Esta pergunta não deve doer mais. Organize o futuro do seu pequeno com tranquilidade e segurança.</p>
            </div>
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

  if (isFirstTime) {
    return shell(
      <FirstTimeEmptyState
        title="Seu planejamento Pós-Pais aparecerá aqui"
        message="Complete a entrevista no Chat para liberar o checklist de planejamento de longo prazo."
      />
    );
  }

  return shell(
    <main className="flex-1 flex flex-col gap-4 px-5 py-5 max-w-2xl w-full mx-auto pb-12">
      <ProgressCard
        progress={progress}
        totalItems={CHECKLIST_ITEMS.length}
        statusCounts={statusCounts}
      />

      {progress === 0 && (
        <div className="rounded-2xl bg-purple-50/60 border border-purple-100 p-4 flex items-start gap-3 animate-fade-in-up">
          <MessageCircle className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground leading-relaxed">
            Você pode começar conversando com o Planner sobre suas preocupações com o futuro, e os itens serão preenchidos automaticamente aqui. Ou selecione um item abaixo para começar.
          </p>
        </div>
      )}

      <div className="space-y-2.5 animate-fade-in-up">
        {CHECKLIST_ITEMS.map((item) => (
          <ChecklistItemCard
            key={item.id}
            item={item}
            status={getItemStatus(item.id)}
            notes={getItemNotes(item.id)}
            onStatusChange={(newStatus) => handleStatusChange(item.id, newStatus)}
            onNotesChange={(notes) => handleNotesChange(item.id, notes)}
          />
        ))}
      </div>

      <button
        onClick={() => exportPosPaisPDF(plan, childName)}
        className="flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-bold text-white shadow-md hover:opacity-90 active:scale-[0.98] transition-all"
        style={{ background: "hsl(var(--brand))" }}
      >
        <FileDown className="w-4 h-4" /> Gerar resumo em PDF
      </button>

      <p className="text-xs text-muted-foreground text-center leading-relaxed">
        Leve este resumo para um advogado especializado, discuta com a família ou guarde como histórico do seu planejamento.
      </p>

      <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm">
        <h2 className="font-bold text-foreground text-sm mb-3">Conectado com seus outros módulos</h2>
        <div className="grid grid-cols-2 gap-2">
          {CONNECTIONS.map((c, i) => {
            const Icon = c.icon;
            return (
              <Link
                key={i}
                to={c.path}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-purple-50/40 hover:bg-purple-50 transition-colors text-xs font-medium text-foreground"
              >
                <Icon className="w-3.5 h-3.5 text-purple-500 flex-shrink-0" />
                <span className="truncate">{c.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl bg-amber-50/60 border border-amber-100 p-4">
        <p className="text-xs text-amber-800 leading-relaxed">
          Este módulo é um guia de organização familiar. Algumas decisões exigem orientação jurídica especializada. Não prometemos decisões legais automáticas — indicamos quando é o momento de procurar um advogado.
        </p>
      </div>
    </main>
  );
}