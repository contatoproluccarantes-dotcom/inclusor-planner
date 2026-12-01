import { useState } from "react";
import { ChevronDown, ChevronUp, CheckCircle2, FileText, X, MoreHorizontal } from "lucide-react";
import { getStatusStyle } from "@/data/benefitsCatalog";

const QUICK_STATUSES = [
  { id: "ja_uso", label: "Já uso" },
  { id: "quero_solicitar", label: "Quero solicitar" },
  { id: "nao_se_aplica", label: "Não se aplica" },
];

const ADVANCED_STATUSES = [
  { id: "em_analise", label: "Em análise" },
  { id: "concedido", label: "Concedido" },
  { id: "negado", label: "Negado" },
  { id: "aguardando_documentos", label: "Aguardando documentos" },
];

export default function BenefitCard({ benefit, currentStatus, onStatusChange }) {
  const [expandedSection, setExpandedSection] = useState(null); // "saiba" | "solicitar" | null
  const [showAdvanced, setShowAdvanced] = useState(false);
  const status = getStatusStyle(currentStatus);

  const saibaMais = typeof benefit.saiba_mais === "function" ? benefit.saiba_mais({ state: benefit._state }) : benefit.saiba_mais;

  return (
    <div className={`rounded-2xl border ${status.bg} bg-white overflow-hidden transition-all`}>
      {/* Header */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="text-sm font-bold text-foreground leading-snug flex-1">{benefit.title}</h3>
          {currentStatus && currentStatus !== "nao_visto" && (
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${status.bg} ${status.color}`}>
              {status.label}
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">{benefit.micro}</p>

        {/* Expand buttons */}
        <div className="flex flex-wrap gap-2 mt-3">
          <button
            onClick={() => setExpandedSection(expandedSection === "saiba" ? null : "saiba")}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              expandedSection === "saiba" ? "bg-purple-600 text-white" : "bg-purple-50 text-purple-700 hover:bg-purple-100"
            }`}>
            <FileText className="w-3 h-3" />
            Saiba mais
            {expandedSection === "saiba" ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
          <button
            onClick={() => setExpandedSection(expandedSection === "solicitar" ? null : "solicitar")}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              expandedSection === "solicitar" ? "bg-cyan-600 text-white" : "bg-cyan-50 text-cyan-700 hover:bg-cyan-100"
            }`}>
            <CheckCircle2 className="w-3 h-3" />
            Como solicitar
            {expandedSection === "solicitar" ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Expandable: Saiba mais */}
      {expandedSection === "saiba" && (
        <div className="px-4 pb-3 animate-fade-in">
          <div className="bg-purple-50/50 rounded-xl p-3 border border-purple-100">
            <p className="text-xs text-foreground leading-relaxed">{saibaMais}</p>
            {benefit.eligible === false && (
              <p className="text-[11px] text-orange-600 mt-2 font-medium">
                Com base no seu perfil atual, este benefício pode não se aplicar. Consulte um profissional para confirmar.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Expandable: Como solicitar */}
      {expandedSection === "solicitar" && benefit.como_solicitar && (
        <div className="px-4 pb-3 animate-fade-in">
          <div className="bg-cyan-50/50 rounded-xl p-3 border border-cyan-100 space-y-3">
            {/* Passos */}
            <div>
              <p className="text-xs font-bold text-cyan-800 mb-1">Passo a passo:</p>
              <ol className="space-y-1">
                {benefit.como_solicitar.passos.map((passo, i) => (
                  <li key={i} className="text-[11px] text-foreground flex gap-2 leading-relaxed">
                    <span className="font-bold text-cyan-600 flex-shrink-0">{i + 1}.</span>
                    <span>{passo}</span>
                  </li>
                ))}
              </ol>
            </div>
            {/* Documentos */}
            <div>
              <p className="text-xs font-bold text-cyan-800 mb-1">Documentos básicos:</p>
              <ul className="space-y-0.5">
                {benefit.como_solicitar.documentos.map((doc, i) => (
                  <li key={i} className="text-[11px] text-muted-foreground flex gap-1.5 leading-relaxed">
                    <span className="text-cyan-500 flex-shrink-0">•</span>
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>
            {/* Onde */}
            <div>
              <p className="text-xs font-bold text-cyan-800">Onde pedir:</p>
              <p className="text-[11px] text-foreground mt-0.5">{benefit.como_solicitar.onde}</p>
            </div>
            {/* Links */}
            {benefit.como_solicitar.links && benefit.como_solicitar.links.length > 0 && (
              <div>
                <p className="text-xs font-bold text-cyan-800 mb-1">Links oficiais:</p>
                <div className="flex flex-col gap-1">
                  {benefit.como_solicitar.links.map((link, i) => (
                    <a
                      key={i}
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-cyan-600 hover:text-cyan-800 underline break-all">
                      {link}
                    </a>
                  ))}
                </div>
              </div>
            )}
            {/* Observações */}
            {benefit.como_solicitar.observacoes && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-2">
                <p className="text-[11px] text-yellow-800 leading-relaxed">
                  <strong>Atenção:</strong> {benefit.como_solicitar.observacoes}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Status buttons */}
      <div className="px-4 pb-3 pt-1 border-t border-border/50">
        <div className="flex flex-wrap items-center gap-1.5">
          {QUICK_STATUSES.map((s) => (
            <button
              key={s.id}
              onClick={() => onStatusChange(benefit.id, currentStatus === s.id ? "nao_visto" : s.id)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                currentStatus === s.id
                  ? "bg-purple-600 text-white shadow-sm"
                  : "bg-muted text-muted-foreground hover:bg-purple-50 hover:text-purple-700"
              }`}>
              {currentStatus === s.id && <CheckCircle2 className="w-2.5 h-2.5 inline mr-0.5" />}
              {s.label}
            </button>
          ))}
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="px-2 py-1 rounded-lg text-[10px] font-bold bg-muted text-muted-foreground hover:bg-gray-200 transition-colors flex items-center gap-0.5">
            <MoreHorizontal className="w-3 h-3" />
            Mais
          </button>
          {currentStatus && currentStatus !== "nao_visto" && !QUICK_STATUSES.find((s) => s.id === currentStatus) && (
            <button
              onClick={() => onStatusChange(benefit.id, "nao_visto")}
              className="px-2 py-1 rounded-lg text-[10px] font-bold bg-red-50 text-red-600 hover:bg-red-100 transition-colors flex items-center gap-0.5">
              <X className="w-3 h-3" />
              Limpar
            </button>
          )}
        </div>
        {showAdvanced && (
          <div className="flex flex-wrap gap-1.5 mt-1.5 animate-fade-in">
            {ADVANCED_STATUSES.map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  onStatusChange(benefit.id, s.id);
                  setShowAdvanced(false);
                }}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                  currentStatus === s.id
                    ? "bg-purple-600 text-white shadow-sm"
                    : "bg-muted text-muted-foreground hover:bg-purple-50 hover:text-purple-700"
                }`}>
                {s.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}