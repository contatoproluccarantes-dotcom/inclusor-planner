import { motion } from "framer-motion";
import { TrendingUp, Heart, Download, RefreshCw, Calendar, DollarSign, FileText } from "lucide-react";
import ProjectionsChart from "./ProjectionsChart";
import PortfolioTable from "./PortfolioTable";

function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(value);
}

const DIAGNOSIS_META = {
  verde: { label: "No caminho certo", color: "bg-green-100 text-green-700 border-green-200", dot: "bg-green-500" },
  amarelo: { label: "Atenção necessária", color: "bg-yellow-100 text-yellow-700 border-yellow-200", dot: "bg-yellow-500" },
  laranja: { label: "Vamos reforçar o plano", color: "bg-orange-100 text-orange-700 border-orange-200", dot: "bg-orange-500" },
  vermelho: { label: "Ação urgente", color: "bg-red-100 text-red-700 border-red-200", dot: "bg-red-500" },
};

export default function ResultsDashboard({ result, collectedData, diagnosis, diagnosisReason, onExportPDF, onExportDocx, onRestart }) {
  const { monthly_savings_needed, projections_by_category, portfolio_suggestion, total_30year_projection, current_monthly_disability_costs, years_to_adulthood } = result;

  const cards = [
    {
      icon: DollarSign,
      label: "Poupar por mês",
      value: formatCurrency(monthly_savings_needed),
      sub: "para garantir o futuro",
      color: "from-purple-500 to-purple-600",
    },
    {
      icon: TrendingUp,
      label: "Projeção 30 anos",
      value: formatCurrency(total_30year_projection),
      sub: "capital necessário total",
      color: "from-cyan-500 to-cyan-600",
    },
    {
      icon: Calendar,
      label: "Anos até maioridade",
      value: `${years_to_adulthood} anos`,
      sub: `${collectedData.child_name || "sua criança"} tem ${collectedData.child_age} anos`,
      color: "from-violet-500 to-violet-600",
    },
    {
      icon: Heart,
      label: "Custo mensal atual",
      value: formatCurrency(current_monthly_disability_costs),
      sub: "despesas com deficiência",
      color: "from-sky-500 to-sky-600",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col gap-6 p-4 md:p-6 max-w-3xl mx-auto"
    >
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-xs font-semibold mb-3">
          <Heart className="w-3 h-3" /> Plano personalizado gerado com sucesso
        </div>
        <h2 className="text-2xl font-black text-foreground mb-1">
          Plano Financeiro de{" "}
          <span className="gradient-text">{collectedData.child_name || "sua família"}</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          {collectedData.disability_type} • Grau {collectedData.disability_severity} • {collectedData.state}
        </p>
        {diagnosis && DIAGNOSIS_META[diagnosis] && (
          <div className={`mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold ${DIAGNOSIS_META[diagnosis].color}`}>
            <span className={`w-2 h-2 rounded-full ${DIAGNOSIS_META[diagnosis].dot}`} />
            {DIAGNOSIS_META[diagnosis].label}
            {diagnosisReason && <span className="font-normal opacity-80">· {diagnosisReason}</span>}
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-3">
        {cards.map((card, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-card rounded-2xl p-4 border border-border"
          >
            <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-3`}>
              <card.icon className="w-4 h-4 text-white" />
            </div>
            <div className="text-xl font-black gradient-text">{card.value}</div>
            <div className="text-xs font-semibold text-foreground mt-0.5">{card.label}</div>
            <div className="text-xs text-muted-foreground">{card.sub}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div>
        <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-primary" /> Projeções Detalhadas
        </h3>
        <ProjectionsChart projections={projections_by_category} />
      </div>

      {/* Portfolio */}
      {portfolio_suggestion && portfolio_suggestion.length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-secondary" /> Portfólio de Investimento
          </h3>
          <PortfolioTable portfolio={portfolio_suggestion} monthlyAmount={result.investment_capacity || monthly_savings_needed} />
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          onClick={onExportPDF}
          className="flex-1 flex items-center justify-center gap-2 py-3 px-6 gradient-bg text-white rounded-2xl font-semibold text-sm hover:opacity-90 transition-opacity shadow-lg"
        >
          <Download className="w-4 h-4" /> Exportar PDF
        </button>
        <button
          onClick={onExportDocx}
          className="flex-1 flex items-center justify-center gap-2 py-3 px-6 border border-purple-200 text-purple-700 rounded-2xl font-semibold text-sm hover:bg-purple-50 transition-colors"
        >
          <FileText className="w-4 h-4" /> Exportar DOCX
        </button>
        <button
          onClick={onRestart}
          className="flex-1 flex items-center justify-center gap-2 py-3 px-6 border border-border text-foreground rounded-2xl font-semibold text-sm hover:bg-muted/50 transition-colors"
        >
          <RefreshCw className="w-4 h-4" /> Nova Entrevista
        </button>
      </div>
    </motion.div>
  );
}