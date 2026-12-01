import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "@/components/dashboard/Sidebar";
import MobileBackButton from "@/components/MobileBackButton";
import { Menu, LifeBuoy, Users, MessageCircle, Mail, ExternalLink, Heart, BookOpen, Phone } from "lucide-react";

const SPECIALISTS = [
  {
    icon: MessageCircle,
    name: "Planner Chatbot",
    role: "Assistente de planejamento",
    description: "Converse com nossa IA especializada para dúvidas rápidas sobre seu plano.",
    action: "/planner",
    actionLabel: "Abrir conversa",
    gradient: "from-purple-500 to-cyan-500",
  },
  {
    icon: Mail,
    name: "Equipe de Suporte",
    role: "Atendimento humano",
    description: "Fale com nossa equipe para questões técnicas ou dúvidas sobre a plataforma.",
    action: "mailto:contact@inclusorai.com",
    actionLabel: "Enviar e-mail",
    gradient: "from-blue-500 to-purple-500",
  },
  {
    icon: Phone,
    name: "Consultoria Especializada",
    role: "Profissionais parceiros",
    description: "Conecte-se com advogados, assistentes sociais e planejadores financeiros especializados em PcD.",
    action: "/planner",
    actionLabel: "Solicitar contato",
    gradient: "from-cyan-500 to-green-500",
  },
];

const COMMUNITY_LINKS = [
  {
    icon: Users,
    title: "Grupo de Famílias PcD",
    description: "Comunidade no WhatsApp onde famílias compartilham experiências, dúvidas e conquistas.",
    tag: "WhatsApp",
    url: "#",
  },
  {
    icon: Heart,
    title: "Fórum Inclusor",
    description: "Discussões sobre direitos, educação, terapias e planejamento financeiro para PcD.",
    tag: "Fórum",
    url: "#",
  },
  {
    icon: BookOpen,
    title: "Central de Conteúdos",
    description: "Guias práticos, artigos e tutoriais sobre inclusão, benefícios e organização financeira.",
    tag: "Blog",
    url: "#",
  },
];

export default function Suporte() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
              <LifeBuoy className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-foreground" style={{ fontFamily: "'Poppins', sans-serif" }}>
                Comunidade e <span className="text-purple-700">Suporte</span>
              </h1>
              <p className="text-xs text-muted-foreground hidden md:block">Você não está sozinho nesta jornada</p>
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

  return shell(
    <main className="flex-1 flex flex-col gap-5 px-5 py-5 max-w-2xl w-full mx-auto pb-12">
      {/* Hero */}
      <div className="rounded-[64px] p-6 text-white shadow-lg animate-fade-in-up" style={{ background: "hsl(var(--brand))" }}>
        <h2 className="text-lg font-bold mb-1">Estamos aqui para ajudar</h2>
        <p className="text-sm opacity-90 leading-relaxed">
          A Inclusor AI conecta você com especialistas e comunidades que entendem a realidade de famílias de pessoas com deficiência. Escolha o canal que faz mais sentido para você.
        </p>
      </div>

      {/* Specialists */}
      <div>
        <h2 className="font-bold text-foreground text-base mb-3">Fale com especialistas</h2>
        <div className="space-y-3">
          {SPECIALISTS.map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={i} className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm flex items-start gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 bg-[hsl(var(--brand))]`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-foreground text-sm">{s.name}</h3>
                  <p className="text-xs text-purple-600 font-medium mb-1">{s.role}</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">{s.description}</p>
                  <button
                    onClick={() => s.action.startsWith("/") ? navigate(s.action) : window.open(s.action, "_blank")}
                    className="mt-3 flex items-center gap-1 text-xs font-bold text-purple-600 hover:text-purple-800 transition-colors"
                  >
                    {s.actionLabel} <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Community */}
      <div>
        <h2 className="font-bold text-foreground text-base mb-1">Grupos e comunidades</h2>
        <p className="text-xs text-muted-foreground mb-3">Conecte-se com famílias que vivenciam situações similares</p>
        <div className="space-y-3">
          {COMMUNITY_LINKS.map((c, i) => {
            const Icon = c.icon;
            return (
              <a
                key={i}
                href={c.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-4 bg-white rounded-3xl p-5 border border-purple-100 shadow-sm hover:shadow-md hover:border-purple-300 transition-all group"
              >
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 bg-purple-50 group-hover:bg-purple-100 transition-colors">
                  <Icon className="w-5 h-5 text-purple-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="font-bold text-foreground text-sm">{c.title}</h3>
                    <span className="text-[10px] font-bold text-purple-600 bg-purple-100 px-2 py-0.5 rounded-full">{c.tag}</span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{c.description}</p>
                </div>
                <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-purple-600 transition-colors flex-shrink-0 mt-1" />
              </a>
            );
          })}
        </div>
      </div>

      {/* Emergency note */}
      <div className="rounded-3xl p-5 bg-purple-50 border border-purple-200">
        <div className="flex items-start gap-3">
          <Heart className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-foreground mb-1">Importante</p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              A Inclusor AI é uma ferramenta de planejamento financeiro e não substitui orientação profissional individualizada. Para decisões jurídicas, médicas ou de benefícios, consulte sempre um profissional especializado.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}