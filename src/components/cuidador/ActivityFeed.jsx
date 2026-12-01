import { UserPlus, Settings, ShieldOff, Edit3, MessageSquare, FileText, Receipt, CalendarDays, Sliders, Heart, Trophy } from "lucide-react";

const ACTION_ICONS = {
  caregiver_invited: UserPlus,
  permission_changed: Settings,
  access_revoked: ShieldOff,
  plan_updated: Edit3,
  expense_updated: Receipt,
  milestone_updated: CalendarDays,
  scenario_saved: Sliders,
  comment_added: MessageSquare,
  pos_pais_updated: Heart,
  achievement_unlocked: Trophy,
};

function timeAgo(dateStr) {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `há ${min}min`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return `há ${hours}h`;
  const days = Math.floor(hours / 24);
  return `há ${days}d`;
}

export default function ActivityFeed({ activities = [] }) {
  if (activities.length === 0) {
    return (
      <p className="text-xs text-muted-foreground text-center py-4">
        Nenhuma atividade ainda. Quando você ou outro cuidador fizerem mudanças, elas aparecem aqui.
      </p>
    );
  }
  return (
    <div className="space-y-2">
      {activities.map((a, i) => {
        const Icon = ACTION_ICONS[a.action_type] || FileText;
        return (
          <div key={i} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-purple-50/40">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: "hsl(var(--brand))" }}
            >
              <Icon className="w-3.5 h-3.5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-foreground leading-tight">{a.description}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                {a.caregiver_name ? `${a.caregiver_name} · ` : ""}{timeAgo(a.created_date)}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}