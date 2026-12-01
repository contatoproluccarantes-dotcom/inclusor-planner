import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { backend } from "@/api/client";
import Sidebar from "@/components/dashboard/Sidebar";
import MobileBackButton from "@/components/MobileBackButton";
import { Menu, Bell, Receipt, Target, FileText, Loader2, Check, Clock } from "lucide-react";
import { getDevPreviewPlan } from "@/lib/devPreview";

const ICON_MAP = { expense: Receipt, goal: Target, document: FileText };
const COLOR_MAP = {
  expense: { bg: "bg-orange-50", border: "border-orange-200", icon: "text-orange-600", iconBg: "bg-orange-100" },
  goal: { bg: "bg-green-50", border: "border-green-200", icon: "text-green-600", iconBg: "bg-green-100" },
  document: { bg: "bg-blue-50", border: "border-blue-200", icon: "text-blue-600", iconBg: "bg-blue-100" },
};

function fmtBRL(v) {
  return (v ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

export default function Notificacoes() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [readIds, setReadIds] = useState(new Set());

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const devPlan = getDevPreviewPlan();
        if (devPlan !== undefined) {
          if (mounted) { setPlan(devPlan); setLoading(false); }
          return;
        }
        const me = await backend.auth.me();
        if (!me) { setLoading(false); return; }
        const [plans, exps] = await Promise.all([
          backend.entities.UserPlan.filter({ created_by_id: me.id }, "-created_date", 1),
          backend.entities.Expense.filter({ created_by_id: me.id }, "-date", 20),
        ]);
        if (!mounted) return;
        setPlan(plans?.[0] || null);
        setExpenses(exps || []);
      } catch (e) {
        console.error("[Notificacoes] Erro:", e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const notifications = useMemo(() => {
    const list = [];
    const now = new Date();

    // Document reminders
    if (plan && !plan.has_documents) {
      list.push({
        id: "doc_bpc",
        type: "document",
        title: "Documentos para benefícios",
        message: "Organize laudos, comprovantes de renda e documentos médicos para solicitação de BPC/LOAS e isenções.",
        date: "Hoje",
        action: "/direitos",
        actionLabel: "Ver direitos e benefícios",
      });
    }

    // Savings goal achieved
    if (plan && plan.investment_capacity >= plan.monthly_savings_needed && plan.monthly_savings_needed > 0) {
      list.push({
        id: "goal_met",
        type: "goal",
        title: "Meta de economia alcançada!",
        message: `Você está guardando ${fmtBRL(plan.investment_capacity)}/mês, acima da sua meta de ${fmtBRL(plan.monthly_savings_needed)}. Continue assim!`,
        date: "Hoje",
        action: "/dashboard",
        actionLabel: "Ver meu painel",
      });
    }

    // Savings goal at risk
    if (plan && plan.investment_capacity < plan.monthly_savings_needed && plan.monthly_savings_needed > 0) {
      list.push({
        id: "goal_risk",
        type: "expense",
        title: "Meta de economia abaixo do ideal",
        message: `Sua meta mensal é ${fmtBRL(plan.monthly_savings_needed)}, mas você está guardando ${fmtBRL(plan.investment_capacity || 0)}. Considere revisar o plano.`,
        date: "Hoje",
        action: "/simulacao",
        actionLabel: "Simular cenários",
      });
    }

    // Expense due reminders (recurring expenses)
    expenses.filter(e => e.is_recurring).forEach((e) => {
      list.push({
        id: `exp_${e.id}`,
        type: "expense",
        title: `Despesa recorrente: ${e.category}`,
        message: `Sua despesa de ${e.category}${e.subcategory ? ` (${e.subcategory})` : ""} no valor de ${fmtBRL(e.amount)} vence este mês.`,
        date: e.date || "Recente",
        action: "/despesas",
        actionLabel: "Gerenciar despesas",
      });
    });

    return list;
  }, [plan, expenses]);

  const markAllRead = () => setReadIds(new Set(notifications.map((n) => n.id)));
  const toggleRead = (id) => {
    setReadIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const unreadCount = notifications.length - readIds.size;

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
              <Bell className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-foreground" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Centro de <span className="text-purple-700">Notificações</span>
              </h1>
              <p className="text-xs text-muted-foreground hidden md:block">{unreadCount > 0 ? `${unreadCount} não lidas` : "Tudo em dia"}</p>
            </div>
          </div>
          {notifications.length > 0 && (
            <button onClick={markAllRead} className="ml-auto text-xs font-medium text-purple-600 hover:text-purple-800 transition-colors">
              Marcar todas como lidas
            </button>
          )}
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

  if (notifications.length === 0) {
    return shell(
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 bg-green-50">
          <Check className="w-8 h-8 text-green-500" />
        </div>
        <h2 className="text-lg font-bold text-foreground mb-1">Tudo em dia!</h2>
        <p className="text-sm text-muted-foreground max-w-xs">Você não tem notificações no momento. Continue conversando com o Planner para manter seu plano atualizado.</p>
      </div>
    );
  }

  return shell(
    <main className="flex-1 flex flex-col gap-3 px-5 py-5 max-w-2xl w-full mx-auto pb-12">
      {notifications.map((n) => {
        const Icon = ICON_MAP[n.type] || Bell;
        const colors = COLOR_MAP[n.type] || COLOR_MAP.document;
        const isRead = readIds.has(n.id);
        return (
          <div
            key={n.id}
            className={`rounded-3xl p-5 border shadow-sm transition-all cursor-pointer animate-fade-in-up ${isRead ? "bg-white opacity-70" : colors.bg} ${colors.border}`}
            onClick={() => toggleRead(n.id)}
          >
            <div className="flex items-start gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${colors.iconBg}`}>
                <Icon className={`w-5 h-5 ${colors.icon}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold text-foreground text-sm">{n.title}</h3>
                  {!isRead && <span className="w-2 h-2 rounded-full bg-purple-500 flex-shrink-0" />}
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{n.message}</p>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {n.date}
                  </span>
                  {n.action && (
                    <button
                      onClick={(e) => { e.stopPropagation(); navigate(n.action); }}
                      className={`text-xs font-semibold ${colors.icon} hover:underline`}
                    >
                      {n.actionLabel} →
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </main>
  );
}