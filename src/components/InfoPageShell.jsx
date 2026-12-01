import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, ChevronLeft } from "lucide-react";
import Sidebar from "@/components/dashboard/Sidebar";

export default function InfoPageShell({ title, icon: Icon, children }) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center gap-3 px-5 md:px-8 py-5 bg-background sticky top-0 z-20 safe-area-top">
          <button
            onClick={() => setMenuOpen(true)}
            className="md:hidden text-muted-foreground hover:text-foreground transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          <button
            onClick={() => navigate(-1)}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-mText flex items-center gap-2">
            {Icon && <Icon className="w-5 h-5 text-mGreen" />}
            {title}
          </h1>
        </header>
        <main className="flex-1 px-5 md:px-8 py-2 max-w-3xl w-full mx-auto pb-24 md:pb-6">
          {children}
        </main>
        <footer className="text-center py-5 text-xs text-mTextMuted">
          © 2026 Inclusor · Todos os direitos reservados
        </footer>
      </div>
    </div>
  );
}