import jsPDF from "jspdf";
import { EXPENSE_CATEGORIES, getCategoryMeta, formatCurrency, ORIGIN_LABELS } from "@/data/expenseCategories";

export function exportExpenseReport(expenses, plan, year) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = 210;
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let y = 0;

  // Header
  doc.setFillColor(139, 92, 246);
  doc.rect(0, 0, pageWidth, 40, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("inclusor", margin, 22);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Planner — Relatório Anual de Despesas", margin, 32);
  doc.setFontSize(8);
  doc.text(`Gerado em ${new Date().toLocaleDateString("pt-BR")}`, pageWidth - margin, 32, { align: "right" });

  y = 55;

  // Profile
  doc.setTextColor(139, 92, 246);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text(`Despesas de ${plan?.child_name || "pessoa apoiada"}`, margin, y);
  y += 7;
  doc.setTextColor(100, 100, 100);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(`${plan?.disability_type || ""} • ${plan?.child_age || ""} anos • ${plan?.city || ""}, ${plan?.state || ""}`, margin, y);
  y += 8;

  doc.setDrawColor(220, 220, 230);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  // Filter by year
  const yearExpenses = expenses.filter((e) => {
    const expYear = new Date(e.date).getFullYear();
    return expYear === year;
  });

  // Group by category
  const byCategory = {};
  EXPENSE_CATEGORIES.forEach((c) => { byCategory[c.id] = []; });
  yearExpenses.forEach((e) => {
    if (byCategory[e.category]) byCategory[e.category].push(e);
  });

  const grandTotal = yearExpenses.reduce((a, e) => a + (e.amount || 0), 0);

  // Summary
  doc.setTextColor(50, 50, 60);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text(`Resumo Anual ${year}`, margin, y);
  y += 8;

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(80, 80, 90);
  doc.text("Total geral:", margin, y);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(139, 92, 246);
  doc.text(formatCurrency(grandTotal), pageWidth - margin, y, { align: "right" });
  y += 7;

  doc.setFont("helvetica", "normal");
  doc.setTextColor(80, 80, 90);
  doc.text("Total de lançamentos:", margin, y);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(139, 92, 246);
  doc.text(String(yearExpenses.length), pageWidth - margin, y, { align: "right" });
  y += 10;

  doc.setDrawColor(220, 220, 230);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  // By category
  doc.setTextColor(50, 50, 60);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("Despesas por Categoria", margin, y);
  y += 8;

  EXPENSE_CATEGORIES.forEach((cat) => {
    const items = byCategory[cat.id];
    if (!items || items.length === 0) return;
    const catTotal = items.reduce((a, e) => a + (e.amount || 0), 0);

    if (y > 250) { doc.addPage(); y = 20; }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(50, 50, 60);
    doc.text(`${cat.icon} ${cat.label}`, margin, y);
    doc.setTextColor(cat.color ? parseInt(cat.color.slice(1, 3), 16) : 100, cat.color ? parseInt(cat.color.slice(3, 5), 16) : 100, cat.color ? parseInt(cat.color.slice(5, 7), 16) : 100);
    doc.text(formatCurrency(catTotal), pageWidth - margin, y, { align: "right" });
    y += 6;

    // Items
    items.forEach((item) => {
      if (y > 270) { doc.addPage(); y = 20; }
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(100, 100, 110);
      const dateStr = new Date(item.date).toLocaleDateString("pt-BR");
      const subStr = item.subcategory ? ` • ${item.subcategory}` : "";
      const originStr = ORIGIN_LABELS[item.origin] || item.origin || "";
      doc.text(`  ${dateStr}${subStr}${item.notes ? ` • ${item.notes.substring(0, 40)}` : ""}`, margin, y);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(80, 80, 90);
      doc.text(formatCurrency(item.amount), pageWidth - margin, y, { align: "right" });
      y += 5;
      doc.setFont("helvetica", "italic");
      doc.setFontSize(7);
      doc.setTextColor(150, 150, 160);
      doc.text(`  Origem: ${originStr}${item.is_recurring ? " • Recorrente" : ""}`, margin, y);
      y += 7;
    });
    y += 4;
  });

  // Deductible note
  if (y > 250) { doc.addPage(); y = 20; }
  y += 4;
  doc.setDrawColor(220, 220, 230);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;
  doc.setFont("helvetica", "italic");
  doc.setFontSize(7);
  doc.setTextColor(150, 150, 160);
  const note = "Observação: Algumas despesas médicas e com educação especial podem ser dedutíveis no Imposto de Renda. Consulte um contador para confirmar quais despesas se aplicam ao seu caso. Este relatório é informativo e não constitui aconselhamento fiscal.";
  const noteLines = doc.splitTextToSize(note, contentWidth);
  doc.text(noteLines, margin, y);
  y += noteLines.length * 4 + 6;

  // Footer
  doc.setFillColor(139, 92, 246);
  doc.rect(0, 285, pageWidth, 12, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text("inclusor AI — inclusorai.com © 2026", pageWidth / 2, 292, { align: "center" });

  doc.save(`inclusor-despesas-${year}.pdf`);
}