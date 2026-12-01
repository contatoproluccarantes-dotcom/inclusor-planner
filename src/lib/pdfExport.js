import jsPDF from "jspdf";

function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(value);
}

const CATEGORY_LABELS = {
  terapias: "Terapias e Reabilitação",
  educacao: "Educação Especializada",
  adaptacoes: "Adaptações Residenciais",
  cuidados_adulto: "Cuidados na Vida Adulta",
  aposentadoria_pais: "Aposentadoria dos Pais",
};

export function exportPlanToPDF(collectedData, result) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = 210;
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let y = 0;

  // Header gradient bar
  doc.setFillColor(139, 92, 246);
  doc.rect(0, 0, pageWidth, 40, "F");

  // Logo text
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("inclusor", margin, 22);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Planner — Relatório de Planejamento Financeiro", margin, 32);

  // Date
  doc.setFontSize(8);
  doc.text(`Gerado em ${new Date().toLocaleDateString("pt-BR")}`, pageWidth - margin, 32, { align: "right" });

  y = 55;

  // Child info section
  doc.setTextColor(139, 92, 246);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text(`Plano de ${collectedData.child_name || "sua criança"}`, margin, y);
  y += 7;

  doc.setTextColor(100, 100, 100);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(
    `${collectedData.disability_type} • Grau ${collectedData.disability_severity} • ${collectedData.child_age} anos • ${collectedData.city || ""}, ${collectedData.state || ""}`,
    margin, y
  );
  y += 12;

  // Divider
  doc.setDrawColor(220, 220, 230);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  // Key metrics
  doc.setTextColor(50, 50, 60);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("Principais Indicadores", margin, y);
  y += 8;

  const metrics = [
    ["Poupança mensal necessária", formatCurrency(result.monthly_savings_needed)],
    ["Capital total projetado (30 anos)", formatCurrency(result.total_30year_projection)],
    ["Custo mensal atual com deficiência", formatCurrency(result.current_monthly_disability_costs)],
    ["Anos até a maioridade", `${result.years_to_adulthood} anos`],
  ];

  metrics.forEach(([label, value]) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(80, 80, 90);
    doc.text(label, margin, y);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(139, 92, 246);
    doc.text(value, pageWidth - margin, y, { align: "right" });
    y += 7;
  });

  y += 6;
  doc.setDrawColor(220, 220, 230);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  // Projections by category
  doc.setTextColor(50, 50, 60);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("Projeções por Categoria", margin, y);
  y += 8;

  const projEntries = Object.entries(result.projections_by_category).filter(([, v]) => v > 0);
  projEntries.forEach(([key, value], i) => {
    const label = CATEGORY_LABELS[key] || key;
    const total = Object.values(result.projections_by_category).reduce((a, b) => a + b, 0);
    const pct = total > 0 ? ((value / total) * 100).toFixed(1) : "0";

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(80, 80, 90);
    doc.text(`${i + 1}. ${label}`, margin, y);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(6, 182, 212);
    doc.text(`${formatCurrency(value)} (${pct}%)`, pageWidth - margin, y, { align: "right" });

    // Mini bar
    const barMaxWidth = contentWidth * 0.5;
    const barWidth = (value / Math.max(...projEntries.map(([, v]) => v))) * barMaxWidth;
    doc.setFillColor(230, 220, 250);
    doc.rect(margin, y + 2, barMaxWidth, 3, "F");
    doc.setFillColor(139, 92, 246);
    doc.rect(margin, y + 2, barWidth, 3, "F");
    y += 11;
  });

  y += 4;
  doc.setDrawColor(220, 220, 230);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  // Portfolio
  if (result.portfolio_suggestion && result.portfolio_suggestion.length > 0) {
    doc.setTextColor(50, 50, 60);
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("Portfólio de Investimento Sugerido", margin, y);
    y += 8;

    result.portfolio_suggestion.forEach((fund) => {
      if (y > 250) { doc.addPage(); y = 20; }
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(50, 50, 60);
      doc.text(`• ${fund.name}`, margin, y);
      doc.setTextColor(139, 92, 246);
      doc.text(formatCurrency(fund.monthly_value) + "/mês", pageWidth - margin, y, { align: "right" });
      y += 5;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(120, 120, 130);
      doc.text(`   ${fund.description} | Risco: ${fund.risk} | ${fund.type}${fund.esg ? " | ESG ✓" : ""}`, margin, y);
      y += 8;
    });
  }

  y += 4;
  doc.setDrawColor(220, 220, 230);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;

  // Disclaimer
  doc.setTextColor(150, 150, 160);
  doc.setFontSize(7);
  doc.setFont("helvetica", "italic");
  const disclaimer = "Este relatório é gerado automaticamente pela plataforma Inclusor AI e tem caráter informativo e educacional. Não constitui recomendação de investimento. Consulte um planejador financeiro certificado (CFP) para decisões de investimento. As projeções são estimativas baseadas em dados históricos e não garantem resultados futuros.";
  const disclaimerLines = doc.splitTextToSize(disclaimer, contentWidth);
  doc.text(disclaimerLines, margin, y);
  y += disclaimerLines.length * 4 + 6;

  // Footer
  doc.setFillColor(139, 92, 246);
  doc.rect(0, 285, pageWidth, 12, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text("inclusor AI — inclusorai.com | Premiado pelo NGFP Young Voices Award (UNESCO)", pageWidth / 2, 292, { align: "center" });

  doc.save(`inclusor-planner-${collectedData.child_name || "plano"}-${new Date().getFullYear()}.pdf`);
}