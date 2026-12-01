import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { backend } from "@/api/client";
import Sidebar from "@/components/dashboard/Sidebar";
import MobileBackButton from "@/components/MobileBackButton";
import AchievementsSummary from "@/components/perfil/AchievementsSummary";
import { Menu, User, Lock, Mail, Bell, Loader2, Save, Check, Phone, MapPin, Trash2 } from "lucide-react";
import { checkAndUnlockAchievements } from "@/lib/achievementsSync";

export default function Perfil() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [user, setUser] = useState(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [prefs, setPrefs] = useState({
    email_notifications: true,
    expense_reminders: true,
    goal_alerts: true,
    document_reminders: true,
  });
  const [unlockedBadges, setUnlockedBadges] = useState([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const me = await backend.auth.me();
        if (!mounted) return;
        setUser(me);
        setFullName(me.full_name || "");
        const extra = me.extra_data || {};
        setPhone(extra.phone || "");
        setCity(extra.city || "");
        setState(extra.state || "");
        if (extra.communication_prefs) setPrefs(extra.communication_prefs);
        const achResult = await checkAndUnlockAchievements(me.id);
        if (achResult?.allBadges) setUnlockedBadges(achResult.allBadges);
      } catch (e) {
        console.error("[Perfil] Erro:", e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await backend.auth.updateMe({
        full_name: fullName,
        extra_data: {
          phone,
          city,
          state,
          communication_prefs: prefs,
        },
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      console.error("[Perfil] Erro ao salvar:", e);
    } finally {
      setSaving(false);
    }
  };

  const togglePref = (key) => setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));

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
              <User className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-foreground" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Meu <span className="text-purple-700">Perfil</span>
              </h1>
              <p className="text-xs text-muted-foreground hidden md:block">Gerencie seus dados e preferências</p>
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

  return shell(
    <main className="flex-1 flex flex-col gap-4 px-5 py-5 max-w-2xl w-full mx-auto pb-12">
      {/* Achievements summary */}
      <AchievementsSummary unlockedBadges={unlockedBadges} />

      {/* Avatar + email */}
      <div className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-xl font-black flex-shrink-0" style={{ background: "hsl(var(--brand))" }}>
          {(fullName || user?.email || "?")[0].toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="font-bold text-foreground text-base truncate">{fullName || "Sem nome"}</p>
          <p className="text-sm text-muted-foreground truncate flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5 flex-shrink-0" /> {user?.email}
          </p>
          <p className="text-xs text-purple-600 font-medium mt-0.5 capitalize">{user?.role || "Usuário"}</p>
        </div>
      </div>

      {/* Dados básicos */}
      <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <User className="w-4 h-4 text-purple-600" />
          <h2 className="font-bold text-foreground text-base">Dados básicos</h2>
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Nome completo</label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-purple-100 bg-purple-50/30 text-sm focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
            placeholder="Seu nome"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block flex items-center gap-1"><Phone className="w-3 h-3" /> Telefone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-purple-100 bg-purple-50/30 text-sm focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
              placeholder="(11) 99999-9999"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">E-mail</label>
            <input
              type="email"
              value={user?.email || ""}
              disabled
              className="w-full px-4 py-3 rounded-xl border border-purple-100 bg-muted text-sm text-muted-foreground cursor-not-allowed"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block flex items-center gap-1"><MapPin className="w-3 h-3" /> Cidade</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-purple-100 bg-purple-50/30 text-sm focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
              placeholder="Sua cidade"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Estado (UF)</label>
            <input
              type="text"
              value={state}
              onChange={(e) => setState(e.target.value.toUpperCase().slice(0, 2))}
              className="w-full px-4 py-3 rounded-xl border border-purple-100 bg-purple-50/30 text-sm focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
              placeholder="SP"
            />
          </div>
        </div>
      </div>

      {/* Preferências de comunicação */}
      <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm space-y-3">
        <div className="flex items-center gap-2 mb-1">
          <Bell className="w-4 h-4 text-purple-600" />
          <h2 className="font-bold text-foreground text-base">Preferências de comunicação</h2>
        </div>
        {[
          { key: "email_notifications", label: "Notificações por e-mail", desc: "Receber resumos e novidades da plataforma" },
          { key: "expense_reminders", label: "Lembretes de despesas", desc: "Avisar sobre vencimentos de despesas recorrentes" },
          { key: "goal_alerts", label: "Alertas de metas", desc: "Avisar quando atingir ou se afastar das metas" },
          { key: "document_reminders", label: "Lembretes de documentos", desc: "Avisar sobre documentos necessários para benefícios" },
        ].map((item) => (
          <div key={item.key} className="flex items-center justify-between gap-3 py-2 border-b border-purple-50 last:border-0">
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground">{item.label}</p>
              <p className="text-xs text-muted-foreground">{item.desc}</p>
            </div>
            <button
              onClick={() => togglePref(item.key)}
              className={`relative w-11 h-6 rounded-full flex-shrink-0 transition-colors ${prefs[item.key] ? "bg-purple-500" : "bg-gray-200"}`}
            >
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${prefs[item.key] ? "translate-x-5" : ""}`} />
            </button>
          </div>
        ))}
      </div>

      {/* Segurança */}
      <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <Lock className="w-4 h-4 text-purple-600" />
          <h2 className="font-bold text-foreground text-base">Segurança</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-3">Para alterar sua senha, você precisa fazer logout e usar a opção "Esqueci minha senha" na tela de login.</p>
        <button
          onClick={() => backend.auth.logout()}
          className="text-xs font-semibold text-purple-600 hover:text-purple-800 transition-colors"
        >
          Sair da conta →
        </button>
      </div>

      {/* Excluir Conta */}
      <div className="bg-white rounded-3xl p-5 border border-red-100 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <Trash2 className="w-4 h-4 text-red-500" />
          <h2 className="font-bold text-foreground text-base">Excluir Conta</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-3">
          A exclusão da conta remove permanentemente todos os seus dados, planos e histórico. Esta ação não pode ser desfeita.
        </p>
        <button
          onClick={() => navigate("/excluir-conta")}
          className="text-xs font-semibold text-red-500 hover:text-red-700 transition-colors"
        >
          Solicitar exclusão da conta →
        </button>
      </div>

      {/* Save button */}
      <button
        onClick={handleSave}
        disabled={saving}
        className="flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm font-bold text-white shadow-md hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50"
        style={{ background: "hsl(var(--brand))" }}>
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
        {saving ? "Salvando..." : saved ? "Salvo!" : "Salvar alterações"}
      </button>
    </main>
  );
}