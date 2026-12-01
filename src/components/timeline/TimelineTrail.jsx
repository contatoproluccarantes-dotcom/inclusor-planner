import { getMilestoneType, STATUS_META } from "@/data/milestoneTypes";

const YEAR_MARKERS = [
  { age: 0, label: "0" },
  { age: 3, label: "3" },
  { age: 6, label: "6" },
  { age: 9, label: "9" },
  { age: 12, label: "12" },
  { age: 15, label: "15" },
  { age: 18, label: "18" },
  { age: 21, label: "21" },
  { age: 25, label: "25" },
];

const MAX_AGE = 25;

export default function TimelineTrail({ milestones, childAge, onSelect }) {
  const sorted = [...milestones].sort((a, b) => (a.age || 0) - (b.age || 0));
  const completed = sorted.filter((m) => m.status === "concluido");
  const lastCompletedAge = completed.length > 0 ? Math.max(...completed.map((m) => m.age || 0)) : 0;
  const progressPct = Math.min(100, (lastCompletedAge / MAX_AGE) * 100);
  const childPct = childAge != null ? Math.min(100, (childAge / MAX_AGE) * 100) : null;

  return (
    <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm">
      <div className="flex items-center justify-between mb-1">
        <h2 className="font-bold text-foreground text-base">Trilha da jornada</h2>
        <span className="text-xs text-muted-foreground">{completed.length} marcos concluídos</span>
      </div>
      <p className="text-xs text-muted-foreground mb-4">Nascimento até 25 anos · toque em um marco para ver detalhes</p>

      <div className="overflow-x-auto scrollbar-hide pb-2 -mx-1 px-1">
        <div className="relative" style={{ minWidth: "760px", height: "140px" }}>
          {/* Base line */}
          <div className="absolute left-0 right-0 top-[64px] h-1.5 bg-purple-100 rounded-full" />
          {/* Progress fill */}
          <div
            className="absolute left-0 top-[64px] h-1.5 rounded-full transition-all duration-700"
            style={{ width: `${Math.max(2, progressPct)}%`, background: "hsl(var(--brand))" }}
          />

          {/* Child age marker */}
          {childPct != null && (
            <div className="absolute top-[56px] -translate-x-1/2 z-20" style={{ left: `${childPct}%` }}>
              <div className="w-3 h-3 rounded-full border-2 border-white shadow-md" style={{ background: "hsl(var(--brand))" }} />
              <div className="absolute top-5 left-1/2 -translate-x-1/2 whitespace-nowrap">
                <span className="text-[9px] font-bold text-white px-1.5 py-0.5 rounded-full" style={{ background: "hsl(var(--brand))" }}>
                  Hoje · {childAge}a
                </span>
              </div>
            </div>
          )}

          {/* Year markers */}
          {YEAR_MARKERS.map((y) => {
            const pct = (y.age / MAX_AGE) * 100;
            const isPassed = childAge != null && y.age <= childAge;
            return (
              <div key={y.age} className="absolute top-[60px] -translate-x-1/2" style={{ left: `${pct}%` }}>
                <div className={`w-2.5 h-2.5 rounded-full mx-auto ${isPassed ? "bg-purple-300" : "bg-purple-100"}`} />
                <span className="text-[9px] text-muted-foreground mt-1 block text-center font-medium">{y.label}a</span>
              </div>
            );
          })}

          {/* Milestone dots */}
          {milestones.map((m, i) => {
            const meta = getMilestoneType(m.milestone_type);
            const Icon = meta.icon;
            const sm = STATUS_META[m.status] || STATUS_META.concluido;
            const pct = Math.min(98, Math.max(2, ((m.age || 0) / MAX_AGE) * 100));
            const isCompleted = m.status === "concluido";
            const isUnlocked = (m.age || 0) <= lastCompletedAge || isCompleted;
            const offsetUp = i % 2 === 0;

            return (
              <button
                key={m.id || i}
                onClick={() => onSelect(m)}
                className="absolute -translate-x-1/2 group z-10"
                style={{ left: `${pct}%`, top: offsetUp ? "8px" : "88px" }}
              >
                {/* Connector line */}
                <div
                  className="absolute left-1/2 w-0.5"
                  style={{
                    height: offsetUp ? "24px" : "24px",
                    bottom: offsetUp ? "auto" : "100%",
                    top: offsetUp ? "100%" : "auto",
                    background: isCompleted ? "hsl(var(--brand))" : "#e9d5ff",
                  }}
                />
                <div
                  className={`relative flex flex-col items-center transition-all ${isUnlocked ? "opacity-100" : "opacity-50"}`}
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center shadow-sm border-2 transition-all group-hover:scale-110 ${isCompleted ? "text-white border-transparent" : "bg-white"}`}
                    style={isCompleted ? { background: "hsl(var(--brand))", borderColor: "hsl(var(--brand))" } : { borderColor: sm.dot }}
                  >
                    <Icon className="w-4 h-4" style={!isCompleted ? { color: sm.dot } : {}} />
                  </div>
                  <span className="text-[8px] font-bold text-foreground mt-0.5 max-w-[60px] text-center leading-tight truncate">
                    {m.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}