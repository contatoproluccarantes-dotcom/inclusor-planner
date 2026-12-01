import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { Eye, UserPlus, UserCheck, X } from "lucide-react";

export default function DevPreviewToggle() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState(() => localStorage.getItem("inclusor-dev-preview") || "normal");

  // Dev preview is restricted to the developer (admin) only — end users never
  // see this toggle.
  if (user?.role !== "admin") return null;

  const setFirstTime = () => {
    localStorage.removeItem("inclusor-welcome-shown");
    sessionStorage.removeItem("inclusor-splash-shown");
    localStorage.setItem("inclusor-dev-preview", "first-time");
    setMode("first-time");
    setOpen(false);
    window.location.href = "/";
  };

  const setEstablished = () => {
    localStorage.setItem("inclusor-welcome-shown", "true");
    sessionStorage.setItem("inclusor-splash-shown", "true");
    localStorage.setItem("inclusor-dev-preview", "established");
    setMode("established");
    setOpen(false);
    window.location.href = "/dashboard";
  };

  const setNormal = () => {
    localStorage.removeItem("inclusor-dev-preview");
    setMode("normal");
    setOpen(false);
    window.location.reload();
  };

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-[80px] left-4 z-[46] w-10 h-10 rounded-full flex items-center justify-center shadow-lg border-2 bg-card"
        style={{ borderColor: mode !== "normal" ? "hsl(var(--brand))" : "hsl(var(--border))" }}
        title="Developer Preview"
      >
        <Eye className="w-4 h-4 text-foreground" />
      </button>

      {open && (
        <div className="fixed bottom-[136px] left-4 z-[46] bg-card border border-border rounded-2xl shadow-2xl p-3 w-56 animate-fade-in">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-foreground">Dev Preview</span>
            <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-1">
            <button
              onClick={setFirstTime}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all ${mode === "first-time" ? "text-white shadow-md" : "text-foreground hover:bg-muted"}`}
              style={mode === "first-time" ? { background: "hsl(var(--brand))" } : {}}
            >
              <UserPlus className="w-3.5 h-3.5" /> First-time user
            </button>
            <button
              onClick={setEstablished}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all ${mode === "established" ? "text-white shadow-md" : "text-foreground hover:bg-muted"}`}
              style={mode === "established" ? { background: "hsl(var(--brand))" } : {}}
            >
              <UserCheck className="w-3.5 h-3.5" /> Established user
            </button>
            <button
              onClick={setNormal}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all ${mode === "normal" ? "text-white shadow-md" : "text-foreground hover:bg-muted"}`}
              style={mode === "normal" ? { background: "hsl(var(--brand))" } : {}}
            >
              <Eye className="w-3.5 h-3.5" /> Normal
            </button>
          </div>
          <p className="text-[10px] text-muted-foreground mt-2 text-center">Alternar jornada de preview</p>
        </div>
      )}
    </>
  );
}