import { Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Line, ComposedChart, Legend } from "recharts";
import { fmtBRL } from "@/lib/scenarioCalculations";

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white rounded-2xl shadow-xl border border-purple-100 p-3 min-w-[120px]">
      <p className="font-bold text-foreground text-xs mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-xs" style={{ color: p.color || p.stroke }}>
          {p.name}: <span className="font-semibold">{fmtBRL(p.value)}</span>
        </p>
      ))}
    </div>
  );
}

export default function ProjectionChart({ projection, comparisonProjection, scenarioName, comparisonName }) {
  const hasComparison = !!comparisonProjection;

  const data = hasComparison
    ? projection.chartData.map((d, i) => ({
        ...d,
        comparacao: comparisonProjection.chartData[i]?.saldo ?? 0,
      }))
    : projection.chartData;

  return (
    <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm">
      <div className="flex items-center justify-between mb-1">
        <h2 className="font-bold text-foreground text-base">Projeção do cenário</h2>
        <span className="text-xs font-semibold text-purple-600">{projection.achievementPct.toFixed(0)}% da meta</span>
      </div>
      <p className="text-xs text-muted-foreground mb-4">
        {hasComparison
          ? `${scenarioName || "Cenário 1"} vs ${comparisonName || "Cenário 2"}`
          : "Saldo projetado vs meta do plano"}
      </p>

      <ResponsiveContainer width="100%" height={220}>
        {hasComparison ? (
          <ComposedChart data={data} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0e8ff" />
            <XAxis dataKey="year" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "#9ca3af" }} axisLine={false} tickLine={false} tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
            <Tooltip content={<ChartTooltip />} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Area type="monotone" dataKey="saldo" name={scenarioName || "Cenário 1"} stroke="#8B5CF6" fill="url(#gradPurple)" strokeWidth={2.5} />
            <Area type="monotone" dataKey="comparacao" name={comparisonName || "Cenário 2"} stroke="#06B6D4" fill="url(#gradCyan)" strokeWidth={2.5} />
            <defs>
              <linearGradient id="gradPurple" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradCyan" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#06B6D4" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#06B6D4" stopOpacity={0} />
              </linearGradient>
            </defs>
          </ComposedChart>
        ) : (
          <ComposedChart data={data} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0e8ff" />
            <XAxis dataKey="year" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "#9ca3af" }} axisLine={false} tickLine={false} tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
            <Tooltip content={<ChartTooltip />} />
            <Area type="monotone" dataKey="saldo" name="Saldo projetado" stroke="#8B5CF6" fill="url(#gradSingle)" strokeWidth={2.5} />
            <Line type="monotone" dataKey="meta" name="Meta do plano" stroke="#06B6D4" strokeWidth={2} strokeDasharray="5 5" dot={false} />
            <defs>
              <linearGradient id="gradSingle" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
              </linearGradient>
            </defs>
          </ComposedChart>
        )}
      </ResponsiveContainer>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-purple-50 p-3">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Saldo final projetado</p>
          <p className="text-lg font-black text-purple-700">{fmtBRL(projection.finalBalance)}</p>
        </div>
        <div className={`rounded-2xl border p-3 ${projection.riskBg}`}>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Avaliação</p>
          <p className={`text-lg font-black ${projection.riskColor}`}>{projection.riskLabel}</p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className="text-center">
          <p className="text-[10px] text-muted-foreground">Impacto mensal</p>
          <p className={`text-sm font-bold ${projection.monthlyImpact >= 0 ? "text-green-600" : "text-red-600"}`}>
            {projection.monthlyImpact >= 0 ? "+" : ""}{fmtBRL(projection.monthlyImpact)}
          </p>
        </div>
        <div className="text-center">
          <p className="text-[10px] text-muted-foreground">Impacto anual</p>
          <p className={`text-sm font-bold ${projection.annualImpact >= 0 ? "text-green-600" : "text-red-600"}`}>
            {projection.annualImpact >= 0 ? "+" : ""}{fmtBRL(projection.annualImpact)}
          </p>
        </div>
      </div>
    </div>
  );
}