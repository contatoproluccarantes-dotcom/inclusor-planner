import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  ShadingType,
} from "docx";

function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(value || 0);
}

const CATEGORY_LABELS = {
  terapias: "Terapias e Reabilitação",
  educacao: "Educação Especializada",
  adaptacoes: "Adaptações Residenciais",
  cuidados_adulto: "Cuidados na Vida Adulta",
  aposentadoria_pais: "Aposentadoria dos Pais",
};

const PURPLE = "8B5CF6";
const CYAN = "06B6D4";
const INK = "1A1A2E";
const MUTED = "6B7280";

function heading(text, color = PURPLE, size = 26) {
  return new Paragraph({
    spacing: { after: 100 },
    children: [new TextRun({ text, bold: true, size, color })],
  });
}

function sectionTitle(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 120 },
    children: [new TextRun({ text, bold: true, size: 22, color: INK })],
  });
}

function body(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 80 },
    children: [new TextRun({ text, size: 20, color: opts.color || MUTED, bold: opts.bold, italics: opts.italics })],
  });
}

function metricRow(label, value) {
  return new TableRow({
    children: [
      new TableCell({
        width: { size: 70, type: WidthType.PERCENTAGE },
        children: [new Paragraph({ children: [new TextRun({ text: label, size: 20, color: MUTED })] })],
      }),
      new TableCell({
        width: { size: 30, type: WidthType.PERCENTAGE },
        shading: { type: ShadingType.CLEAR, fill: "F5F0FF" },
        children: [new Paragraph({
          alignment: AlignmentType.RIGHT,
          children: [new TextRun({ text: value, bold: true, size: 20, color: PURPLE })],
        })],
      }),
    ],
  });
}

export async function exportPlanToDocx(collectedData, result) {
  const childName = collectedData.child_name || "sua criança";

  const metrics = [
    ["Poupança mensal necessária", formatCurrency(result.monthly_savings_needed)],
    ["Capital total projetado (30 anos)", formatCurrency(result.total_30year_projection)],
    ["Custo mensal atual com deficiência", formatCurrency(result.current_monthly_disability_costs)],
    ["Anos até a maioridade", `${result.years_to_adulthood} anos`],
  ];

  const projEntries = Object.entries(result.projections_by_category || {}).filter(([, v]) => v > 0);
  const projTotal = projEntries.reduce((a, [, v]) => a + v, 0);

  const projRows = [
    new TableRow({
      tableHeader: true,
      children: [
        new TableCell({
          shading: { type: ShadingType.CLEAR, fill: PURPLE },
          children: [new Paragraph({ children: [new TextRun({ text: "Categoria", bold: true, color: "FFFFFF", size: 20 })] })],
        }),
        new TableCell({
          shading: { type: ShadingType.CLEAR, fill: PURPLE },
          children: [new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [new TextRun({ text: "Valor projetado", bold: true, color: "FFFFFF", size: 20 })],
          })],
        }),
      ],
    }),
    ...projEntries.map(([key, value], i) => {
      const label = CATEGORY_LABELS[key] || key;
      const pct = projTotal > 0 ? ((value / projTotal) * 100).toFixed(1) : "0";
      return new TableRow({
        children: [
          new TableCell({
            children: [new Paragraph({ children: [new TextRun({ text: `${i + 1}. ${label}`, size: 20, color: INK })] })],
          }),
          new TableCell({
            children: [new Paragraph({
              alignment: AlignmentType.RIGHT,
              children: [new TextRun({ text: `${formatCurrency(value)} (${pct}%)`, bold: true, size: 20, color: CYAN })],
            })],
          }),
        ],
      });
    }),
  ];

  const portfolioParagraphs = [];
  if (result.portfolio_suggestion && result.portfolio_suggestion.length > 0) {
    result.portfolio_suggestion.forEach((fund) => {
      portfolioParagraphs.push(
        new Paragraph({
          spacing: { before: 120, after: 40 },
          children: [
            new TextRun({ text: `• ${fund.name}`, bold: true, size: 20, color: INK }),
            new TextRun({ text: `   ${formatCurrency(fund.monthly_value)}/mês`, bold: true, size: 20, color: PURPLE }),
          ],
        }),
        new Paragraph({
          spacing: { after: 80 },
          children: [new TextRun({
            text: `   ${fund.description} | Risco: ${fund.risk} | ${fund.type}${fund.esg ? " | ESG ✓" : ""}`,
            size: 18, color: MUTED,
          })],
        })
      );
    });
  }

  const doc = new Document({
    styles: { default: { document: { run: { font: "Calibri", size: 20 } } } },
    sections: [{
      properties: {},
      children: [
        heading("inclusor", PURPLE, 36),
        body("Planner — Relatório de Planejamento Financeiro", { color: INK, bold: true }),
        body(`Gerado em ${new Date().toLocaleDateString("pt-BR")}`, { italics: true }),

        sectionTitle(`Plano de ${childName}`),
        body(
          `${collectedData.disability_type || ""} • Grau ${collectedData.disability_severity || ""} • ${collectedData.child_age || ""} anos • ${collectedData.city || ""}, ${collectedData.state || ""}`,
          { color: INK }
        ),

        sectionTitle("Principais Indicadores"),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: {
            top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE },
            left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
            insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: "E5E0F5" },
            insideVertical: { style: BorderStyle.NONE },
          },
          rows: metrics.map(([label, value]) => metricRow(label, value)),
        }),

        sectionTitle("Projeções por Categoria"),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: projRows,
        }),

        ...(result.portfolio_suggestion && result.portfolio_suggestion.length > 0
          ? [sectionTitle("Portfólio de Investimento Sugerido"), ...portfolioParagraphs]
          : []),

        new Paragraph({
          spacing: { before: 300 },
          border: { top: { style: BorderStyle.SINGLE, size: 1, color: "E5E0F5" } },
          children: [new TextRun({
            text: "Este relatório é gerado automaticamente pela plataforma Inclusor AI e tem caráter informativo e educacional. Não constitui recomendação de investimento. Consulte um planejador financeiro certificado (CFP) para decisões de investimento. As projeções são estimativas baseadas em dados históricos e não garantem resultados futuros.",
            size: 16, color: MUTED, italics: true,
          })],
        }),

        new Paragraph({
          spacing: { before: 200 },
          alignment: AlignmentType.CENTER,
          children: [new TextRun({
            text: "inclusor AI — inclusorai.com | Premiado pelo NGFP Young Voices Award (UNESCO)",
            size: 16, color: PURPLE, bold: true,
          })],
        }),
      ],
    }],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `inclusor-planner-${childName}-${new Date().getFullYear()}.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}