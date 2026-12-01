import { useNavigate, useLocation } from "react-router-dom";
import InclusorLogo from "@/components/chat/InclusorLogo";
import { backend } from "@/api/client";
import {
  User,
  Settings,
  History,
  HelpCircle,
  BookOpen,
  Lock,
  Info,
  LogOut,
  X,
  Home,
  FileText,
  Compass,
  Trophy,
  MessageCircle } from
"lucide-react";

const PRIMARY_NAV = [
{ icon: Home, label: "Início", path: "/dashboard" },
{ icon: FileText, label: "Meu Plano", path: "/meu-plano" },
{ icon: Compass, label: "Descubra", path: "/direitos" },
{ icon: Trophy, label: "Impacto", path: "/conquistas" },
{ icon: MessageCircle, label: "Chat", path: "/planner" }];


const NAV_ITEMS = [
{ icon: User, label: "Perfil", path: "/perfil" },
{ icon: Settings, label: "Configurações", path: "/configuracoes" },
{ icon: History, label: "Histórico", path: "/linha-do-tempo" },
{ icon: HelpCircle, label: "Ajuda", path: "/suporte" },
{ icon: BookOpen, label: "Metodologia", path: "/metodologia" },
{ icon: Lock, label: "Privacidade", path: "/privacidade" },
{ icon: Info, label: "Sobre o projeto", path: "/sobre" }];


export default function Sidebar({ open, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNav = (item) => {
    navigate(item.path);
    onClose?.();
  };

  const handleLogout = () => {
    backend.auth.logout();
  };

  const navButtonClass = (isCurrent) =>
  `w-full flex items-center gap-4 px-4 py-3 text-left transition-all rounded-3xl font-semibold text-sm ${
  isCurrent ?
  "bg-black dark:bg-mGreen text-white dark:text-onAccent shadow-md" :
  "text-mText dark:text-mTextMuted hover:bg-white/40 dark:hover:bg-white/10"}`;

  return (
    <>
      {open &&
      <div
        className="fixed inset-0 bg-black/30 z-30 md:hidden"
        onClick={onClose} />

      }

      <aside
        className={`
          fixed top-0 left-0 h-full w-64 z-40 flex flex-col
          bg-[#ffffff] md:bg-[#f7edff] dark:bg-[#191c1e] border-r border-mBorder/40
          rounded-r-[28px] md:rounded-none
          transition-transform duration-300 ease-in-out
          ${open ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0 md:static md:z-auto md:flex
          md:h-[calc(100vh-24px)] md:sticky md:top-3 md:m-3 md:rounded-[40px] md:border md:border-mBorder md:flex-shrink-0
        `}>
        
        <div className="flex items-center justify-between px-5 pt-8 pb-6 rounded-[40px]">
          <InclusorLogo size="sm" />
          <button
            onClick={onClose}
            className="md:hidden text-mTextMuted hover:text-mText transition-colors">
            
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-5 py-2 flex flex-col gap-1.5 overflow-y-auto scrollbar-hide">
          {/* Desktop-only primary navigation */}
          <div className="hidden md:flex flex-col gap-1.5 mb-2 pb-3 border-b border-mBorder/40">
            {PRIMARY_NAV.map((item, i) => {
              const Icon = item.icon;
              const isCurrent = location.pathname === item.path;
              return (
                <button
                  key={i}
                  onClick={() => handleNav(item)}
                  className={navButtonClass(isCurrent)}>
                  
                  <Icon size={20} strokeWidth={2} className="flex-shrink-0" />
                  <span className="leading-tight">{item.label}</span>
                </button>);

            })}
          </div>

          {NAV_ITEMS.map((item, i) => {
            const Icon = item.icon;
            const isCurrent = location.pathname === item.path;
            return (
              <button
                key={i}
                onClick={() => handleNav(item)}
                className={navButtonClass(isCurrent)}>
                
                <Icon size={20} strokeWidth={2} className="flex-shrink-0" />
                <span className="leading-tight">{item.label}</span>
              </button>);

          })}

        </nav>

        <div className="px-5 py-5">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-4 px-4 py-3 rounded-3xl text-sm font-semibold text-red-600 hover:bg-white/40 dark:hover:bg-white/10 transition-colors">
            
            <LogOut size={20} strokeWidth={2} /> Sair
          </button>
        </div>
      </aside>
    </>);

}