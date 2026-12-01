import { useState, useEffect } from "react";
import { backend } from "@/api/client";
import Sidebar from "@/components/dashboard/Sidebar";
import CaregiverCard from "@/components/cuidador/CaregiverCard";
import InviteSheet from "@/components/cuidador/InviteSheet";
import ActivityFeed from "@/components/cuidador/ActivityFeed";
import EmptyCaregivers from "@/components/cuidador/EmptyCaregivers";
import { revokeCaregiver, updatePermission } from "@/lib/caregiverSync";
import { Menu, UserPlus, Loader2, Activity, Users, Info, Shield } from "lucide-react";

export default function CuidadorMultiplo() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [caregivers, setCaregivers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [inviteOpen, setInviteOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const me = await backend.auth.me();
        if (!mounted) return;
        setUser(me);
        if (me) {
          const [cg, acts] = await Promise.all([
            backend.entities.Caregiver.filter({ plan_owner_id: me.id }, "-created_date", 50),
            backend.entities.CaregiverActivity.filter({ created_by_id: me.id }, "-created_date", 20),
          ]);
          if (mounted) {
            setCaregivers(cg || []);
            setActivities(acts || []);
          }
        }
      } catch (e) {
        console.error("[CuidadorMultiplo] Erro:", e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    const unsubCg = backend.entities.Caregiver.subscribe((event) => {
      setCaregivers((prev) => {
        if (event.type === "create") return [event.data, ...prev];
        if (event.type === "update") return prev.map((c) => (c.id === event.data.id ? event.data : c));
        if (event.type === "delete") return prev.filter((c) => c.id !== event.data.id);
        return prev;
      });
    });
    const unsubAct = backend.entities.CaregiverActivity.subscribe((event) => {
      if (event.type === "create") {
        setActivities((prev) => [event.data, ...prev].slice(0, 20));
      }
    });
    return () => { mounted = false; unsubCg(); unsubAct(); };
  }, []);

  const handleRevoke = async (id, name) => {
    if (!user) return;
    await revokeCaregiver(id, user.id, name);
  };

  const handlePermissionChange = async (id, permission) => {
    if (!user) return;
    const cg = caregivers.find((c) => c.id === id);
    await updatePermission(id, permission, user.id, cg?.name || "");
  };

  const activeCaregivers = caregivers.filter((c) => c.invite_status !== "revogado");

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
              <Users className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-foreground" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Cuidador <span className="text-purple-700">Múltiplo</span>
              </h1>
              <p className="text-xs text-muted-foreground hidden md:block">Compartilhe o cuidado com sua família</p>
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
    <>
      <InviteSheet open={inviteOpen} onClose={() => setInviteOpen(false)} userId={user?.id} />
      <main className="flex-1 flex flex-col gap-4 px-5 py-5 max-w-2xl w-full mx-auto pb-12">
        {/* Info + Invite button */}
        <div className="rounded-[64px] p-5 text-white shadow-lg animate-fade-in-up" style={{ background: "hsl(var(--brand))" }}>
          <div className="flex items-start gap-3 mb-3">
            <Shield className="w-5 h-5 flex-shrink-0 mt-0.5 opacity-80" />
            <p className="text-xs opacity-90 leading-relaxed">
              Você é o cuidador principal e controla quem pode acessar o plano.
              Convide familiares para compartilhar o cuidado — cada um com a permissão que você definir.
            </p>
          </div>
          <button
            onClick={() => setInviteOpen(true)}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-bold bg-white/15 hover:bg-white/25 transition-colors"
          >
            <UserPlus className="w-4 h-4" /> Convidar outro cuidador
          </button>
        </div>

        {/* Caregivers list */}
        <div className="animate-fade-in-up">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-bold text-foreground text-sm flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-600" />
              Cuidadores ({activeCaregivers.length})
            </h2>
          </div>
          {caregivers.length === 0 ? (
            <div className="bg-white rounded-2xl border border-purple-100 shadow-sm">
              <EmptyCaregivers />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {caregivers.map((cg) => (
                <CaregiverCard
                  key={cg.id}
                  caregiver={cg}
                  onRevoke={handleRevoke}
                  onPermissionChange={handlePermissionChange}
                />
              ))}
            </div>
          )}
        </div>

        {/* Activity feed */}
        <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm animate-fade-in-up">
          <div className="flex items-center gap-2 mb-3">
            <Activity className="w-4 h-4 text-purple-600" />
            <h2 className="font-bold text-foreground text-sm">Atividade recente</h2>
          </div>
          <ActivityFeed activities={activities} />
        </div>

        {/* Privacy note */}
        <div className="rounded-2xl bg-purple-50/60 border border-purple-100 p-4 flex items-start gap-2">
          <Info className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground leading-relaxed">
            Tudo aqui é privado e visível apenas para a sua família. Não há ranking público nem comparação entre famílias.
            Cada alteração feita por um cuidador é registrada para que todos acompanhem as mudanças.
          </p>
        </div>
      </main>
    </>
  );
}