import { Settings, Bell, Smartphone, Database, Moon, Sun } from "lucide-react";
import InfoPageShell from "@/components/InfoPageShell";
import { Switch } from "@/components/ui/switch";
import { useTheme } from "@/lib/ThemeContext";

export default function Configuracoes() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <InfoPageShell title="Configurações" icon={Settings}>
      <div className="space-y-4">
        <div className="bg-white rounded-2xl p-5 border border-purple-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 flex items-center justify-center">
              <Bell className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="font-bold text-foreground text-sm">Notificações</h2>
              <p className="text-xs text-muted-foreground">Gerencie seus lembretes e alertas</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Você pode configurar lembretes de economia, alertas de metas e notificações sobre novos benefícios diretamente no seu perfil.
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-purple-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "hsl(var(--brand))" }}>
              <Smartphone className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-foreground text-sm">Aparência</h2>
              <p className="text-xs text-muted-foreground">Tema e exibição</p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 mt-2">
            <div className="flex items-center gap-2">
              {isDark ? <Moon className="w-4 h-4 text-purple-600" /> : <Sun className="w-4 h-4 text-amber-500" />}
              <span className="text-sm font-medium text-foreground">{isDark ? "Modo escuro ativo" : "Modo claro ativo"}</span>
            </div>
            <Switch checked={isDark} onCheckedChange={toggleTheme} aria-label="Alternar tema" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-purple-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "hsl(var(--brand))" }}>
              <Database className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-foreground text-sm">Dados e Privacidade</h2>
              <p className="text-xs text-muted-foreground">Seus dados estão seguros</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Todos os seus dados são privados e protegidos. Você pode solicitar a exclusão da sua conta a qualquer momento no perfil.
          </p>
        </div>
      </div>
    </InfoPageShell>
  );
}