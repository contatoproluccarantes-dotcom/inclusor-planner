import React, { useState } from "react";
import { Mail, Loader2, ArrowLeft, CheckCircle2 } from "lucide-react";

export default function ForgotPassword({ onSubmit, onBack, loading }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    setError("");
    if (!email) {
      setError("Digite seu e-mail.");
      return;
    }
    onSubmit(email.trim())
      .then(() => setSent(true))
      .catch((err) => setError(err?.message || "Não foi possível enviar o e-mail."));
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <CheckCircle2 className="w-12 h-12 text-green-500" />
        <p className="text-sm text-gray-600">
          Enviamos um link de recuperação para
          <br />
          <span className="font-semibold text-gray-800">{email}</span>
        </p>
        <p className="text-xs text-gray-400">Verifique sua caixa de entrada e o spam.</p>
        <button
          onClick={onBack}
          className="mt-2 w-full py-3 rounded-full text-white text-sm font-bold shadow-lg active:scale-[0.98] transition-all"
          style={{ background: "linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%)" }}
        >
          Voltar ao login
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1">E-mail</label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@email.com"
            className="w-full pl-9 pr-3 py-3 rounded-2xl border border-gray-200 bg-white text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
          />
        </div>
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 rounded-full text-white text-sm font-bold shadow-lg active:scale-[0.98] transition-all disabled:opacity-60 flex items-center justify-center gap-2"
        style={{ background: "linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%)" }}
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Enviar link de recuperação"}
      </button>
      <button type="button" onClick={onBack} className="flex items-center justify-center gap-1 text-xs text-gray-500">
        <ArrowLeft className="w-3 h-3" /> Voltar ao login
      </button>
    </form>
  );
}