import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { backend } from "@/api/client";
import Sidebar from "@/components/dashboard/Sidebar";
import MobileBackButton from "@/components/MobileBackButton";
import {
  Menu,
  Loader2,
  Trash2,
  AlertTriangle,
  ShieldAlert,
  FileText,
  Heart,
  CheckCircle2,
} from "lucide-react";

const DELETED_ITEMS = [
  { icon: FileText, label: "Planos financeiros", desc: "Seu plano atual e todo o histórico de projeções" },
  { icon: Heart, label: "Marcos e despesas", desc: "Linha do tempo, despesas específicas e cenários salvos" },
  { icon: ShieldAlert, label: "Direitos e benefícios", desc: "Status rastreado de cada benefício e situação escolar" },
  { icon: FileText, label: "Conquistas e cuidadores", desc: "Badges, atividades e convites de cuidadores" },
];

const CONFIRM_WORD = "EXCLUIR";

export default function ExcluirConta() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [confirmText, setConfirmText] = useState("");
  const [acknowledged, setAcknowledged] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const me = await backend.auth.me();
        if (mounted) setUser(me);
      } catch (e) {
        if (mounted) navigate("/perfil");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const canDelete = acknowledged && confirmText.trim().toUpperCase() === CONFIRM_WORD && !deleting;

  const handleDelete = async () => {
    if (!canDelete || !user) return;
    setDeleting(true);
    setError(null);
    try {
      const uid = user.id;
      // Remove all user-owned data across the app's entities.
      await Promise.all([
        backend.entities.UserPlan.deleteMany({ created_by_id: uid }),
        backend.entities.Expense.deleteMany({ created_by_id: uid }),
        backend.entities.Milestone.deleteMany({ created_by_id: uid }),
        backend.entities.Scenario.deleteMany({ created_by_id: uid }),
        backend.entities.ChatMessage.deleteMany({ created_by_id: uid }),
        backend.entities.ChatSession.deleteMany({ created_by_id: uid }),
        backend.entities.CaregiverActivity.deleteMany({ created_by_id: uid }),
        backend.entities.Achievement.deleteMany({ created_by_id: uid }),
        backend.entities.PostParentsPlan.deleteMany({ created_by_id: uid }),
        backend.entities.Caregiver.deleteMany({ plan_owner_id: uid }),
      ]);
      await backend.auth.deleteAccount();
      await backend.auth.logout("/");
    } catch (e) {
      console.error("[ExcluirConta] Erro:", e);
      setError("Ocorreu um erro ao excluir seus dados. Tente novamente ou contate o suporte.");
      setDeleting(false);
    }
  };

  const shell = (content) => (
    <div className="min-h-screen flex" style={{ background: "linear-gradient(135deg, #fff5f5 0%, #fef2f2 100%)" }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center gap-4 px-5 py-4 border-b border-red-100 bg-white/60 backdrop-blur-sm sticky top-0 z-20 safe-area-top">
          <MobileBackButton />
          <button onClick={() => setSidebarOpen(true)} className="md:hidden text-muted-foreground hover:text-foreground transition-colors">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 flex items-center justify-center">
              <Trash2 className="w-4 h-4 text-red-500" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-foreground" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Excluir <span className="text-red-600">Conta</span>
              </h1>
              <p className="text-xs text-muted-foreground hidden md:block">Remoção permanente dos seus dados</p>
            </div>
          </div>
        </header>
        {content}
        <footer className="text-center py-5 text-xs text-muted-foreground border-t border-red-100">
          © 2026 Inclusor · Todos os direitos reservados
        </footer>
      </div>
    </div>
  );

  if (loading) {
    return shell(
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-red-400 animate-spin" />
      </div>
    );
  }

  return shell(
    <main className="flex-1 flex flex-col gap-4 px-5 py-5 max-w-2xl w-full mx-auto pb-12">
      {/* Warning banner */}
      <div className="rounded-[64px] p-5 text-white shadow-lg animate-fade-in-up" style={{ background: "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)" }}>
        <div className="flex items-center gap-2 mb-2">
          <AlertTriangle className="w-5 h-5" />
          <p className="text-sm font-bold">Ação irreversível</p>
        </div>
        <p className="text-lg font-black leading-tight">Tem certeza de que deseja excluir sua conta?</p>
        <p className="text-xs opacity-90 mt-1 leading-relaxed">
          Todos os seus dados serão permanentemente removidos do Inclusor Planner. Esta ação não pode ser desfeita e você perderá acesso ao seu plano, histórico e conquistas.
        </p>
      </div>

      {/* What gets deleted */}
      <div className="bg-white rounded-3xl p-5 border border-red-100 shadow-sm animate-fade-in-up">
        <h2 className="font-bold text-foreground text-base mb-3">O que será removido</h2>
        <div className="flex flex-col gap-3">
          {DELETED_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-start gap-3 p-3 rounded-2xl bg-red-50/50">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 bg-red-100">
                  <Icon className="w-4 h-4 text-red-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground">{item.label}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Alternative */}
      <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm animate-fade-in-up">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 bg-purple-100">
            <ShieldAlert className="w-4 h-4 text-purple-600" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-foreground">Prefere apenas pausar?</p>
            <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">
              Você pode simplesmente sair da conta e voltar quando quiser — seus dados ficarão preservados.
            </p>
            <button
              onClick={() => backend.auth.logout("/")}
              className="text-xs font-semibold text-purple-600 hover:text-purple-800 transition-colors mt-2"
            >
              Sair sem excluir →
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation */}
      <div className="bg-white rounded-3xl p-5 border border-red-100 shadow-sm animate-fade-in-up">
        <h2 className="font-bold text-foreground text-base mb-3">Confirme a exclusão</h2>

        <label className="flex items-start gap-3 p-3 rounded-2xl bg-red-50/50 cursor-pointer mb-4">
          <button
            type="button"
            onClick={() => setAcknowledged(!acknowledged)}
            className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${acknowledged ? "bg-red-500" : "border-2 border-red-300"}`}
          >
            {acknowledged && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
          </button>
          <span className="text-xs text-foreground leading-relaxed">
            Entendo que esta ação é <strong>permanente e irreversível</strong>, e que todos os meus dados serão apagados sem possibilidade de recuperação.
          </span>
        </label>

        <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
          Para confirmar, digite <strong className="text-red-600">{CONFIRM_WORD}</strong> abaixo
        </label>
        <input
          type="text"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-red-200 bg-red-50/30 text-sm focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
          placeholder={CONFIRM_WORD}
          autoComplete="off"
        />

        {error && (
          <p className="text-xs text-red-600 mt-3">{error}</p>
        )}

        <button
          onClick={handleDelete}
          disabled={!canDelete}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm font-bold text-white shadow-md hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed mt-4"
          style={{ background: "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)" }}
        >
          {deleting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Excluindo seus dados...
            </>
          ) : (
            <>
              <Trash2 className="w-4 h-4" /> Excluir minha conta permanentemente
            </>
          )}
        </button>

        <button
          onClick={() => navigate("/perfil")}
          className="w-full text-center text-xs font-medium text-muted-foreground hover:text-foreground transition-colors mt-3"
        >
          Cancelar e voltar ao perfil
        </button>
      </div>
    </main>
  );
}