import { CheckCircle2, Star } from "lucide-react";

function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

const RISK_COLORS = {
  "Muito Baixo": "bg-emerald-100 text-emerald-700",
  "Baixo": "bg-blue-100 text-blue-700",
  "Médio": "bg-purple-100 text-purple-700",
  "Alto": "bg-orange-100 text-orange-700",
};

export default function PortfolioTable({ portfolio, monthlyAmount }) {
  return (
    <div className="bg-card rounded-2xl border border-border overflow-hidden">
      <div className="p-5 border-b border-border">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Portfólio Sugerido</h3>
          <span className="text-xs bg-primary/10 text-primary font-semibold px-3 py-1 rounded-full">
            {formatCurrency(monthlyAmount)}/mês
          </span>
        </div>
      </div>

      <div className="divide-y divide-border">
        {portfolio.map((fund, i) => (
          <div key={i} className="p-4 hover:bg-muted/30 transition-colors">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold text-foreground">{fund.name}</span>
                  {fund.esg && (
                    <span className="text-xs bg-emerald-50 text-emerald-600 border border-emerald-200 px-2 py-0.5 rounded-full font-medium">
                      ESG ✓
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mb-2">{fund.description}</p>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${RISK_COLORS[fund.risk] || "bg-muted text-muted-foreground"}`}>
                    {fund.risk}
                  </span>
                  <span className="text-xs text-muted-foreground">{fund.type}</span>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, si) => (
                      <Star
                        key={si}
                        className={`w-3 h-3 ${si < Math.round(fund.inclusion_score) ? "fill-amber-400 text-amber-400" : "text-muted"}`}
                      />
                    ))}
                    <span className="text-xs text-muted-foreground ml-1">Inclusão</span>
                  </div>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-sm font-bold gradient-text">{formatCurrency(fund.monthly_value)}</div>
                <div className="text-xs text-muted-foreground">{fund.allocation}% do total</div>
                <div className="text-xs text-muted-foreground mt-0.5">mín. {formatCurrency(fund.min)}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 bg-muted/20 border-t border-border">
        <div className="flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
          <p className="text-xs text-muted-foreground">
            Sugestões baseadas em fundos com práticas comprovadas de inclusão de PcD. Não constitui recomendação de investimento. Consulte um assessor financeiro.
          </p>
        </div>
      </div>
    </div>
  );
}