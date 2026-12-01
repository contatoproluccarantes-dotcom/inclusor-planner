import { Slider } from "@/components/ui/slider";
import { fmtBRL } from "@/lib/scenarioCalculations";

function SliderRow({ label, value, min, max, step, onChange, formatValue, prefix }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <span className="text-sm font-bold text-purple-600">
          {formatValue ? formatValue(value) : `${prefix || ""}${fmtBRL(value)}`}
        </span>
      </div>
      <Slider
        value={[value]}
        onValueChange={(v) => onChange(v[0])}
        min={min}
        max={max}
        step={step}
        className="w-full"
      />
      <div className="flex justify-between mt-1">
        <span className="text-[10px] text-muted-foreground">{formatValue ? formatValue(min) : fmtBRL(min)}</span>
        <span className="text-[10px] text-muted-foreground">{formatValue ? formatValue(max) : fmtBRL(max)}</span>
      </div>
    </div>
  );
}

export default function ScenarioSliders({ params, onChange }) {
  const update = (key) => (val) => onChange({ ...params, [key]: val });

  return (
    <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm space-y-5">
      <h2 className="font-bold text-foreground text-base">Ajuste o cenário</h2>

      <SliderRow
        label="Quanto guardar por mês"
        value={params.monthly_contribution}
        min={25}
        max={1000}
        step={25}
        onChange={update("monthly_contribution")}
      />

      <SliderRow
        label="Variação de renda mensal"
        value={params.income_change}
        min={-5000}
        max={5000}
        step={50}
        onChange={update("income_change")}
        formatValue={(v) => (v >= 0 ? `+${fmtBRL(v)}` : fmtBRL(v))}
      />

      <SliderRow
        label="Nova despesa mensal"
        value={params.new_expense}
        min={0}
        max={2000}
        step={50}
        onChange={update("new_expense")}
      />

      <SliderRow
        label="Despesa inesperada (única)"
        value={params.unexpected_expense}
        min={0}
        max={20000}
        step={500}
        onChange={update("unexpected_expense")}
      />

      <SliderRow
        label="Duração do cenário"
        value={params.duration_months}
        min={1}
        max={120}
        step={1}
        onChange={update("duration_months")}
        formatValue={(v) => `${v} ${v === 1 ? "mês" : "meses"}`}
      />

      <SliderRow
        label="Horizonte de projeção"
        value={params.horizon_years}
        min={1}
        max={30}
        step={1}
        onChange={update("horizon_years")}
        formatValue={(v) => `${v} ${v === 1 ? "ano" : "anos"}`}
      />
    </div>
  );
}