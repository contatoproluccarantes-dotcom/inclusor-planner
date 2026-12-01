import { useLocation, useNavigate } from "react-router-dom";
import { useRef, useEffect } from "react";
import { Home, FileText, Compass, Trophy, MessageCircle } from "lucide-react";

const TABS = [
  { icon: Home, label: "Início", path: "/dashboard" },
  { icon: FileText, label: "Meu Plano", path: "/meu-plano" },
  { icon: Compass, label: "Descubra", path: "/direitos" },
  { icon: Trophy, label: "Impacto", path: "/conquistas" },
  { icon: MessageCircle, label: "Chat", path: "/planner" },
];

const HIDDEN_ROUTES = ["/", "/dev-preview", "/login"];

export default function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  // Per-tab cache of the last-visited path; falls back to the tab root.
  const tabCache = useRef({});
  // Tracks the tab group the user is currently under (persists across
  // non-tab sub-routes so we still know which tab to attribute them to).
  const activeTabRef = useRef(null);

  const matchedTab = TABS.find((t) => t.path === location.pathname);
  const activeTab = matchedTab?.path || activeTabRef.current;

  useEffect(() => {
    if (matchedTab) {
      activeTabRef.current = matchedTab.path;
    }
    if (activeTabRef.current) {
      tabCache.current[activeTabRef.current] = location.pathname;
    }
  }, [location.pathname, matchedTab]);

  if (HIDDEN_ROUTES.includes(location.pathname)) return null;

  const handleTabTap = (tabPath) => {
    if (activeTab === tabPath) {
      // Tapping the already-active tab resets to its root.
      tabCache.current[tabPath] = tabPath;
      navigate(tabPath);
    } else {
      // Restore the cached sub-path for this tab, or its root.
      navigate(tabCache.current[tabPath] || tabPath);
    }
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden pointer-events-none px-4 pb-[env(safe-area-inset-bottom,0px)]">
      <div
        className="max-w-md mx-auto backdrop-blur-[18px] backdrop-saturate-150 shadow-[0_8px_32px_rgba(0,0,0,0.10)] border border-white/40 dark:border-white/10 px-2.5 py-2 mb-2 pointer-events-auto rounded-[40px]"
        style={{ backgroundColor: "rgba(255,255,255,0.12)" }}
      >

        <div className="flex items-center justify-around">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.path;
            return (
              <button
                key={tab.path}
                onClick={() => handleTabTap(tab.path)}
                className="flex flex-col items-center gap-0.5 py-1 px-1.5 rounded-2xl transition-all active:scale-90"
              >
                <div className={`p-[5px] rounded-xl transition-all ${isActive ? "bg-mGreen shadow-sm" : ""}`}>
                  <Icon
                    size={19}
                    strokeWidth={isActive ? 2.5 : 2}
                    className={isActive ? "text-onAccent" : "text-mTextMuted"}
                  />
                </div>
                <span className={`text-[8.5px] font-semibold tracking-tight ${isActive ? "text-mGreen" : "text-mTextMuted"}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}