import { useState, useRef, useEffect } from "react";
import { backend } from "@/api/client";
import { Send, Loader2, Sparkles, Wand2 } from "lucide-react";
import { fmtBRL } from "@/lib/scenarioCalculations";

const SCENARIO_SCHEMA = {
  type: "object",
  properties: {
    monthly_contribution: { type: "number", description: "Quanto a familia guardaria por mes neste cenario em R$. Use o valor base do plano se nao houver mudanca no aporte." },
    income_change: { type: "number", description: "Variacao de renda mensal em R$. Positivo = ganho extra, negativo = perda de renda. Use 0 se nao houver mudanca de renda." },
    new_expense: { type: "number", description: "Nova despesa mensal recorrente em R$. Use 0 se nao houver nova despesa." },
    unexpected_expense: { type: "number", description: "Despesa inesperada unica (nao recorrente) em R$. Use 0 se nao houver." },
    duration_months: { type: "number", description: "Duracao do cenario em meses. Para mudancas permanentes, use 120. Para eventos temporarios, use a duracao real (ex: 6 para 6 meses)." },
    horizon_years: { type: "number", description: "Horizonte de projecao em anos (geralmente 10)." },
    label: { type: "string", description: "Nome curto e descritivo para o cenario em portugues." },
    explanation: { type: "string", description: "Explicacao breve em portugues de como voce interpretou o cenario e quais parametros definiu." },
  },
  required: ["monthly_contribution", "income_change", "new_expense", "unexpected_expense", "duration_months", "label", "explanation"],
};

export default function ScenarioChatInput({ plan, onScenarioGenerated }) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [explanation, setExplanation] = useState("");
  const [error, setError] = useState("");
  const taRef = useRef(null);

  const baseContribution = plan?.investment_capacity || 200;
  const familyIncome = plan?.family_income || 0;
  const monthlyTarget = plan?.monthly_savings_needed || 0;

  const autoResize = () => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 100) + "px";
  };

  useEffect(autoResize, [input]);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setLoading(true);
    setError("");
    setExplanation("");

    const prompt = `Voce e uma especialista em planejamento financeiro para familias de pessoas com deficiencia. O usuario descreveu um cenario e voce deve traduzir em parametros estruturados para uma simulacao financeira.

DADOS DO PLANO DA FAMILIA:
- Renda mensal: ${fmtBRL(familyIncome)}
- Capacidade de investimento hoje: ${fmtBRL(baseContribution)}/mes
- Meta mensal de poupanca: ${fmtBRL(monthlyTarget)}
- Horizonte padrao: 10 anos (120 meses)

DESCRICAO DO USUARIO:
"${text}"

REGRAS:
1. monthly_contribution: quanto a familia guardaria por mes DURANTE o cenario. Se nao houver mudanca no habito de poupar, use o valor base (${baseContribution}). Se o cenario envolve guardar mais, some o extra. Se envolve nao conseguir guardar, use 0.
2. income_change: variacao de RENDA mensal. Positivo = ganho extra (ex: novo trabalho). Negativo = perda de renda (ex: demissao). NAO confunda com despesa nova - use new_expense para gastos. Use 0 se nao houver mudanca de renda.
3. new_expense: NOVA despesa mensal recorrente (ex: terapia nova, mensalidade escolar). Use 0 se nao houver.
4. unexpected_expense: gasto UNICO e inesperado (ex: cirurgia, equipamento quebrou). NAO use para despesas recorrentes. Use 0 se nao houver.
5. duration_months: por quantos meses o cenario se aplica. Eventos temporarios (ex: perder renda por 6 meses) usam a duracao real. Mudancas permanentes usam 120.
6. NUNCA duplique valores: se o usuario diz "renda extra de 500", coloque income_change=500 e NAO some 500 no monthly_contribution.
7. label: nome curto em portugues (max 50 caracteres).
8. explanation: explique em portugues, de forma simples e acolhedora, como voce interpretou o cenario e quais parametros usou. Sem asteriscos nem hashtags.

Responda APENAS com o JSON estruturado.`;

    try {
      const result = await backend.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: SCENARIO_SCHEMA,
      });

      const scenarioParams = {
        monthly_contribution: result.monthly_contribution ?? baseContribution,
        income_change: result.income_change ?? 0,
        new_expense: result.new_expense ?? 0,
        unexpected_expense: result.unexpected_expense ?? 0,
        duration_months: result.duration_months ?? 12,
        horizon_years: result.horizon_years ?? 10,
        preset_type: "ia_gerado",
      };

      onScenarioGenerated(scenarioParams, result.label || "Cenário IA", result.explanation || "");
      setExplanation(result.explanation || "");
      setInput("");
      requestAnimationFrame(() => {
        if (taRef.current) taRef.current.style.height = "48px";
      });
    } catch (err) {
      console.error("[ScenarioChatInput] Erro:", err);
      setError("Não consegui gerar o cenário agora. Tente reformular sua descrição.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm space-y-3">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 flex items-center justify-center flex-shrink-0">
          <Wand2 className="w-4 h-4 text-primary" />
        </div>
        <div>
          <h2 className="font-bold text-foreground text-base leading-tight">Descreva um cenário para a IA</h2>
          <p className="text-xs text-muted-foreground">Conte o que imagina e a IA monta a projeção automaticamente</p>
        </div>
      </div>

      {explanation && (
        <div className="rounded-2xl bg-purple-50/60 border border-purple-100 p-3 animate-fade-in">
          <div className="flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-foreground leading-relaxed">{explanation}</p>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 p-3">
          <p className="text-xs text-red-700">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        <div className="flex-1 relative">
          <textarea
            ref={taRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading}
            placeholder="Ex: E se eu parar de trabalhar por 8 meses para cuidar dele? Ou: E se conseguirmos uma renda extra de R$ 800 com um_bico..."
            rows={1}
            className="w-full px-4 py-3 text-sm leading-relaxed rounded-2xl border border-purple-100 bg-white text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/30 resize-none disabled:opacity-50 transition-all shadow-sm"
            style={{ minHeight: "48px", maxHeight: "100px" }}
          />
        </div>
        <button
          type="submit"
          disabled={!input.trim() || loading}
          aria-label="Gerar cenário"
          className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 disabled:opacity-30 hover:scale-105 active:scale-95 transition-transform shadow-lg"
          style={{ background: "hsl(var(--brand))" }}>
          {loading ? <Loader2 className="w-5 h-5 text-white animate-spin" /> : <Send className="w-5 h-5 text-white" />}
        </button>
      </form>
    </div>
  );
}