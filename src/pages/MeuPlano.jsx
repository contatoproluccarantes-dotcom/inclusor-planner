import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { backend } from "@/api/client";
import { Menu, ChevronLeft, Loader2 } from "lucide-react";
import Sidebar from "@/components/dashboard/Sidebar";
import EmptyPlan from "@/components/meuplano/EmptyPlan";
import PlanHeader from "@/components/meuplano/PlanHeader";
import ExecutiveSummary from "@/components/meuplano/ExecutiveSummary";
import ProjectionSection from "@/components/meuplano/ProjectionSection";
import PlanGoals from "@/components/meuplano/PlanGoals";
import ExpensesSection from "@/components/meuplano/ExpensesSection";
import BenefitsSection from "@/components/meuplano/BenefitsSection";
import TimelineSection from "@/components/meuplano/TimelineSection";
import ScenariosSection from "@/components/meuplano/ScenariosSection";
import PostParentsSection from "@/components/meuplano/PostParentsSection";
import TrackingSection from "@/components/meuplano/TrackingSection";
import { buildPlanVM } from "@/lib/planViewModel";
import { getDevPreviewPlan } from "@/lib/devPreview";

export default function MeuPlano() {
  const navigate = useNavigate();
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

  const vm = plan ? buildPlanVM(plan) : null;
  const hasPlan = vm && vm.monthlyGoal > 0 && plan?.basic_interview_complete;

  const shell = (content) => (
    <div className="min-h-screen flex" style={{ background: "linear-gradient(135deg, #f8f4ff 0%, #f0f9ff 100%)" }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center gap-3 px-5 py-4 border-b border-purple-100 bg-white/60 backdrop-blur-sm sticky top-0 z-20">
          <button onClick={() => setSidebarOpen(true)} className="md:hidden text-muted-foreground hover:text-foreground transition-colors">
            <Menu className="w-5 h-5" />
          </button>
          <button onClick={() => navigate("/dashboard")} className="hidden md:flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
            <ChevronLeft className="w-4 h-4" /> Painel
          </button>
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-foreground" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Meu <span className="text-purple-700">Plano</span>
            </h1>
            {vm && <p className="text-xs text-muted-foreground hidden md:block">Plano de {vm.childName}</p>}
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

  if (!hasPlan) {
    return shell(<EmptyPlan />);
  }

  return shell(
    <main className="flex-1 flex flex-col gap-5 px-5 py-5 max-w-2xl w-full mx-auto pb-12">
      <PlanHeader vm={vm} />
      <ExecutiveSummary vm={vm} />
      <ProjectionSection vm={vm} />
      <PlanGoals vm={vm} />
      <ExpensesSection vm={vm} />
      <BenefitsSection vm={vm} />
      <TimelineSection vm={vm} />
      <ScenariosSection vm={vm} />
      <PostParentsSection vm={vm} />
      <TrackingSection vm={vm} />
    </main>
  );
}