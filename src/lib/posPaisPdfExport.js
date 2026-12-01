import jsPDF from "jspdf";
import { CHECKLIST_ITEMS, STATUS_META } from "@/data/postParentsItems";

export function exportPosPaisPDF(plan, childName) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  let y = 20;

  const ensureSpace = (needed) => {
    if (y + needed > pageHeight - 20) {
      doc.addPage();
      y = 20;
    }
  };

  // Title
  doc.setFontSize(18);
  doc.setTextColor(135, 45, 231);
  doc.text("Planejamento de Longo Prazo", pageWidth / 2, y, { align: "center" });
  y += 8;

  doc.setFontSize(9);
  doc.setTextColor(120, 120, 120);
  doc.text(`Resumo gerado em ${new Date().toLocaleDateString("pt-BR")}`, pageWidth / 2, y, { align: "center" });
  y += 5;
  if (childName) {
    doc.text(`Plano de cuidado para: ${childName}`, pageWidth / 2, y, { align: "center" });
    y += 5;
  }
  y += 3;

  // Progress
  doc.setFontSize(11);
  doc.setTextColor(60, 60, 60);
  doc.text(`Progresso geral: ${plan?.progress || 0}%`, margin, y);
  y += 6;

  doc.setDrawColor(225, 225, 225);
  doc.line(margin, y, pageWidth - margin, y);
  y += 7;

  // Checklist items
  doc.setFontSize(12);
  doc.setTextColor(60, 60, 60);
  doc.setFont("helvetica", "bold");
  doc.text("Itens do Checklist", margin, y);
  y += 7;

  const savedItems = plan?.checklist_items || [];

  CHECKLIST_ITEMS.forEach((item, idx) => {
    const saved = savedItems.find((s) => s.item_id === item.id);
    const status = saved?.status || "nao_iniciado";
    const notes = saved?.notes || "";
    const meta = STATUS_META[status];

    ensureSpace(20);

    doc.setFontSize(10);
    doc.setTextColor(40, 40, 40);
    doc.setFont("helvetica", "bold");
    doc.text(`${idx + 1}. ${item.title}`, margin, y);
    y += 5;

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(status === "concluido" ? 34 : 100, 100, 100);
    doc.text(`Status: ${meta.label}`, margin + 4, y);
    y += 5;

    if (notes) {
      const lines = doc.splitTextToSize(`Observações: ${notes}`, pageWidth - margin * 2 - 4);
      ensureSpace(lines.length * 5 + 2);
      doc.setTextColor(80, 80, 80);
      lines.forEach((line) => {
        doc.text(line, margin + 4, y);
        y += 5;
      });
    }

    if (status === "falar_advogado" || status === "precisa_orientacao") {
      ensureSpace(8);
      doc.setTextColor(135, 45, 231);
      doc.setFont("helvetica", "bold");
      doc.text("Exige orientação de advogado especializado", margin + 4, y);
      y += 5;
      doc.setFont("helvetica", "normal");
    }

    y += 3;
  });

  // Pending and lawyer items
  y += 4;
  ensureSpace(30);
  doc.setDrawColor(225, 225, 225);
  doc.line(margin, y, pageWidth - margin, y);
  y += 7;

  doc.setFontSize(12);
  doc.setTextColor(60, 60, 60);
  doc.setFont("helvetica", "bold");
  doc.text("Pendências e Pontos de Atenção", margin, y);
  y += 7;

  const pending = CHECKLIST_ITEMS.filter((item) => {
    const saved = savedItems.find((s) => s.item_id === item.id);
    return !saved || saved.status === "nao_iniciado" || saved.status === "em_andamento";
  });
  const lawyerItems = CHECKLIST_ITEMS.filter((item) => {
    const saved = savedItems.find((s) => s.item_id === item.id);
    return saved?.status === "falar_advogado" || saved?.status === "precisa_orientacao";
  });

  doc.setFontSize(9);
  if (pending.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.setTextColor(80, 80, 80);
    doc.text("Pendentes:", margin, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    pending.forEach((item) => {
      ensureSpace(5);
      doc.text(`- ${item.title}`, margin + 4, y);
      y += 5;
    });
    y += 2;
  }

  if (lawyerItems.length > 0) {
    ensureSpace(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(135, 45, 231);
    doc.text("Itens que exigem advogado:", margin, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    lawyerItems.forEach((item) => {
      ensureSpace(5);
      doc.text(`- ${item.title}`, margin + 4, y);
      y += 5;
    });
  }

  // Footer
  ensureSpace(20);
  y += 6;
  doc.setFontSize(7);
  doc.setTextColor(150, 150, 150);
  const disclaimer = "Este documento é um resumo do planejamento familiar e não substitui orientação jurídica profissional. Para questões legais, consulte sempre um advogado especializado.";
  const discLines = doc.splitTextToSize(disclaimer, pageWidth - margin * 2);
  discLines.forEach((line) => {
    doc.text(line, margin, y);
    y += 4;
  });
  doc.text("© 2026 Inclusor Planner", pageWidth / 2, pageHeight - 10, { align: "center" });

  doc.save("planejamento-longo-prazo.pdf");
}