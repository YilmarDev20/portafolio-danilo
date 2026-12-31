import jsPDF from "jspdf";
import type { Profile } from "../../profile/types/profile.types";
import type { ExperienceItem } from "../types/experience.types";
import type { CVLanguage, CVEducation } from "../types/cv.types";
import type { Certificate } from "../types/portafolio-type";

export interface AtsPdfInput {
  profile: Profile;
  summary: string;
  experiences: ExperienceItem[];
  educationList: CVEducation[];
  certificates?: Certificate[];
  languagesList: CVLanguage[];
  competenciesList: string[];
}

/**
 * Genera un PDF 100% compatible con sistemas ATS usando texto vectorial nativo
 * (sin convertir a imagen), flujo lineal de una columna y diseño ejecutivo 2 tonos.
 */
export function buildAtsCvPdf(input: AtsPdfInput): jsPDF {
  const {
    profile,
    summary,
    experiences,
    educationList,
    certificates = [],
    languagesList,
    competenciesList,
  } = input;

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 16;
  const marginTop = 16;
  const marginBottom = 16;
  const contentWidth = pageWidth - marginX * 2;
  let y = marginTop;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - marginBottom) {
      pdf.addPage();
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
    pdf.setDrawColor(2, 132, 199); // #0284C7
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

  const addSectionHeader = (
    title: string,
    iconType: "exp" | "edu" | "cert" | "skills" | "lang"
  ) => {
    // Asegurar espacio para título + al menos la primera línea del bloque siguiente
    ensureSpace(22);
    y += 3;
    pdf.setFillColor(2, 132, 199); // #0284C7
    pdf.rect(marginX, y - 3.6, 1.4, 4.4, "F");
    drawSectionIcon(iconType, marginX + 3.0, y);

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10.5);
    pdf.setTextColor(30, 58, 138); // #1E3A8A
    pdf.text(title.toUpperCase(), marginX + 8.0, y);
    y += 2.2;
    pdf.setDrawColor(203, 213, 225); // #cbd5e1
    pdf.setLineWidth(0.4);
    pdf.line(marginX, y, pageWidth - marginX, y);
    y += 5.5;
  };

  // Barra superior ejecutiva en la página 1
  pdf.setFillColor(30, 58, 138); // #1E3A8A
  pdf.rect(0, 0, pageWidth, 3, "F");

  // 1. ENCABEZADO DEL CANDIDATO EN TARJETA EJECUTIVA
  const fullName = profile.full_name || "Danilo Mendoza";
  const headline =
    profile.headline || "Ingeniero de Sistemas en formación & Especialista TI";
  const location = profile.location || "Pisco, Perú";
  const email = profile.email || "contacto@danilomendoza.dev";
  const phone = profile.whatsapp_number
    ? `+${profile.whatsapp_number}`
    : "+51 900 000 000";

  const contactParts = [location, phone, email];
  if (profile.linkedin_url) contactParts.push(`LinkedIn: ${profile.linkedin_url}`);
  if (profile.github_url) contactParts.push(`GitHub: ${profile.github_url}`);
  const contactStr = contactParts.join(" | ");
  const portfolioUrl = (profile.portfolio_url || "").trim();

  const innerX = marginX + 5;
  const innerWidth = contentWidth - 10;

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(19);
  const nameLines = pdf.splitTextToSize(fullName, innerWidth) as string[];

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10.5);
  const headlineLines = pdf.splitTextToSize(headline, innerWidth) as string[];

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  const contactLines = pdf.splitTextToSize(contactStr, innerWidth - 6) as string[];
  const contactBoxHeight = contactLines.length * 4.4 + 3.6;

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(9.2);
  const portfolioLines = portfolioUrl
    ? (pdf.splitTextToSize(`Portafolio Web: ${portfolioUrl}`, innerWidth - 6) as string[])
    : [];
  const portfolioBoxHeight =
    portfolioLines.length > 0 ? portfolioLines.length * 4.4 + 3.6 : 0;

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9.5);
  const summaryLines =
    summary && summary.trim()
      ? (pdf.splitTextToSize(summary.trim(), innerWidth) as string[])
      : [];

  // Altura exacta calculada de la tarjeta de cabecera
  const padTop = 5.5;
  const padBottom = 4.5;
  const nameH = nameLines.length * 6.8;
  const headlineH = headlineLines.length * 5.0;
  const portfolioGap = portfolioBoxHeight > 0 ? portfolioBoxHeight + 3.0 : 0;
  const summaryH = summaryLines.length > 0 ? summaryLines.length * 4.4 + 4.5 : 0;
  const cardTopY = y - 4;
  const headerCardHeight =
    padTop + nameH + 1.5 + headlineH + 2.5 + contactBoxHeight + portfolioGap + summaryH + padBottom;

  // Fondo y borde de tarjeta
  pdf.setFillColor(248, 250, 252); // #F8FAFC
  pdf.setDrawColor(226, 232, 240); // #E2E8F0
  pdf.setLineWidth(0.35);
  pdf.roundedRect(marginX, cardTopY, contentWidth, headerCardHeight, 2.2, 2.2, "FD");

  // Línea inferior azul marino en la tarjeta
  pdf.setDrawColor(30, 58, 138);
  pdf.setLineWidth(0.65);
  pdf.line(
    marginX,
    cardTopY + headerCardHeight,
    marginX + contentWidth,
    cardTopY + headerCardHeight
  );

  // Dibujar contenido dentro de la tarjeta usando cursor interno exacto
  let cursorY = cardTopY + padTop + 3.5;

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(19);
  pdf.setTextColor(30, 58, 138);
  for (const line of nameLines) {
    pdf.text(line, innerX, cursorY);
    cursorY += 6.8;
  }

  cursorY += 0.5;
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10.5);
  pdf.setTextColor(2, 132, 199);
  for (const line of headlineLines) {
    pdf.text(line, innerX, cursorY);
    cursorY += 5.0;
  }

  cursorY += 2.0;
  const contactTopY = cursorY;
  pdf.setFillColor(239, 246, 255); // #EFF6FF
  pdf.setDrawColor(191, 219, 254); // #BFDBFE
  pdf.setLineWidth(0.3);
  pdf.roundedRect(innerX, contactTopY, innerWidth, contactBoxHeight, 1.5, 1.5, "FD");

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(30, 58, 138);
  let textY = contactTopY + 5.0;
  for (const line of contactLines) {
    pdf.text(line, innerX + 3.5, textY);
    textY += 4.4;
  }
  cursorY = contactTopY + contactBoxHeight + 2.8;

  if (portfolioLines.length > 0) {
    const portTopY = cursorY;
    pdf.setFillColor(219, 234, 254); // #DBEAFE destacado protagonista
    pdf.setDrawColor(147, 197, 253); // #93C5FD
    pdf.setLineWidth(0.35);
    pdf.roundedRect(innerX, portTopY, innerWidth, portfolioBoxHeight, 1.5, 1.5, "FD");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(9.2);
    pdf.setTextColor(30, 58, 138);
    let portTextY = portTopY + 5.1;
    for (const line of portfolioLines) {
      pdf.text(line, innerX + 3.5, portTextY);
      portTextY += 4.4;
    }
    cursorY = portTopY + portfolioBoxHeight + 5.5;
  } else {
    cursorY += 2.5;
  }

  if (summaryLines.length > 0) {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9.5);
    pdf.setTextColor(15, 23, 42);
    for (const line of summaryLines) {
      pdf.text(line, innerX, cursorY);
      cursorY += 4.4;
    }
  }

  // Posicionar cursor global EXACTAMENTE debajo de la tarjeta + margen
  y = cardTopY + headerCardHeight + 6;

  // 2. EXPERIENCIA
  if (experiences.length > 0) {
    addSectionHeader("EXPERIENCIA", "exp");

    for (const item of experiences) {
      ensureSpace(18);
      const startPage = pdf.getNumberOfPages();
      const startY = y - 3;

      writeWrappedText(item.role, marginX + 3.5, contentWidth - 3.5, 10.5, 4.8, [15, 23, 42], "bold");
      const metaLine = `${item.organization} | ${item.period}${
        item.location ? ` | ${item.location}` : ""
      }`;
      writeWrappedText(metaLine, marginX + 3.5, contentWidth - 3.5, 9, 4.3, [2, 132, 199], "bold");

      if (item.achievements && item.achievements.length > 0) {
        y += 0.5;
        for (const ach of item.achievements) {
          writeWrappedText(
            `• ${ach}`,
            marginX + 5.5,
            contentWidth - 5.5,
            9.2,
            4.3,
            [15, 23, 42],
            "normal"
          );
        }
      }

      if (pdf.getNumberOfPages() === startPage && y - 1.5 > startY) {
        pdf.setDrawColor(186, 230, 253); // #BAE6FD
        pdf.setLineWidth(0.7);
        pdf.line(marginX + 0.5, startY, marginX + 0.5, y - 1.5);
      }

      y += 3;
    }
  }

  // 3. EDUCACIÓN
  if (educationList.length > 0) {
    addSectionHeader("EDUCACIÓN", "edu");

    for (const edu of educationList) {
      ensureSpace(14);
      const startPage = pdf.getNumberOfPages();
      const startY = y - 3;

      writeWrappedText(edu.degree, marginX + 3.5, contentWidth - 3.5, 10.2, 4.8, [15, 23, 42], "bold");
      const eduMeta = `${edu.institution} | ${edu.period}${
        edu.location ? ` | ${edu.location}` : ""
      }`;
      writeWrappedText(eduMeta, marginX + 3.5, contentWidth - 3.5, 9, 4.4, [51, 65, 85], "normal");

      if (pdf.getNumberOfPages() === startPage && y - 1.5 > startY) {
        pdf.setDrawColor(186, 230, 253);
        pdf.setLineWidth(0.7);
        pdf.line(marginX + 0.5, startY, marginX + 0.5, y - 1.5);
      }
      y += 2.5;
    }
  }

  // 3B. CERTIFICACIONES (Dinámico desde Admin)
  if (certificates.length > 0) {
    addSectionHeader("CERTIFICACIONES", "cert");

    for (const cert of certificates) {
      ensureSpace(12);
      const startPage = pdf.getNumberOfPages();
      const startY = y - 3;

      writeWrappedText(cert.title, marginX + 3.5, contentWidth - 3.5, 10, 4.6, [15, 23, 42], "bold");
      const certParts = [cert.issuer];
      if (cert.issue_date) certParts.push(cert.issue_date.slice(0, 10));
      if (cert.credential_id) certParts.push(`ID: ${cert.credential_id}`);
      writeWrappedText(
        certParts.join(" | "),
        marginX + 3.5,
        contentWidth - 3.5,
        8.8,
        4.2,
        [51, 65, 85],
        "normal"
      );

      if (pdf.getNumberOfPages() === startPage && y - 1.5 > startY) {
        pdf.setDrawColor(186, 230, 253);
        pdf.setLineWidth(0.7);
        pdf.line(marginX + 0.5, startY, marginX + 0.5, y - 1.5);
      }
      y += 2;
    }
  }

  // 4. COMPETENCIAS TÉCNICAS
  if (competenciesList.length > 0) {
    addSectionHeader("COMPETENCIAS TÉCNICAS", "skills");
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    let cursorX = marginX;
    const pillPadX = 2.5;
    const pillH = 5.6;
    const gap = 3.8;

    for (let i = 0; i < competenciesList.length; i++) {
      const comp = competenciesList[i];
      const textW = pdf.getTextWidth(comp);
      const pillW = textW + pillPadX * 2;

      if (cursorX + pillW > pageWidth - marginX) {
        cursorX = marginX;
        y += 7.5;
        ensureSpace(8);
      }

      pdf.setFillColor(239, 246, 255); // #EFF6FF
      pdf.setDrawColor(191, 219, 254); // #BFDBFE
      pdf.setLineWidth(0.3);
      pdf.roundedRect(cursorX, y - 4, pillW, pillH, 1.2, 1.2, "FD");
      pdf.setTextColor(30, 58, 138);
      pdf.text(comp, cursorX + pillPadX, y);

      cursorX += pillW + 1.4;
      if (i < competenciesList.length - 1) {
        pdf.setTextColor(2, 132, 199);
        pdf.text("•", cursorX, y);
        cursorX += gap - 1.4;
      }
    }
    y += 8;
  }

  // 5. IDIOMAS (en una sola línea dentro de banda sutil separados por | )
  if (languagesList.length > 0) {
    addSectionHeader("IDIOMAS", "lang");
    const langLine = languagesList
      .map((lang) => `${lang.language}: ${lang.level}`)
      .join(" | ");
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9.5);
    const langLines = pdf.splitTextToSize(langLine, contentWidth - 8) as string[];
    const langBoxH = langLines.length * 4.6 + 4;
    ensureSpace(langBoxH + 2);
    pdf.setFillColor(248, 250, 252); // #F8FAFC
    pdf.setDrawColor(226, 232, 240); // #E2E8F0
    pdf.setLineWidth(0.3);
    pdf.roundedRect(marginX, y - 3.8, contentWidth, langBoxH, 1.5, 1.5, "FD");
    pdf.setTextColor(15, 23, 42);
    for (const line of langLines) {
      pdf.text(line, marginX + 4, y);
      y += 4.6;
    }
  }

  return pdf;
}
