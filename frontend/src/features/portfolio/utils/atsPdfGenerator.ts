import jsPDF from "jspdf";
import type { Profile } from "../../profile/types/profile.types";
import type { ExperienceItem } from "../types/experience.types";
import type { CVLanguage, CVEducation, CVThemeKey } from "../types/cv.types";
import type { Certificate } from "../types/portafolio-type";
import { getCVTheme } from "./cvThemes";

export interface AtsSkillCategory {
  title: string;
  skills: string[];
}

export interface AtsPdfInput {
  profile: Profile;
  summary: string;
  experiences: ExperienceItem[];
  educationList: CVEducation[];
  certificates?: Certificate[];
  skillCategories?: AtsSkillCategory[];
  languagesList: CVLanguage[];
  competenciesList: string[];
  cvTheme?: CVThemeKey;
}

/**
 * Genera un PDF 100% compatible con sistemas ATS usando texto vectorial nativo,
 * flujo lineal de una columna, espaciado aireado, paleta configurable y marca tech sutil.
 */
export function buildAtsCvPdf(input: AtsPdfInput): jsPDF {
  const {
    profile,
    summary,
    experiences,
    educationList,
    certificates = [],
    skillCategories = [],
    languagesList,
    competenciesList,
    cvTheme = "navy",
  } = input;

  const theme = getCVTheme(cvTheme);

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 16;
  const marginTop = 18;
  const marginBottom = 16;
  const contentWidth = pageWidth - marginX * 2;
  let y = marginTop;

  // Marca de fondo tech sutil en toda la hoja (matriz de micro-puntos igual que la vista previa)
  // Es puro gráfico vectorial en tono muy tenue para no afectar el contraste ni el texto ATS.
  const drawTechWatermark = () => {
    pdf.setFillColor(...theme.watermarkRgb);
    for (let gx = 8; gx <= pageWidth - 8; gx += 7) {
      for (let gy = 8; gy <= pageHeight - 8; gy += 7) {
        pdf.circle(gx, gy, 0.25, "F");
      }
    }

    // Barra superior ejecutiva
    pdf.setFillColor(...theme.primaryRgb);
    pdf.rect(0, 0, pageWidth, 3, "F");
  };

  drawTechWatermark();

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - marginBottom) {
      pdf.addPage();
      drawTechWatermark();
      y = marginTop;
    }
  };

  const writeWrappedText = (
    text: string,
    x: number,
    maxWidth: number,
    fontSize: number,
    lineHeight: number,
    color: [number, number, number],
    fontStyle: "normal" | "bold" = "normal"
  ) => {
    if (!text || !text.trim()) return;
    pdf.setFont("helvetica", fontStyle);
    pdf.setFontSize(fontSize);
    pdf.setTextColor(color[0], color[1], color[2]);
    const lines = pdf.splitTextToSize(text.trim(), maxWidth) as string[];
    for (const line of lines) {
      ensureSpace(lineHeight + 2);
      pdf.text(line, x, y);
      y += lineHeight;
    }
  };

  const drawSectionIcon = (
    iconType: "exp" | "edu" | "cert" | "skills" | "lang",
    x: number,
    baselineY: number
  ) => {
    pdf.setDrawColor(...theme.accentRgb);
    pdf.setLineWidth(0.35);
    const top = baselineY - 3.1;
    if (iconType === "exp") {
      pdf.rect(x, top + 0.8, 3.4, 2.3, "S");
      pdf.rect(x + 1.0, top + 0.2, 1.4, 0.6, "S");
    } else if (iconType === "edu") {
      pdf.line(x, top + 1.4, x + 1.7, top + 0.4);
      pdf.line(x + 1.7, top + 0.4, x + 3.4, top + 1.4);
      pdf.line(x + 3.4, top + 1.4, x + 1.7, top + 2.4);
      pdf.line(x + 1.7, top + 2.4, x, top + 1.4);
      pdf.line(x + 0.7, top + 2.0, x + 0.7, top + 3.0);
      pdf.line(x + 2.7, top + 2.0, x + 2.7, top + 3.0);
    } else if (iconType === "cert") {
      pdf.circle(x + 1.7, top + 1.2, 1.1, "S");
      pdf.line(x + 1.1, top + 2.2, x + 0.8, top + 3.3);
      pdf.line(x + 2.3, top + 2.2, x + 2.6, top + 3.3);
    } else if (iconType === "skills") {
      pdf.rect(x + 0.2, top + 0.3, 3.0, 0.8, "S");
      pdf.rect(x + 0.2, top + 1.5, 3.0, 0.8, "S");
      pdf.rect(x + 0.2, top + 2.7, 3.0, 0.6, "S");
    } else {
      pdf.circle(x + 1.7, top + 1.7, 1.6, "S");
      pdf.line(x + 0.2, top + 1.7, x + 3.2, top + 1.7);
      pdf.line(x + 1.7, top + 0.1, x + 1.7, top + 3.3);
    }
  };

  const drawContactIcon = (
    type: "pin" | "phone" | "mail" | "globe",
    x: number,
    baselineY: number
  ) => {
    pdf.setDrawColor(...theme.accentRgb);
    pdf.setLineWidth(0.32);
    const top = baselineY - 2.6;
    if (type === "pin") {
      pdf.circle(x + 1.3, top + 1.0, 0.9, "S");
      pdf.line(x + 0.5, top + 1.5, x + 1.3, top + 2.8);
      pdf.line(x + 2.1, top + 1.5, x + 1.3, top + 2.8);
    } else if (type === "phone") {
      pdf.rect(x + 0.4, top + 0.2, 1.8, 2.6, "S");
      pdf.line(x + 1.0, top + 2.3, x + 1.6, top + 2.3);
    } else if (type === "mail") {
      pdf.rect(x + 0.1, top + 0.4, 2.6, 2.0, "S");
      pdf.line(x + 0.1, top + 0.4, x + 1.4, top + 1.5);
      pdf.line(x + 2.7, top + 0.4, x + 1.4, top + 1.5);
    } else {
      pdf.circle(x + 1.4, top + 1.4, 1.3, "S");
      pdf.line(x + 0.1, top + 1.4, x + 2.7, top + 1.4);
      pdf.line(x + 1.4, top + 0.1, x + 1.4, top + 2.7);
    }
  };

  const addSectionHeader = (
    title: string,
    iconType: "exp" | "edu" | "cert" | "skills" | "lang"
  ) => {
    ensureSpace(24);
    y += 4.5;
    pdf.setFillColor(...theme.accentRgb);
    pdf.rect(marginX, y - 3.6, 1.4, 4.4, "F");
    drawSectionIcon(iconType, marginX + 3.0, y);

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10.5);
    pdf.setTextColor(...theme.primaryRgb);
    pdf.text(title.toUpperCase(), marginX + 8.0, y);
    y += 2.4;
    pdf.setDrawColor(203, 213, 225); // #cbd5e1
    pdf.setLineWidth(0.4);
    pdf.line(marginX, y, pageWidth - marginX, y);
    y += 6;
  };

  // 1. ENCABEZADO DEL CANDIDATO EN TARJETA EJECUTIVA
  const fullName = profile.full_name || "Danilo Mendoza";
  const headline =
    profile.headline || "Ingeniero de Sistemas en formación & Especialista TI";
  const location = profile.location || "Pisco, Perú";
  const email = profile.email || "contacto@danilomendoza.dev";
  const phone = profile.whatsapp_number
    ? `+${profile.whatsapp_number}`
    : "+51 900 000 000";

  const contactItems: Array<{ icon?: "pin" | "phone" | "mail"; text: string }> = [
    { icon: "pin", text: location },
    { icon: "phone", text: phone },
    { icon: "mail", text: email },
  ];
  if (profile.linkedin_url && profile.linkedin_url.trim()) {
    contactItems.push({ text: `LinkedIn: ${profile.linkedin_url.trim()}` });
  }
  if (profile.github_url && profile.github_url.trim()) {
    contactItems.push({ text: `GitHub: ${profile.github_url.trim()}` });
  }
  const portfolioUrl = (profile.portfolio_url || "").trim();

  const innerX = marginX + 5;
  const innerWidth = contentWidth - 10;

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(19);
  const nameLines = pdf.splitTextToSize(fullName, innerWidth) as string[];

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10.5);
  const headlineLines = pdf.splitTextToSize(headline, innerWidth) as string[];

  // Calcular líneas de contacto con iconos vectoriales
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  const contactMaxX = innerX + innerWidth - 3.5;
  const contactRenderRows: Array<Array<{ icon?: "pin" | "phone" | "mail"; text: string; isSep?: boolean }>> = [[]];
  let simX = innerX + 3.5;
  contactItems.forEach((item, idx) => {
    const iconW = item.icon ? 3.8 : 0;
    const itemW = iconW + pdf.getTextWidth(item.text);
    const sepW = idx < contactItems.length - 1 ? pdf.getTextWidth(" | ") : 0;
    if (simX + itemW > contactMaxX && contactRenderRows[contactRenderRows.length - 1].length > 0) {
      contactRenderRows.push([]);
      simX = innerX + 3.5;
    }
    contactRenderRows[contactRenderRows.length - 1].push({ icon: item.icon, text: item.text });
    simX += itemW;
    if (idx < contactItems.length - 1) {
      contactRenderRows[contactRenderRows.length - 1].push({ text: " | ", isSep: true });
      simX += sepW;
    }
  });
  const contactBoxHeight = contactRenderRows.length * 4.6 + 3.8;

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(9.2);
  const portfolioLines = portfolioUrl
    ? (pdf.splitTextToSize(`Portafolio Web: ${portfolioUrl}`, innerWidth - 12) as string[])
    : [];
  const portfolioBoxHeight =
    portfolioLines.length > 0 ? portfolioLines.length * 4.5 + 3.8 : 0;

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9.5);
  const summaryLines =
    summary && summary.trim()
      ? (pdf.splitTextToSize(summary.trim(), innerWidth) as string[])
      : [];

  const padTop = 6;
  const padBottom = 5;
  const nameH = nameLines.length * 6.8;
  const headlineH = headlineLines.length * 5.2;
  const portfolioGap = portfolioBoxHeight > 0 ? portfolioBoxHeight + 3.2 : 0;
  const summaryH = summaryLines.length > 0 ? summaryLines.length * 4.6 + 4.5 : 0;
  const cardTopY = y - 4;
  const headerCardHeight =
    padTop + nameH + 1.5 + headlineH + 2.5 + contactBoxHeight + portfolioGap + summaryH + padBottom;

  pdf.setFillColor(248, 250, 252); // #F8FAFC
  pdf.setDrawColor(226, 232, 240); // #E2E8F0
  pdf.setLineWidth(0.35);
  pdf.roundedRect(marginX, cardTopY, contentWidth, headerCardHeight, 2.2, 2.2, "FD");

  pdf.setDrawColor(...theme.primaryRgb);
  pdf.setLineWidth(0.65);
  pdf.line(
    marginX,
    cardTopY + headerCardHeight,
    marginX + contentWidth,
    cardTopY + headerCardHeight
  );

  let cursorY = cardTopY + padTop + 3.5;

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(19);
  pdf.setTextColor(...theme.primaryRgb);
  for (const line of nameLines) {
    pdf.text(line, innerX, cursorY);
    cursorY += 6.8;
  }

  cursorY += 0.5;
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10.5);
  pdf.setTextColor(...theme.accentRgb);
  for (const line of headlineLines) {
    pdf.text(line, innerX, cursorY);
    cursorY += 5.2;
  }

  cursorY += 2.0;
  const contactTopY = cursorY;
  pdf.setFillColor(...theme.softBgRgb);
  pdf.setDrawColor(...theme.softBorderRgb);
  pdf.setLineWidth(0.3);
  pdf.roundedRect(innerX, contactTopY, innerWidth, contactBoxHeight, 1.5, 1.5, "FD");

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  let textY = contactTopY + 5.1;
  for (const row of contactRenderRows) {
    let rowX = innerX + 3.5;
    for (const seg of row) {
      if (seg.icon) {
        drawContactIcon(seg.icon, rowX, textY);
        rowX += 3.8;
      }
      pdf.setTextColor(...(seg.isSep ? theme.accentRgb : theme.primaryRgb));
      pdf.text(seg.text, rowX, textY);
      rowX += pdf.getTextWidth(seg.text);
    }
    textY += 4.6;
  }
  cursorY = contactTopY + contactBoxHeight + 3.0;

  if (portfolioLines.length > 0) {
    const portTopY = cursorY;
    pdf.setFillColor(...theme.highlightBgRgb);
    pdf.setDrawColor(...theme.highlightBorderRgb);
    pdf.setLineWidth(0.35);
    pdf.roundedRect(innerX, portTopY, innerWidth, portfolioBoxHeight, 1.5, 1.5, "FD");
    drawContactIcon("globe", innerX + 3.5, portTopY + 5.2);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(9.2);
    pdf.setTextColor(...theme.primaryRgb);
    let portTextY = portTopY + 5.2;
    for (const line of portfolioLines) {
      pdf.text(line, innerX + 8.0, portTextY);
      portTextY += 4.5;
    }
    cursorY = portTopY + portfolioBoxHeight + 5.8;
  } else {
    cursorY += 2.8;
  }

  if (summaryLines.length > 0) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9.5);
    pdf.setTextColor(15, 23, 42);
    for (const line of summaryLines) {
      pdf.text(line, innerX, cursorY);
      cursorY += 4.6;
    }
  }

  y = cardTopY + headerCardHeight + 7;

  // 2. EXPERIENCIA (con mayor aire y legibilidad entre puestos y viñetas)
  if (experiences.length > 0) {
    addSectionHeader("EXPERIENCIA", "exp");

    for (const item of experiences) {
      ensureSpace(20);
      const startPage = pdf.getNumberOfPages();
      const startY = y - 3;

      writeWrappedText(item.role, marginX + 4, contentWidth - 4, 10.5, 5.2, [15, 23, 42], "bold");
      const metaLine = `${item.organization} | ${item.period}${
        item.location ? ` | ${item.location}` : ""
      }`;
      writeWrappedText(metaLine, marginX + 4, contentWidth - 4, 9, 4.8, theme.accentRgb, "bold");

      if (item.achievements && item.achievements.length > 0) {
        y += 1.2;
        for (const ach of item.achievements) {
          writeWrappedText(
            `• ${ach}`,
            marginX + 6,
            contentWidth - 6,
            9.2,
            4.6,
            [15, 23, 42],
            "normal"
          );
          y += 0.7;
        }
      }

      if (item.skills && item.skills.length > 0) {
        y += 0.5;
        writeWrappedText(
          `Tecnologías: ${item.skills.join(" • ")}`,
          marginX + 4,
          contentWidth - 4,
          8.8,
          4.4,
          theme.primaryRgb,
          "bold"
        );
      }

      if (pdf.getNumberOfPages() === startPage && y - 1.5 > startY) {
        pdf.setDrawColor(...theme.guideRgb);
        pdf.setLineWidth(0.7);
        pdf.line(marginX + 0.5, startY, marginX + 0.5, y - 1.5);
      }

      y += 4.5;
    }
  }

  // 3. EDUCACIÓN
  if (educationList.length > 0) {
    addSectionHeader("EDUCACIÓN", "edu");

    for (const edu of educationList) {
      ensureSpace(15);
      const startPage = pdf.getNumberOfPages();
      const startY = y - 3;

      writeWrappedText(edu.degree, marginX + 4, contentWidth - 4, 10.2, 5.0, [15, 23, 42], "bold");
      const eduMeta = `${edu.institution} | ${edu.period}${
        edu.location ? ` | ${edu.location}` : ""
      }`;
      writeWrappedText(eduMeta, marginX + 4, contentWidth - 4, 9, 4.6, [51, 65, 85], "normal");

      if (pdf.getNumberOfPages() === startPage && y - 1.5 > startY) {
        pdf.setDrawColor(...theme.guideRgb);
        pdf.setLineWidth(0.7);
        pdf.line(marginX + 0.5, startY, marginX + 0.5, y - 1.5);
      }
      y += 3.5;
    }
  }

  // 3B. CERTIFICACIONES
  if (certificates.length > 0) {
    addSectionHeader("CERTIFICACIONES", "cert");

    for (const cert of certificates) {
      ensureSpace(13);
      const startPage = pdf.getNumberOfPages();
      const startY = y - 3;

      writeWrappedText(cert.title, marginX + 4, contentWidth - 4, 10, 4.8, [15, 23, 42], "bold");
      const certParts = [cert.issuer];
      if (cert.issue_date) certParts.push(cert.issue_date.slice(0, 10));
      if (cert.credential_id) certParts.push(`ID: ${cert.credential_id}`);
      writeWrappedText(
        certParts.join(" | "),
        marginX + 4,
        contentWidth - 4,
        8.8,
        4.4,
        [51, 65, 85],
        "normal"
      );

      if (pdf.getNumberOfPages() === startPage && y - 1.5 > startY) {
        pdf.setDrawColor(...theme.guideRgb);
        pdf.setLineWidth(0.7);
        pdf.line(marginX + 0.5, startY, marginX + 0.5, y - 1.5);
      }
      y += 3.0;
    }
  }

  // 4. COMPETENCIAS TÉCNICAS (Agrupadas por categoría desde Stack Técnico si existen)
  const nonEmptyCategories = skillCategories.filter(
    (c) => c.skills && c.skills.length > 0
  );
  if (nonEmptyCategories.length > 0) {
    addSectionHeader("COMPETENCIAS TÉCNICAS", "skills");
    for (const cat of nonEmptyCategories) {
      ensureSpace(12);
      writeWrappedText(
        `${cat.title}:`,
        marginX,
        contentWidth,
        9.4,
        4.6,
        theme.primaryRgb,
        "bold"
      );
      writeWrappedText(
        cat.skills.join(" • "),
        marginX + 2,
        contentWidth - 2,
        9.1,
        4.6,
        [15, 23, 42],
        "normal"
      );
      y += 2;
    }
    y += 1.5;
  } else if (competenciesList.length > 0) {
    addSectionHeader("COMPETENCIAS TÉCNICAS", "skills");
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    let cursorX = marginX;
    const pillPadX = 2.6;
    const pillH = 5.8;
    const gap = 4.0;

    for (let i = 0; i < competenciesList.length; i++) {
      const comp = competenciesList[i];
      const textW = pdf.getTextWidth(comp);
      const pillW = textW + pillPadX * 2;

      if (cursorX + pillW > pageWidth - marginX) {
        cursorX = marginX;
        y += 8;
        ensureSpace(9);
      }

      pdf.setFillColor(...theme.softBgRgb);
      pdf.setDrawColor(...theme.softBorderRgb);
      pdf.setLineWidth(0.3);
      pdf.roundedRect(cursorX, y - 4.1, pillW, pillH, 1.2, 1.2, "FD");
      pdf.setTextColor(...theme.primaryRgb);
      pdf.text(comp, cursorX + pillPadX, y);

      cursorX += pillW + 1.5;
      if (i < competenciesList.length - 1) {
        pdf.setTextColor(...theme.accentRgb);
        pdf.text("•", cursorX, y);
        cursorX += gap - 1.5;
      }
    }
    y += 9;
  }

  // 5. IDIOMAS
  if (languagesList.length > 0) {
    addSectionHeader("IDIOMAS", "lang");
    const langLine = languagesList
      .map((lang) => `${lang.language}: ${lang.level}`)
      .join(" | ");
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9.5);
    const langLines = pdf.splitTextToSize(langLine, contentWidth - 8) as string[];
    const langBoxH = langLines.length * 4.8 + 4.4;
    ensureSpace(langBoxH + 2);
    pdf.setFillColor(248, 250, 252);
    pdf.setDrawColor(226, 232, 240);
    pdf.setLineWidth(0.3);
    pdf.roundedRect(marginX, y - 3.8, contentWidth, langBoxH, 1.5, 1.5, "FD");
    pdf.setTextColor(15, 23, 42);
    let langTextY = y + 1.2;
    for (const line of langLines) {
      pdf.text(line, marginX + 4, langTextY);
      langTextY += 4.8;
    }
  }

  return pdf;
}
