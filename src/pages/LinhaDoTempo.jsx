import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { backend } from "@/api/client";
import Sidebar from "@/components/dashboard/Sidebar";
import MobileBackButton from "@/components/MobileBackButton";
import TimelineTrail from "@/components/timeline/TimelineTrail";
import MilestoneForm from "@/components/timeline/MilestoneForm";
import EmptyTimeline from "@/components/timeline/EmptyTimeline";
import { getMilestoneType, STATUS_META } from "@/data/milestoneTypes";
import { syncMilestonesToPlan } from "@/lib/milestoneSync";
import { getDevPreviewPlan } from "@/lib/devPreview";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { Menu, Loader2, CalendarDays, Plus, TrendingUp, CheckCircle2, ArrowRight } from "lucide-react";

function fmt(v) {
  return (v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

export default function LinhaDoTempo() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState(null);
  const [milestones, setMilestones] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState(null);

  useEffect(() => {
    let mounted = true;

    const devPlan = getDevPreviewPlan();
    if (devPlan !== undefined) {
      if (mounted) { setPlan(devPlan); setLoading(false); }
      return () => { mounted = false; };
    }

    (async () => {
      try {
        const me = await backend.auth.me();
        if (!me) { setLoading(false); return; }
        const [plans, ms] = await Promise.all([
          backend.entities.UserPlan.filter({ created_by_id: me.id }, "-created_date", 1),
          backend.entities.Milestone.filter({ created_by_id: me.id }, "age", 200),
        ]);
        if (!mounted) return;
        setPlan(plans?.[0] || null);
        setMilestones(ms || []);
      } catch (e) {
        console.error("[LinhaDoTempo] Erro ao carregar:", e);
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
    const unsubMs = backend.entities.Milestone.subscribe((event) => {
      if (event.type === "create") setMilestones((prev) => prev.some((m) => m.id === event.data.id) ? prev : [event.data, ...prev]);
      if (event.type === "update") setMilestones((prev) => prev.map((m) => m.id === event.data.id ? event.data : m));
      if (event.type === "delete") setMilestones((prev) => prev.filter((m) => m.id !== event.data.id));
    });
    return () => { mounted = false; unsubPlan(); unsubMs(); };
  }, []);

  const { pullDistance, refreshing: ptrRefreshing } = usePullToRefresh(async () => {
    const devPlan = getDevPreviewPlan();
    if (devPlan !== undefined) { setPlan(devPlan); return; }
    try {
      const me = await backend.auth.me();
      if (!me) return;
      const [plans, ms] = await Promise.all([
        backend.entities.UserPlan.filter({ created_by_id: me.id }, "-created_date", 1),
        backend.entities.Milestone.filter({ created_by_id: me.id }, "age", 200),
      ]);
      setPlan(plans?.[0] || null);
      setMilestones(ms || []);
    } catch (e) { /* keep current data on error */ }
  });

  const handleSave = useCallback(async (data) => {
    if (editingMilestone) {
      await backend.entities.Milestone.update(editingMilestone.id, data);
      await syncMilestonesToPlan(editingMilestone.created_by_id);
    } else {
      // Optimistically append so the UI updates instantly on slow connections.
      const tempId = `temp-${Date.now()}`;
      setMilestones((prev) => [{ ...data, id: tempId }, ...prev]);
      try {
        const created = await backend.entities.Milestone.create(data);
        // Replace the optimistic temp item with the real record, or drop it if
        // the subscription already synced the real one in.
        setMilestones((prev) => {
          const realExists = prev.some((m) => m.id === created.id);
          return realExists
            ? prev.filter((m) => m.id !== tempId)
            : prev.map((m) => (m.id === tempId ? created : m));
        });
        const me = await backend.auth.me();
        if (me) await syncMilestonesToPlan(me.id);
      } catch (e) {
        // Rollback the optimistic item on failure
        setMilestones((prev) => prev.filter((m) => m.id !== tempId));
        throw e;
      }
    }
    setEditingMilestone(null);
  }, [editingMilestone]);

  const handleDelete = useCallback(async (m) => {
    await backend.entities.Milestone.delete(m.id);
    await syncMilestonesToPlan(m.created_by_id);
    setEditingMilestone(null);
  }, []);

  const handleToggleComplete = useCallback(async (m) => {
    const newStatus = m.status === "concluido" ? "em_andamento" : "concluido";
    await backend.entities.Milestone.update(m.id, { status: newStatus });
    await syncMilestonesToPlan(m.created_by_id);
  }, []);

  const childName = plan?.child_name || "sua criança";
  const childAge = plan?.child_age;

  const sorted = [...milestones].sort((a, b) => (a.age || 0) - (b.age || 0));
  const completed = sorted.filter((m) => m.status === "concluido");
  const totalRecurring = milestones
    .filter((m) => m.is_recurring_cost && m.monthly_cost)
    .reduce((sum, m) => sum + m.monthly_cost, 0);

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
              <CalendarDays className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-foreground" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Linha do <span className="text-purple-700">Tempo</span>
              </h1>
              <p className="text-xs text-muted-foreground hidden md:block">A jornada de {childName} do nascimento à vida adulta</p>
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

  if (milestones.length === 0 && !plan) {
    return shell(<EmptyTimeline />);
  }

  return shell(
    <main className="flex-1 flex flex-col gap-4 px-5 py-5 max-w-2xl w-full mx-auto pb-12">
      {/* Summary card */}
      <div className="rounded-[64px] p-5 text-white shadow-lg animate-fade-in-up" style={{ background: "hsl(var(--brand))" }}>
        <p className="text-sm font-medium opacity-80 mb-2">Jornada de {childName}{childAge != null ? ` · ${childAge} anos` : ""}</p>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <div className="flex items-center gap-1 opacity-80 mb-0.5">
              <CheckCircle2 className="w-3 h-3" />
              <span className="text-[10px] uppercase tracking-wide">Concluídos</span>
            </div>
            <p className="text-xl font-black">{completed.length}</p>
          </div>
          <div>
            <div className="flex items-center gap-1 opacity-80 mb-0.5">
              <CalendarDays className="w-3 h-3" />
              <span className="text-[10px] uppercase tracking-wide">Total</span>
            </div>
            <p className="text-xl font-black">{milestones.length}</p>
          </div>
          <div>
            <div className="flex items-center gap-1 opacity-80 mb-0.5">
              <TrendingUp className="w-3 h-3" />
              <span className="text-[10px] uppercase tracking-wide">Custos/mês</span>
            </div>
            <p className="text-xl font-black">{fmt(totalRecurring)}</p>
          </div>
        </div>
      </div>

      {/* Trail */}
      <TimelineTrail
        milestones={milestones}
        childAge={childAge}
        onSelect={(m) => { setEditingMilestone(m); setFormOpen(true); }}
      />

      {/* Add button */}
      <button
        onClick={() => { setEditingMilestone(null); setFormOpen(true); }}
        className="flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-bold text-white shadow-md hover:opacity-90 active:scale-[0.98] transition-all"
        style={{ background: "hsl(var(--brand))" }}>
        <Plus className="w-4 h-4" /> Adicionar marco
      </button>

      {/* Milestone list */}
      {sorted.length > 0 && (
        <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm">
          <h2 className="font-bold text-foreground text-base mb-3">Marcos registrados</h2>
          <div className="flex flex-col gap-2">
            {sorted.map((m) => {
              const meta = getMilestoneType(m.milestone_type);
              const Icon = meta.icon;
              const sm = STATUS_META[m.status] || STATUS_META.concluido;
              return (
                <div
                  key={m.id}
                  className={`flex items-start gap-3 p-3 rounded-2xl border transition-all cursor-pointer hover:shadow-sm ${sm.bg}`}
                  onClick={() => { setEditingMilestone(m); setFormOpen(true); }}>
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${m.status === "concluido" ? "text-white" : "bg-white"}`} style={m.status === "concluido" ? { background: "hsl(var(--brand))" } : {}}>
                    <Icon className="w-4 h-4" style={m.status !== "concluido" ? { color: sm.dot } : {}} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-foreground truncate">{m.label}</p>
                      <span className="text-[10px] font-bold text-muted-foreground flex-shrink-0">{m.age != null ? `${m.age}a` : ""}</span>
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-0.5">
                      <span className={`text-[10px] font-semibold ${sm.color}`}>{sm.label}</span>
                      {m.frequency && <span className="text-[10px] text-muted-foreground">{m.frequency}</span>}
                      {m.monthly_cost > 0 && (
                        <span className="text-[10px] font-semibold text-purple-600">{fmt(m.monthly_cost)}/mês</span>
                      )}
                      {m.source === "chat" && <span className="text-[10px] text-cyan-600">via chat</span>}
                    </div>
                    {m.notes && <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">{m.notes}</p>}
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleToggleComplete(m); }}
                    className={`w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 transition-all ${m.status === "concluido" ? "text-white" : "border-2 border-purple-200 text-transparent"}`}
                    style={m.status === "concluido" ? { background: "hsl(var(--brand))" } : {}}>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tip card */}
      <div className="rounded-2xl bg-purple-50/60 border border-purple-100 p-4 flex items-start gap-2">
        <ArrowRight className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-muted-foreground leading-relaxed">
          Marcos com custo recorrente atualizam automaticamente o <strong className="text-purple-700">Meu Painel</strong>, as <strong className="text-purple-700">Despesas</strong> e os <strong className="text-purple-700">Cenários</strong>. Converse com o Planner para registrar marcos novos sem sair do chat.
        </p>
      </div>

      {formOpen && (
        <MilestoneForm
          milestone={editingMilestone}
          onSave={handleSave}
          onClose={() => { setFormOpen(false); setEditingMilestone(null); }}
          onDelete={handleDelete}
        />
      )}
    </main>
  );
}