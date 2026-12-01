import { useState, useRef } from "react";
import { Camera, Loader2, Check } from "lucide-react";
import { backend } from "@/api/client";
import { BottomSheet } from "@/components/despesas/QuickExpenseForm";
import { EXPENSE_CATEGORIES, getCategoryMeta } from "@/data/expenseCategories";

const OCR_SCHEMA = {
  type: "object",
  properties: {
    amount: { type: "number", description: "Valor total do recibo em R$" },
    date: { type: "string", description: "Data no formato YYYY-MM-DD" },
    establishment: { type: "string", description: "Nome do estabelecimento" },
    category: { type: "string", description: "Categoria sugerida: terapia, transporte, medicacao, educacao, adaptacao, outros" },
    description: { type: "string", description: "Descrição breve do que foi comprado" },
  },
};

export default function ReceiptUpload({ onSave, onClose }) {
  const [stage, setStage] = useState("upload"); // upload | processing | confirm
  const [fileUrl, setFileUrl] = useState(null);
  const [extracted, setExtracted] = useState(null);
  const [edited, setEdited] = useState({ amount: "", category: "outros", subcategory: "", date: new Date().toISOString().split("T")[0], establishment: "", isRecurring: false });
  const fileRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    setStage("processing");
    try {
      const { file_url } = await backend.integrations.Core.UploadFile({ file });
      setFileUrl(file_url);

      const result = await backend.integrations.Core.InvokeLLM({
        prompt: "Analise este recibo ou comprovante de pagamento. Extraia: valor total, data, nome do estabelecimento, descrição do que foi comprado e sugira a categoria mais adequada (terapia, transporte, medicacao, educacao, adaptacao, outros). Se não conseguir ler algum campo, preencha com null.",
        response_json_schema: OCR_SCHEMA,
        file_urls: [file_url],
      });

      setExtracted(result);
      setEdited({
        amount: result.amount ? String(result.amount) : "",
        category: result.category || "outros",
        subcategory: "",
        date: result.date || new Date().toISOString().split("T")[0],
        establishment: result.establishment || "",
        isRecurring: false,
      });
      setStage("confirm");
    } catch (e) {
      setStage("confirm");
    }
  };

  const handleSave = () => {
    const val = parseFloat(String(edited.amount).replace(",", "."));
    if (!val || val <= 0) return;
    onSave({
      amount: val,
      category: edited.category,
      subcategory: edited.subcategory || null,
      date: edited.date,
      is_recurring: edited.isRecurring,
      origin: "ocr",
      notes: [edited.establishment, extracted?.description].filter(Boolean).join(" — ") || null,
      month_year: edited.date.substring(0, 7),
      receipt_url: fileUrl,
    });
  };

  const meta = getCategoryMeta(edited.category);

  return (
    <BottomSheet onClose={onClose} title="Foto do recibo">
      {stage === "upload" && (
        <div className="text-center py-4">
          <div
            className="w-20 h-20 rounded-3xl mx-auto mb-4 flex items-center justify-center shadow-lg"
            style={{ background: "hsl(var(--brand))" }}>
            <Camera className="w-10 h-10 text-white" />
          </div>
          <p className="text-sm font-semibold text-foreground mb-1">Tire uma foto do recibo</p>
          <p className="text-xs text-muted-foreground mb-6">Vou ler o valor e sugerir a categoria automaticamente. Você confirma antes de salvar.</p>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <button
            onClick={() => fileRef.current?.click()}
            className="px-6 py-3.5 rounded-2xl text-white font-bold shadow-lg hover:opacity-90 active:scale-95 transition-all"
            style={{ background: "hsl(var(--brand))" }}>
            Tirar foto ou escolher imagem
          </button>
        </div>
      )}

      {stage === "processing" && (
        <div className="text-center py-12">
          <Loader2 className="w-10 h-10 text-purple-500 animate-spin mx-auto mb-4" />
          <p className="text-sm font-semibold text-foreground">Lendo o recibo...</p>
          <p className="text-xs text-muted-foreground mt-1">Extraindo valor, data e categoria</p>
        </div>
      )}

      {stage === "confirm" && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-green-700 bg-green-50 rounded-xl p-3">
            <Check className="w-4 h-4" /> Dados extraídos! Confirme ou ajuste:
          </div>

          {fileUrl && (
            <img src={fileUrl} alt="Recibo" className="w-full max-h-40 object-contain rounded-xl border border-purple-100" />
          )}

          {/* Amount */}
          <div>
            <label className="text-xs font-bold text-muted-foreground mb-1 block">Valor</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">R$</span>
              <input
                type="tel"
                value={edited.amount}
                onChange={(e) => setEdited({ ...edited, amount: e.target.value })}
                className="w-full pl-9 pr-4 py-3 rounded-xl border border-purple-200 bg-white text-lg font-bold focus:outline-none focus:ring-2 focus:ring-purple-400"
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="text-xs font-bold text-muted-foreground mb-1 block">Categoria</label>
            <div className="grid grid-cols-3 gap-2">
              {EXPENSE_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setEdited({ ...edited, category: c.id, subcategory: "" })}
                  className={`flex flex-col items-center gap-1 p-2 rounded-xl border transition-all ${
                    edited.category === c.id ? "border-transparent text-white shadow-sm" : "border-purple-100 bg-white hover:bg-purple-50"
                  }`}
                  style={edited.category === c.id ? { background: c.color } : {}}>
                  <span className="text-lg">{c.icon}</span>
                  <span className="text-[10px] font-bold leading-tight text-center">{c.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Subcategory */}
          {meta.subcategories && meta.subcategories.length > 0 && (
            <div>
              <label className="text-xs font-bold text-muted-foreground mb-1 block">Subcategoria</label>
              <div className="flex flex-wrap gap-1.5">
                {meta.subcategories.map((s) => (
                  <button
                    key={s}
                    onClick={() => setEdited({ ...edited, subcategory: edited.subcategory === s ? "" : s })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      edited.subcategory === s ? "bg-purple-600 text-white" : "bg-purple-50 text-purple-700"
                    }`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Date */}
          <div>
            <label className="text-xs font-bold text-muted-foreground mb-1 block">Data</label>
            <input
              type="date"
              value={edited.date}
              onChange={(e) => setEdited({ ...edited, date: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-purple-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
          </div>

          {/* Recurring */}
          <button
            onClick={() => setEdited({ ...edited, isRecurring: !edited.isRecurring })}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-all ${
              edited.isRecurring ? "border-purple-400 bg-purple-50" : "border-purple-100 bg-white"
            }`}>
            <span className="text-sm font-semibold text-foreground">Despesa recorrente</span>
            <div className={`w-10 h-6 rounded-full transition-all flex items-center ${edited.isRecurring ? "bg-purple-600" : "bg-gray-300"}`}>
              <div className={`w-5 h-5 bg-white rounded-full shadow-sm transition-all ${edited.isRecurring ? "ml-5" : "ml-0.5"}`} />
            </div>
          </button>

          <button
            onClick={handleSave}
            disabled={!edited.amount || parseFloat(String(edited.amount).replace(",", ".")) <= 0}
            className="w-full py-3.5 rounded-2xl text-white font-bold shadow-lg disabled:opacity-40 hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            style={{ background: "hsl(var(--brand))" }}>
            <Check className="w-4 h-4" /> Confirmar e salvar
          </button>
        </div>
      )}
    </BottomSheet>
  );
}