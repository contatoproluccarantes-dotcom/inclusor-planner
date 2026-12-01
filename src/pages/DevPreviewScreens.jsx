import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { RefreshCw, Monitor, Smartphone, Lock } from "lucide-react";

function DeviceFrame({ title, width, height, src, icon: Icon }) {
  const [key, setKey] = useState(0);
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-2">
        {Icon && <Icon className="w-4 h-4 text-purple-600" />}
        <h3 className="text-sm font-bold text-foreground">{title}</h3>
        <span className="text-[10px] text-muted-foreground">{width}×{height}</span>
        <button
          onClick={() => setKey((k) => k + 1)}
          className="ml-1 flex items-center gap-1 text-[11px] font-semibold text-purple-600 hover:text-purple-700 transition-colors"
          title="Recarregar preview"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Recarregar
        </button>
      </div>
      <div
        className="rounded-[28px] overflow-hidden border-[6px] border-gray-800 shadow-2xl bg-white"
        style={{ width, height }}
      >
        <iframe
          key={key}
          src={src}
          title={title}
          className="w-full h-full block"
          style={{ border: "none" }}
        />
      </div>
    </div>
  );
}

export default function DevPreviewScreens() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && user.role !== "admin") navigate("/", { replace: true });
  }, [user, navigate]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-purple-200 border-t-purple-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 px-6 text-center">
        <Lock className="w-10 h-10 text-purple-400" />
        <h1 className="text-lg font-bold text-foreground">Acesso restrito</h1>
        <p className="text-sm text-muted-foreground">Esta página é exclusiva do desenvolvedor.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-gray-200 px-5 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-black text-foreground" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Dev Preview <span className="text-purple-700">· Welcome</span>
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Edite <code className="text-purple-700">src/pages/Welcome.jsx</code> — as mudanças aparecem aqui ao salvar.
            </p>
          </div>
          <span className="hidden sm:flex items-center gap-1 text-[11px] font-bold text-white px-3 py-1.5 rounded-full" style={{ background: "hsl(var(--brand))" }}>
            <Lock className="w-3 h-3" /> Admin
          </span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 flex flex-col gap-12">
        <section>
          <h2 className="text-base font-bold text-foreground mb-4">Welcome Screen</h2>
          <div className="flex flex-wrap gap-8">
            <DeviceFrame
              title="Welcome (mobile)"
              width={390}
              height={844}
              src="/dev-preview/frame/welcome"
              icon={Smartphone}
            />
            <DeviceFrame
              title="Welcome (desktop)"
              width={1100}
              height={700}
              src="/dev-preview/frame/welcome"
              icon={Monitor}
            />
          </div>
        </section>
      </main>
    </div>
  );
}