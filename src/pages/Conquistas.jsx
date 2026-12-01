import { useState, useEffect } from "react";
import { backend } from "@/api/client";
import Sidebar from "@/components/dashboard/Sidebar";
import { ACHIEVEMENTS } from "@/data/achievements";
import { checkAndUnlockAchievements, getUnlockedAchievements } from "@/lib/achievementsSync";
import { Menu, Loader2, Trophy, Lock, Sparkles, Heart } from "lucide-react";
import { getDevPreviewPlan } from "@/lib/devPreview";
import FirstTimeEmptyState from "@/components/FirstTimeEmptyState";

export default function Conquistas() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [unlocked, setUnlocked] = useState([]);
  const [newlyUnlocked, setNewlyUnlocked] = useState([]);

  const [isFirstTime, setIsFirstTime] = useState(false);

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
          if (mounted) { setIsFirstTime(false); setLoading(false); }
          return;
        }
        const me = await backend.auth.me();
        if (!me) { setLoading(false); return; }
        await getUnlockedAchievements(me.id);
        const result = await checkAndUnlockAchievements(me.id);
        if (!mounted) return;
        if (result?.newBadges?.length > 0) {
          setNewlyUnlocked(result.newBadges);
        }
        setUnlocked(result?.allBadges || []);
      } catch (e) {
        console.error("[Conquistas] Erro:", e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    const unsubscribe = backend.entities.Achievement.subscribe((event) => {
      if (event.type === "create" || event.type === "update") {
        setUnlocked(event.data?.unlocked_badges || []);
      }
    });
    return () => { mounted = false; unsubscribe(); };
  }, []);

  const unlockedMap = new Map(unlocked.map((b) => [b.badge_id, b]));

  const shell = (content) => (
    <div className="min-h-screen flex" style={{ background: "linear-gradient(135deg, #f8f4ff 0%, #f0f9ff 100%)" }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center gap-4 px-5 py-4 border-b border-purple-100 bg-white/60 backdrop-blur-sm sticky top-0 z-20">
          <button onClick={() => setSidebarOpen(true)} className="md:hidden text-muted-foreground hover:text-foreground transition-colors">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 flex items-center justify-center">
              <Trophy className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-foreground" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Conquistas
              </h1>
              <p className="text-xs text-muted-foreground hidden md:block">Cada passo é um cuidado de amor</p>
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

  if (isFirstTime) {
    return shell(
      <FirstTimeEmptyState
        title="Suas conquistas aparecerão aqui"
        message="Complete a entrevista no Chat para começar a desbloquear suas conquistas."
      />
    );
  }

  const unlockedCount = unlocked.length;
  const progressPct = Math.round((unlockedCount / ACHIEVEMENTS.length) * 100);

  return shell(
    <main className="flex-1 flex flex-col gap-4 px-5 py-5 max-w-2xl w-full mx-auto pb-12">
      {/* Progress */}
      <div className="rounded-[64px] p-6 text-white shadow-lg animate-fade-in-up" style={{ background: "hsl(var(--brand))" }}>
        <p className="text-sm font-medium opacity-80 mb-2">Suas conquistas</p>
        <div className="flex items-end gap-2 mb-1">
          <p className="text-4xl font-black">{unlockedCount}</p>
          <p className="text-lg font-bold opacity-80 mb-0.5">/ {ACHIEVEMENTS.length}</p>
        </div>
        <div className="mt-3 h-2 bg-white/20 rounded-full overflow-hidden">
          <div className="h-full bg-white rounded-full transition-all duration-500" style={{ width: `${progressPct}%` }} />
        </div>
        <p className="text-xs opacity-70 mt-3 leading-relaxed">
          Suas conquistas são privadas — ninguém mais vê. São apenas lembretes gentis do quanto você já fez por quem você ama.
        </p>
      </div>

      {/* Newly unlocked banner */}
      {newlyUnlocked.length > 0 && (
        <div className="rounded-2xl bg-green-50 border border-green-200 p-4 flex items-center gap-3 animate-fade-in-up">
          <Sparkles className="w-5 h-5 text-green-600 flex-shrink-0" />
          <div>
            <p className="text-sm font-bold text-green-800">Nova conquista desbloqueada!</p>
            <p className="text-xs text-green-700">
              {newlyUnlocked.map((id) => ACHIEVEMENTS.find((a) => a.id === id)?.title).join(", ")}
            </p>
          </div>
        </div>
      )}

      {/* Badge grid */}
      <div className="grid grid-cols-2 gap-3 animate-fade-in-up">
        {ACHIEVEMENTS.map((badge) => {
          const Icon = badge.icon;
          const unlockData = unlockedMap.get(badge.id);
          const isUnlocked = !!unlockData;
          const isNew = newlyUnlocked.includes(badge.id);
          return (
            <div
              key={badge.id}
              className={`relative rounded-2xl border p-4 flex flex-col items-center text-center transition-all ${
                isUnlocked
                  ? "bg-white border-purple-200 shadow-sm"
                  : "bg-gray-50/60 border-gray-100"
              } ${isNew ? "animate-pulse-gentle" : ""}`}
            >
              {isNew && (
                <span className="absolute -top-1.5 -right-1.5 text-[8px] font-bold text-white px-1.5 py-0.5 rounded-full" style={{ background: "hsl(var(--brand))" }}>
                  NOVO
                </span>
              )}
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 ${
                  isUnlocked ? "text-white" : "text-gray-300 bg-gray-100"
                }`}
                style={isUnlocked ? { background: "hsl(var(--brand))" } : {}}
              >
                {isUnlocked ? <Icon className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
              </div>
              <p className={`text-xs font-bold leading-tight mb-0.5 ${isUnlocked ? "text-foreground" : "text-gray-400"}`}>
                {badge.title}
              </p>
              <p className={`text-[10px] leading-tight ${isUnlocked ? "text-muted-foreground" : "text-gray-300"}`}>
                {badge.description}
              </p>
              {isUnlocked && unlockData.unlocked_date && (
                <p className="text-[9px] text-purple-400 mt-1.5">
                  {new Date(unlockData.unlocked_date).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Message */}
      <div className="rounded-2xl bg-purple-50/60 border border-purple-100 p-4 flex items-start gap-2">
        <Heart className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-muted-foreground leading-relaxed">
          Não há ranking nem comparação aqui. Cada conquista celebra um cuidado real que você teve com sua família. Vá no seu ritmo — cada passo importa.
        </p>
      </div>
    </main>
  );
}