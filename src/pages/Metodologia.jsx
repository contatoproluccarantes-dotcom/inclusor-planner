import { BookOpen, Calculator, Heart, Target } from "lucide-react";
import InfoPageShell from "@/components/InfoPageShell";

export default function Metodologia() {
  return (
    <InfoPageShell title="Metodologia" icon={BookOpen}>
      <div className="space-y-4">
        <div className="bg-white rounded-2xl p-5 border border-purple-100 shadow-sm">
          <h2 className="font-bold text-foreground text-base mb-3">Como funciona o Inclusor Planner</h2>
          <p className="text-sm text-muted-foreground leading-relaxed mb-4">
            O Inclusor Planner combina inteligência artificial com princípios de planejamento financeiro de longo prazo, adaptados especificamente para famílias de pessoas com deficiência.
          </p>
          <div className="space-y-3">
            <div className="flex gap-3 items-start">
              <div className="w-8 h-8 flex items-center justify-center flex-shrink-0">
                <Heart className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground text-sm">Abordagem humana</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">Perguntas simples e acolhedoras, sem jargão técnico ou financeiro.</p>
              </div>
            </div>
            <div className="flex gap-3 items-start">
              <div className="w-8 h-8 flex items-center justify-center flex-shrink-0">
                <Calculator className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground text-sm">Cálculo personalizado</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">Projeções de 30 anos considerando terapias, educação, adaptações e cuidados ao longo da vida.</p>
              </div>
            </div>
            <div className="flex gap-3 items-start">
              <div className="w-8 h-8 flex items-center justify-center flex-shrink-0">
                <Target className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground text-sm">Metas realistas</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">Sugestões de investimento e economia baseadas na sua realidade, não em valores genéricos.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-purple-50 rounded-2xl p-5 border border-purple-100">
          <p className="text-xs text-muted-foreground leading-relaxed">
            <strong className="text-foreground">Aviso importante:</strong> As projeções são estimativas baseadas nos dados fornecidos e não constituem aconselhamento financeiro profissional. Consulte sempre um especialista para decisões importantes.
          </p>
        </div>
      </div>
    </InfoPageShell>
  );
}