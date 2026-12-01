import { useState } from "react";
import { PERMISSION_LEVELS } from "@/lib/caregiverSync";
import { Trash2, Mail, Clock, CheckCircle2, XCircle, ChevronDown } from "lucide-react";

const STATUS_META = {
  pendente: { label: "Pendente", icon: Clock, color: "text-orange-600 bg-orange-50 border-orange-200" },
  aceito: { label: "Ativo", icon: CheckCircle2, color: "text-green-600 bg-green-50 border-green-200" },
  revogado: { label: "Revogado", icon: XCircle, color: "text-gray-500 bg-gray-50 border-gray-200" },
};

export default function CaregiverCard({ caregiver, onRevoke, onPermissionChange }) {
  const perm = PERMISSION_LEVELS[caregiver.permission_level] || PERMISSION_LEVELS.somente_visualizacao;
  const status = STATUS_META[caregiver.invite_status] || STATUS_META.pendente;
  const StatusIcon = status.icon;
  const isRevoked = caregiver.invite_status === "revogado";
  const [permOpen, setPermOpen] = useState(false);

  return (
    <div className={`bg-white rounded-2xl p-4 border border-purple-100 shadow-sm ${isRevoked ? "opacity-60" : ""}`}>
      <div className="flex items-start gap-3 mb-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold flex-shrink-0"
          style={{ background: "hsl(var(--brand))" }}
        >
          {(caregiver.name || "?")[0].toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-foreground text-sm truncate">{caregiver.name}</p>
          <p className="text-xs text-muted-foreground">{caregiver.relation}</p>
          {caregiver.email && (
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5 truncate">
              <Mail className="w-3 h-3 flex-shrink-0" /> {caregiver.email}
            </p>
          )}
        </div>
        <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full border flex items-center gap-1 flex-shrink-0 ${status.color}`}>
          <StatusIcon className="w-2.5 h-2.5" /> {status.label}
        </span>
      </div>

      <div className="space-y-2">
        <div className="relative">
          <label className="text-[10px] font-medium text-muted-foreground mb-1 block">Permissão</label>
          <button
            type="button"
            onClick={() => !isRevoked && setPermOpen(!permOpen)}
            disabled={isRevoked}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-purple-100 bg-purple-50/30 text-xs font-medium focus:outline-none focus:border-purple-400 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="truncate">{perm.label}</span>
            {!isRevoked && <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform flex-shrink-0 ${permOpen ? "rotate-180" : ""}`} />}
          </button>
          {permOpen && !isRevoked && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setPermOpen(false)} />
              <div className="absolute z-50 mt-1 w-full bg-white rounded-xl border border-purple-100 shadow-lg overflow-hidden max-h-48 overflow-y-auto">
                {Object.entries(PERMISSION_LEVELS).map(([key, val]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => { onPermissionChange(caregiver.id, key); setPermOpen(false); }}
                    className={`w-full text-left px-3 py-2 text-xs font-medium hover:bg-purple-50 transition-colors ${caregiver.permission_level === key ? "text-purple-700 bg-purple-50" : "text-foreground"}`}
                  >
                    {val.label}
                  </button>
                ))}
              </div>
            </>
          )}
          <p className="text-[10px] text-muted-foreground mt-1">{perm.desc}</p>
        </div>
        {!isRevoked && (
          <button
            onClick={() => onRevoke(caregiver.id, caregiver.name)}
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
          >
            <Trash2 className="w-3 h-3" /> Revogar acesso
          </button>
        )}
      </div>
    </div>
  );
}