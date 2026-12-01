import { useState } from "react";
import { PERMISSION_LEVELS, RELATIONS, createInvite, getInviteLink } from "@/lib/caregiverSync";
import { X, Copy, Check, Calendar, UserPlus, Link2 } from "lucide-react";
import SheetPicker from "@/components/SheetPicker";

export default function InviteSheet({ open, onClose, userId }) {
  const [step, setStep] = useState("form");
  const [form, setForm] = useState({
    name: "",
    email: "",
    relation: "Mãe",
    permission_level: "somente_visualizacao",
    expires_at: "",
  });
  const [inviteCode, setInviteCode] = useState("");
  const [copied, setCopied] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!form.name.trim()) return;
    setLoading(true);
    try {
      const caregiver = await createInvite(userId, form);
      if (caregiver) {
        setInviteCode(caregiver.invite_code);
        setStep("result");
      }
    } catch (e) {
      console.error("[InviteSheet] Erro:", e);
    } finally {
      setLoading(false);
    }
  };

  const copyText = (text, label) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(""), 2000);
  };

  const handleClose = () => {
    setStep("form");
    setForm({ name: "", email: "", relation: "Mãe", permission_level: "somente_visualizacao", expires_at: "" });
    setInviteCode("");
    onClose();
  };

  if (!open) return null;
  const link = inviteCode ? getInviteLink(inviteCode) : "";

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/30" onClick={handleClose} />
      <div className="relative bg-white rounded-t-3xl sm:rounded-3xl p-6 w-full max-w-md max-h-[85vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-foreground text-base">
            {step === "form" ? "Convidar cuidador" : "Convite criado!"}
          </h2>
          <button onClick={handleClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {step === "form" ? (
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Nome *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-purple-100 bg-purple-50/30 text-sm focus:outline-none focus:border-purple-400"
                placeholder="Ex: Maria (avó)"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">E-mail (opcional)</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-purple-100 bg-purple-50/30 text-sm focus:outline-none focus:border-purple-400"
                placeholder="email@exemplo.com"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Relação</label>
                <SheetPicker
                  value={form.relation}
                  onChange={(v) => setForm({ ...form, relation: v })}
                  options={RELATIONS.map((r) => ({ value: r, label: r }))}
                  placeholder="Relação"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Permissão</label>
                <SheetPicker
                  value={form.permission_level}
                  onChange={(v) => setForm({ ...form, permission_level: v })}
                  options={Object.entries(PERMISSION_LEVELS).map(([key, val]) => ({ value: key, label: val.label }))}
                  placeholder="Permissão"
                />
              </div>
            </div>
            <p className="text-[10px] text-muted-foreground">{PERMISSION_LEVELS[form.permission_level]?.desc}</p>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 flex items-center gap-1">
                <Calendar className="w-3 h-3" /> Expiração do convite (opcional)
              </label>
              <input
                type="date"
                value={form.expires_at}
                onChange={(e) => setForm({ ...form, expires_at: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-purple-100 bg-purple-50/30 text-sm focus:outline-none focus:border-purple-400"
              />
            </div>
            <button
              onClick={handleSubmit}
              disabled={!form.name.trim() || loading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-bold text-white shadow-md hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50"
              style={{ background: "hsl(var(--brand))" }}
            >
              {loading ? (
                "Gerando..."
              ) : (
                <>
                  <UserPlus className="w-4 h-4" /> Gerar convite
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-center py-2">
              <div className="w-12 h-12 flex items-center justify-center mx-auto mb-2">
                <Check className="w-6 h-6 text-primary" />
              </div>
              <p className="text-sm font-semibold text-foreground">Compartilhe o convite com {form.name}</p>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Código de convite</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inviteCode}
                  readOnly
                  className="flex-1 px-3 py-2.5 rounded-xl border border-purple-100 bg-purple-50/30 text-sm font-mono"
                />
                <button
                  onClick={() => copyText(inviteCode, "code")}
                  className="px-3 py-2.5 rounded-xl border border-purple-100 hover:bg-purple-50 transition-colors flex-shrink-0"
                >
                  {copied === "code" ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4 text-purple-600" />}
                </button>
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 flex items-center gap-1">
                <Link2 className="w-3 h-3" /> Link de convite
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={link}
                  readOnly
                  className="flex-1 px-3 py-2.5 rounded-xl border border-purple-100 bg-purple-50/30 text-xs truncate"
                />
                <button
                  onClick={() => copyText(link, "link")}
                  className="px-3 py-2.5 rounded-xl border border-purple-100 hover:bg-purple-50 transition-colors flex-shrink-0"
                >
                  {copied === "link" ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4 text-purple-600" />}
                </button>
              </div>
            </div>
            <div className="bg-purple-50/60 rounded-xl p-3">
              <p className="text-[10px] text-muted-foreground leading-relaxed">
                {form.name} terá permissão de <strong>{PERMISSION_LEVELS[form.permission_level]?.label}</strong>.
                Você pode alterar ou revogar o acesso a qualquer momento nesta página.
                O convite é privado — não compartilhe publicamente.
              </p>
            </div>
            <button
              onClick={handleClose}
              className="w-full py-3 rounded-2xl text-sm font-bold text-white shadow-md hover:opacity-90 active:scale-[0.98] transition-all"
              style={{ background: "hsl(var(--brand))" }}
            >
              Concluir
            </button>
          </div>
        )}
      </div>
    </div>
  );
}