import jsPDF from "jspdf";
import type { Profile } from "../../profile/types/profile.types";
import type { ExperienceItem } from "../types/experience.types";
import type { CVLanguage, CVEducation, CVThemeKey } from "../types/cv.types";
import type { Certificate, Project } from "../types/portafolio-type";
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
  projects?: Project[];
  skillCategories?: AtsSkillCategory[];
  languagesList: CVLanguage[];
  competenciesList: string[];
  cvTheme?: CVThemeKey;
}

/**
 * Genera un único PDF 100% ATS limpio (fondo blanco puro, 1 columna lineal,
 * aprovechamiento óptimo de toda la hoja y texto vectorial nativo).
 */
export function buildAtsCvPdf(input: AtsPdfInput): jsPDF {
  const {
    profile,
    summary,
    experiences,
    educationList,
    certificates = [],
    projects = [],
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
  const marginX = 11;
  const marginTop = 10;
  const marginBottom = 9;
  const contentWidth = pageWidth - marginX * 2; // 188mm útiles
  let y = marginTop;

  const drawTopAccentBar = () => {
    pdf.setFillColor(...theme.primaryRgb);
    pdf.rect(0, 0, pageWidth, 2.5, "F");
  };

  drawTopAccentBar();

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - marginBottom) {
      pdf.addPage();
      drawTopAccentBar();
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
      ensureSpace(lineHeight + 1.5);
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
    pdf.setLineWidth(0.32);
    const top = baselineY - 2.9;
    if (iconType === "exp") {
      pdf.rect(x, top + 0.7, 3.2, 2.2, "S");
      pdf.rect(x + 0.9, top + 0.2, 1.4, 0.5, "S");
    } else if (iconType === "edu") {
      pdf.line(x, top + 1.3, x + 1.6, top + 0.4);
      pdf.line(x + 1.6, top + 0.4, x + 3.2, top + 1.3);
      pdf.line(x + 3.2, top + 1.3, x + 1.6, top + 2.2);
      pdf.line(x + 1.6, top + 2.2, x, top + 1.3);
      pdf.line(x + 0.6, top + 1.9, x + 0.6, top + 2.8);
      pdf.line(x + 2.6, top + 1.9, x + 2.6, top + 2.8);
    } else if (iconType === "cert") {
      pdf.circle(x + 1.6, top + 1.1, 1.0, "S");
      pdf.line(x + 1.0, top + 2.0, x + 0.8, top + 3.0);
      pdf.line(x + 2.2, top + 2.0, x + 2.4, top + 3.0);
    } else if (iconType === "skills") {
      pdf.rect(x + 0.2, top + 0.3, 2.8, 0.7, "S");
      pdf.rect(x + 0.2, top + 1.4, 2.8, 0.7, "S");
      pdf.rect(x + 0.2, top + 2.5, 2.8, 0.6, "S");
    } else {
      pdf.circle(x + 1.6, top + 1.6, 1.5, "S");
      pdf.line(x + 0.1, top + 1.6, x + 3.1, top + 1.6);
      pdf.line(x + 1.6, top + 0.1, x + 1.6, top + 3.1);
    }
  };

  const addSectionHeader = (
    title: string,
    iconType: "exp" | "edu" | "cert" | "skills" | "lang"
  ) => {
    ensureSpace(12);
    y += 2.0;
    pdf.setFillColor(...theme.accentRgb);
    pdf.rect(marginX, y - 3.2, 1.3, 3.8, "F");
    drawSectionIcon(iconType, marginX + 2.7, y);

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(9.4);
    pdf.setTextColor(...theme.primaryRgb);
    pdf.text(title.toUpperCase(), marginX + 7.4, y);
    y += 1.6;
    pdf.setDrawColor(203, 213, 225);
    pdf.setLineWidth(0.35);
    pdf.line(marginX, y, pageWidth - marginX, y);
    y += 3.8;
  };

  // 1. CABECERA LIMPIA (1 sola columna lineal aprovechando toda la hoja)
  const fullName = profile.full_name || "Danilo Mendoza";
  const headline =
    profile.headline || "Ingeniero de Sistemas en formación & Especialista TI";
  const location = profile.location || "Pisco, Perú";
  const email = profile.email || "contacto@danilomendoza.dev";
  const showEmailInCv = profile.show_email_in_cv !== false;
  const rawPhone = (profile.whatsapp_number || "51900000000").trim();
  const phone = rawPhone.startsWith("+") ? rawPhone : `+${rawPhone}`;

  const contactParts = [location, phone];
  if (showEmailInCv && email) {
    contactParts.push(email);
  }
  if (profile.linkedin_url && profile.linkedin_url.trim()) {
    contactParts.push(`LinkedIn: ${profile.linkedin_url.trim()}`);
  }
  if (profile.github_url && profile.github_url.trim()) {
    contactParts.push(`GitHub: ${profile.github_url.trim()}`);
  }
  const contactStr = contactParts.join(" | ");
  const portfolioUrl = (profile.portfolio_url || "").trim();

  writeWrappedText(fullName, marginX, contentWidth, 15.5, 5.4, theme.primaryRgb, "bold");
  writeWrappedText(headline, marginX, contentWidth, 9.4, 4.1, theme.accentRgb, "bold");

  y += 0.4;
  writeWrappedText(contactStr, marginX, contentWidth, 8.2, 3.7, [51, 65, 85], "normal");

  if (portfolioUrl) {
    writeWrappedText(
      `Portafolio Web: ${portfolioUrl}`,
      marginX,
      contentWidth,
      8.4,
      3.8,
      theme.primaryRgb,
      "bold"
    );
  }

  y += 0.8;
  pdf.setDrawColor(...theme.primaryRgb);
  pdf.setLineWidth(0.5);
  pdf.line(marginX, y, pageWidth - marginX, y);
  y += 3.5;

  if (summary && summary.trim()) {
    writeWrappedText(summary, marginX, contentWidth, 8.3, 3.7, [15, 23, 42], "normal");
    y += 1.0;
  }

  // 2. EXPERIENCIA
  if (experiences.length > 0) {
    addSectionHeader("EXPERIENCIA", "exp");

    for (const item of experiences) {
      ensureSpace(12);
      const startPage = pdf.getNumberOfPages();
      const startY = y - 2.4;

      writeWrappedText(item.role, marginX + 3.0, contentWidth - 3.0, 9.2, 4.0, [15, 23, 42], "bold");
      const metaLine = `${item.organization} | ${item.period}${
        item.location ? ` | ${item.location}` : ""
      }`;
      writeWrappedText(metaLine, marginX + 3.0, contentWidth - 3.0, 8.1, 3.6, theme.accentRgb, "bold");

      if (item.achievements && item.achievements.length > 0) {
        y += 0.4;
        for (const ach of item.achievements) {
          writeWrappedText(
            `• ${ach}`,
            marginX + 4.5,
            contentWidth - 4.5,
            8.1,
            3.6,
            [15, 23, 42],
            "normal"
          );
          y += 0.15;
        }
      }

      if (item.skills && item.skills.length > 0) {
        y += 0.2;
        writeWrappedText(
          `Tecnologías: ${item.skills.join(" • ")}`,
          marginX + 3.0,
          contentWidth - 3.0,
          7.9,
          3.5,
          theme.primaryRgb,
          "bold"
        );
      }

      if (pdf.getNumberOfPages() === startPage && y - 1.0 > startY) {
        pdf.setDrawColor(...theme.guideRgb);
        pdf.setLineWidth(0.55);
        pdf.line(marginX + 0.4, startY, marginX + 0.4, y - 1.0);
      }

      y += 1.8;
    }
  }

  // 3. EDUCACIÓN (Compacto en 1 sola línea por registro para aprovechar la hoja)
  if (educationList.length > 0) {
    addSectionHeader("EDUCACIÓN", "edu");

    for (const edu of educationList) {
      ensureSpace(6);
      const eduLine = `• ${edu.degree} | ${edu.institution} | ${edu.period}${
        edu.location ? ` | ${edu.location}` : ""
      }`;
      writeWrappedText(eduLine, marginX + 1, contentWidth - 1, 8.2, 3.8, [15, 23, 42], "normal");
      y += 0.3;
    }
    y += 0.8;
  }

  // 3B. CERTIFICACIONES (Compacto en 1 sola línea por registro, solo activados para CV)
  const cvCerts = certificates.filter((c) => c.show_in_cv !== false);
  if (cvCerts.length > 0) {
    addSectionHeader("CERTIFICACIONES", "cert");

    for (const cert of cvCerts) {
      ensureSpace(5.5);
      const certParts = [cert.title, cert.issuer];
      if (cert.issue_date) certParts.push(cert.issue_date.slice(0, 10));
      if (cert.credential_id) certParts.push(`ID: ${cert.credential_id}`);
      writeWrappedText(
        `• ${certParts.join(" | ")}`,
        marginX + 1,
        contentWidth - 1,
        8.1,
        3.7,
        [15, 23, 42],
        "normal"
      );
      y += 0.2;
    }
    y += 0.8;
  }

  // 4. COMPETENCIAS TÉCNICAS
  const nonEmptyCategories = skillCategories.filter(
    (c) => c.skills && c.skills.length > 0
  );
  if (nonEmptyCategories.length > 0) {
    addSectionHeader("COMPETENCIAS TÉCNICAS", "skills");
    for (const cat of nonEmptyCategories) {
      ensureSpace(7);
      writeWrappedText(
        `${cat.title}: ${cat.skills.join(" • ")}`,
        marginX,
        contentWidth,
        8.1,
        3.7,
        [15, 23, 42],
        "normal"
      );
      y += 0.6;
    }
  } else if (competenciesList.length > 0) {
    addSectionHeader("COMPETENCIAS TÉCNICAS", "skills");
    writeWrappedText(
      competenciesList.join(" • "),
      marginX,
      contentWidth,
      8.1,
      3.7,
      [15, 23, 42],
      "normal"
    );
  }

  // 5. IDIOMAS
  if (languagesList.length > 0) {
    addSectionHeader("IDIOMAS", "lang");
    const langLine = languagesList
      .map((lang) => `${lang.language}: ${lang.level}`)
      .join(" | ");
    writeWrappedText(langLine, marginX, contentWidth, 8.2, 3.7, [15, 23, 42], "normal");
  }

  // 6. PROYECTOS DESTACADOS (Opcional)
  if (projects.length > 0) {
    addSectionHeader("PROYECTOS DESTACADOS", "skills");
    for (const proj of projects) {
      ensureSpace(11);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(8.8);
      pdf.setTextColor(15, 23, 42);
      const headerLine = proj.category ? `${proj.title} | ${proj.category}` : proj.title;
      pdf.text(headerLine, marginX + 2, y);
      y += 3.8;

      if (proj.description) {
        writeWrappedText(proj.description, marginX + 2, contentWidth - 2, 8.0, 3.5, [51, 65, 85], "normal");
      }
      if (proj.tech_used && proj.tech_used.length > 0) {
        writeWrappedText(
          `Tecnologías: ${proj.tech_used.join(" • ")}`,
          marginX + 2,
          contentWidth - 2,
          7.8,
          3.5,
          theme.primaryRgb,
          "bold"
        );
      }
      y += 1.5;
    }
  }

  return pdf;
}
