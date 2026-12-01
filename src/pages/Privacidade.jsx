import { Lock, Shield, Eye, Trash2 } from "lucide-react";
import InfoPageShell from "@/components/InfoPageShell";

export default function Privacidade() {
  return (
    <InfoPageShell title="Privacidade" icon={Lock}>
      <div className="space-y-4">
        <div className="bg-white rounded-2xl p-5 border border-purple-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary" />
            </div>
            <h2 className="font-bold text-foreground text-sm">Seus dados são seus</h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Todas as informações que você compartilha com o Inclusor Planner são privadas e vinculadas apenas à sua conta. Nenhum outro usuário tem acesso aos seus dados.
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-purple-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 flex items-center justify-center">
              <Eye className="w-5 h-5 text-primary" />
            </div>
            <h2 className="font-bold text-foreground text-sm">O que coletamos</h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Coletamos apenas as informações necessárias para gerar seu plano financeiro: dados da família, despesas, renda e informações sobre a pessoa com deficiência. Nada além do essencial.
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-purple-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 flex items-center justify-center">
              <Trash2 className="w-5 h-5 text-primary" />
            </div>
            <h2 className="font-bold text-foreground text-sm">Exclusão de conta</h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Você pode excluir sua conta e todos os dados associados a qualquer momento na página de Perfil. A exclusão é permanente e irreversível.
          </p>
        </div>

        <div className="bg-purple-50 rounded-2xl p-5 border border-purple-100">
          <p className="text-xs text-muted-foreground leading-relaxed">
            Em caso de dúvidas sobre privacidade, entre em contato através da página de Ajuda.
          </p>
        </div>
      </div>
    </InfoPageShell>
  );
}