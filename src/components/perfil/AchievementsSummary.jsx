import { Link } from "react-router-dom";
import { ACHIEVEMENTS } from "@/data/achievements";
import { Trophy, ChevronRight } from "lucide-react";

export default function AchievementsSummary({ unlockedBadges = [] }) {
  const unlockedSet = new Set(unlockedBadges.map((b) => b.badge_id));
  const unlockedCount = unlockedSet.size;
  const recent = ACHIEVEMENTS.filter((a) => unlockedSet.has(a.id)).slice(-3);

  return (
    <Link
      to="/conquistas"
      className="block bg-white rounded-3xl p-5 border border-purple-100 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 flex items-center justify-center">
            <Trophy className="w-4 h-4 text-primary" />
          </div>
          <h2 className="font-bold text-foreground text-base">Conquistas</h2>
        </div>
        <div className="flex items-center gap-1 text-xs font-semibold text-purple-600">
          {unlockedCount}/{ACHIEVEMENTS.length}
          <ChevronRight className="w-3.5 h-3.5" />
        </div>
      </div>
      {recent.length > 0 ? (
        <div className="flex gap-2">
          {recent.map((badge) => {
            const Icon = badge.icon;
            return (
              <div
                key={badge.id}
                className="flex-1 flex flex-col items-center gap-1 p-2 rounded-xl bg-purple-50/50"
              >
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-white" style={{ background: "hsl(var(--brand))" }}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <span className="text-[9px] font-semibold text-foreground text-center leading-tight">{badge.title}</span>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">Converse com o Planner para desbloquear suas primeiras conquistas.</p>
      )}
    </Link>
  );
}