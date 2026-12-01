import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { TrendingUp } from "lucide-react";
import SectionCard from "./SectionCard";
import { fmt } from "@/lib/planViewModel";

function ScenarioTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white rounded-2xl shadow-xl border border-purple-100 p-3 text-xs min-w-[140px]">
      <p className="font-bold mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color }}>{p.name}: {fmt(p.value)}</p>
      ))}
    </div>
  );
}

export default function ProjectionSection({ vm }) {
  return (
    <SectionCard icon={TrendingUp} title="Projeção financeira" subtitle="Evolução da poupança nos próximos 12 meses">
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={vm.scenarioData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0e8ff" />
          <XAxis dataKey="mes" tick={{ fontSize: 10, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 10, fill: "#9ca3af" }} axisLine={false} tickLine={false} tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`} />
          <Tooltip content={<ScenarioTooltip />} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Line type="monotone" dataKey="base" name="Cenário base" stroke="#8B5CF6" strokeWidth={2.5} dot={false} />
          <Line type="monotone" dataKey="otimista" name="Otimista" stroke="#22c55e" strokeWidth={2} dot={false} strokeDasharray="4 4" />
          <Line type="monotone" dataKey="estresse" name="Estresse" stroke="#ef4444" strokeWidth={2} dot={false} strokeDasharray="4 4" />
        </LineChart>
      </ResponsiveContainer>
      <div className="grid grid-cols-3 gap-2 mt-3 text-center">
        <div className="rounded-xl bg-purple-50 p-2"><p className="text-[10px] text-muted-foreground">Base (12m)</p><p className="text-xs font-bold text-purple-700">{fmt(vm.investmentCapacity * 12)}</p></div>
        <div className="rounded-xl bg-green-50 p-2"><p className="text-[10px] text-muted-foreground">Otimista (12m)</p><p className="text-xs font-bold text-green-700">{fmt(vm.investmentCapacity * 1.15 * 12)}</p></div>
        <div className="rounded-xl bg-red-50 p-2"><p className="text-[10px] text-muted-foreground">Estresse (12m)</p><p className="text-xs font-bold text-red-700">{fmt(vm.investmentCapacity * 0.7 * 12)}</p></div>
      </div>
    </SectionCard>
  );
}