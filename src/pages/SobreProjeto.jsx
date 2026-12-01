import { Info, Heart, Target, Users } from "lucide-react";
import InfoPageShell from "@/components/InfoPageShell";

export default function SobreProjeto() {
  return (
    <InfoPageShell title="Sobre o Projeto" icon={Info}>
      <div className="space-y-4">
        <div className="bg-white rounded-2xl p-5 border border-purple-100 shadow-sm text-center">
          <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-lg mx-auto mb-4">
            <img src="/brand/inclusor-logo-mark.png"

            alt="Inclusor"
            className="w-full h-full object-cover" />
            
          </div>
          <h2 className="text-foreground text-lg [font-family:'Plus_Jakarta_Sans',_ui-sans-serif,_system-ui,_sans-serif] font-semibold">Por Inclusor AI©</h2>
          
        </div>

        <div className="bg-white rounded-2xl p-5 border border-purple-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 flex items-center justify-center">
              <Heart className="w-5 h-5 text-primary" />
            </div>
            <h2 className="font-bold text-foreground text-sm">Quem somos nós?</h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">O Inclusor AI é uma startup brasileira de tecnologia que desenvolve soluções com inteligência artificial para construir uma economia mais inclusiva e sustentável.
Nascemos da experiência de quem vive a inclusão de perto e da vontade de transformar problemas sociais em soluções que possam funcionar em escala. A partir disso, criamos tecnologias que conectam educação e planejamento financeiro, investimentos, sustentabilidade e inclusão, ajudando pessoas a tomar decisões melhores para suas próprias vidas e, ao mesmo tempo, contribuindo para uma economia que ofereça mais oportunidades a quem historicamente ficou de fora.
Nossa visão vai além de criar aplicativos: queremos construir um ciclo econômico em que autonomia financeira, sustentabilidade e inclusão se reforcem mutuamente, tornando a inclusão não apenas um objetivo social, mas parte estrutural do desenvolvimento econômico.
Do Brasil para o mundo, construímos tecnologia para que ninguém fique para trás.</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-purple-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 flex items-center justify-center">
              <Target className="w-5 h-5 text-primary" />
            </div>
            <h2 className="font-bold text-foreground text-sm">Nosso objetivo</h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Oferecer uma ferramenta simples, gratuita e acolhedora que ajude famílias a organizar finanças, entender direitos e planejar o futuro com tranquilidade.
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-purple-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 flex items-center justify-center">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <h2 className="font-bold text-foreground text-sm">Para quem é este app?</h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">O Inclusor Planner foi criado para pessoas com deficiência, famílias atípicas e qualquer pessoa que enfrente uma realidade financeira que não cabe em um planejamento genérico.
Ele é especialmente pensado para famílias que precisam considerar despesas relacionadas à deficiência, cuidados, acessibilidade, educação, saúde, benefícios e planejamento de longo prazo, oferecendo uma experiência personalizada em vez de assumir que todas as famílias têm as mesmas necessidades.
          </p>
        </div>

        <div className="text-center py-4">
          
        </div>
      </div>
    </InfoPageShell>);
}