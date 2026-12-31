import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Download,
  Printer,
  FileText,
  Loader2,
  MapPin,
  Phone,
  Mail,
  Linkedin,
  Github,
  Briefcase,
  GraduationCap,
  Layers,
  Languages,
  Globe,
  Award,
} from "lucide-react";
import { toast } from "sonner";
import type { Profile } from "../../profile/types/profile.types";
import type { CVDigital } from "../types/cv.types";
import type { Certificate, Project } from "../types/portafolio-type";
import type { ExperienceItem } from "../types/experience.types";
import { cvService } from "../services/cvService";
import { portfolioService } from "../services/portfolioService";
import { profileService } from "../../profile/services/profileService";
import { experienceService } from "../services/experienceService";
import { skillsService } from "../services/skillsService";
import { buildAtsCvPdf } from "../utils/atsPdfGenerator";
import { getCVTheme } from "../utils/cvThemes";
import { resolveAssetUrl } from "../../../api/apiClient";

interface CVViewerModalProps {
  isOpen: boolean;
  profile: Profile;
  onClose: () => void;
}

export const CVViewerModal: React.FC<CVViewerModalProps> = ({
  isOpen,
  profile: initialProfile,
  onClose,
}) => {
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [experiences, setExperiences] = useState<ExperienceItem[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [skillCategories, setSkillCategories] = useState<Array<{ title: string; skills: string[] }>>([]);
  const [digitalData, setDigitalData] = useState<CVDigital | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const cvPaperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setProfile(initialProfile);
  }, [initialProfile]);

  useEffect(() => {
    if (!isOpen) return;
    Promise.all([
      profileService.getProfile().catch(() => null),
      experienceService.getExperiences().catch(() => []),
      portfolioService.getCertificates().catch(() => []),
      cvService.getDigitalCV().catch(() => null),
      skillsService.getSkills().catch(() => []),
      portfolioService.getProjects().catch(() => []),
    ]).then(([freshProfile, freshExperiences, freshCerts, freshDigital, freshSkills, freshProjects]) => {
      if (freshProfile) setProfile(freshProfile);
      if (Array.isArray(freshExperiences)) setExperiences(freshExperiences);
      if (Array.isArray(freshCerts)) setCertificates(freshCerts);
      if (freshDigital) setDigitalData(freshDigital);
      if (Array.isArray(freshSkills)) setSkillCategories(freshSkills);
      if (Array.isArray(freshProjects)) setProjects(freshProjects);
    });
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const fullName = profile.full_name || "Danilo Mendoza";
  const headline =
    profile.headline || "Ingeniero de Sistemas en formación & Especialista TI";
  const summary =
    (digitalData?.summary && digitalData.summary.trim() !== ""
      ? digitalData.summary
      : profile.bio) || "";
  const location = profile.location || "Pisco, Perú";
  const email = profile.email || "contacto@danilomendoza.dev";
  const showEmailInCv = profile.show_email_in_cv !== false;
  const rawPhone = (profile.whatsapp_number || "51900000000").trim();
  const phone = rawPhone.startsWith("+") ? rawPhone : `+${rawPhone}`;

  // Idiomas dinámicos
  const languagesList = digitalData?.languages || [
    { language: "Español", level: "Nativo" },
    { language: "Inglés", level: "Técnico B1 (Lectura de documentación & soporte)" },
  ];

  // Educación dinámica
  const educationList = digitalData?.education || [
    {
      degree: "Ingeniería de Sistemas e Informática",
      institution: "Universidad Tecnológica del Perú (UTP)",
      period: "En formación avanzada (2021 — Presente)",
      location: "Pisco / Ica, Perú",
    },
  ];

  // Competencias dinámicas: usa las del CV o, si está vacío, las de Stack Técnico & Habilidades
  const competenciesList =
    digitalData?.core_competencies && digitalData.core_competencies.length > 0
      ? digitalData.core_competencies
      : skillCategories.flatMap((cat) => cat.skills || []);

  const theme = getCVTheme(digitalData?.cv_theme);
  const visibleCertificates = certificates.filter((c) => c.show_in_cv !== false);
  const visibleProjects = projects.filter((p) => p.show_in_cv === true);

  const handleDownloadPdf = async () => {
    try {
      setIsGeneratingPdf(true);
      const pdf = buildAtsCvPdf({
        profile,
        summary,
        experiences,
        educationList,
        certificates: visibleCertificates,
        projects: visibleProjects,
        skillCategories,
        languagesList,
        competenciesList,
        cvTheme: digitalData?.cv_theme,
      });

      const fileName = `${fullName.replace(/\s+/g, "_")}_CV_ATS.pdf`;
      pdf.save(fileName);
      toast.success("¡CV ATS descargado exitosamente!");
    } catch (error: any) {
      console.error("Error al exportar a PDF:", error);
      toast.error(
        `Error al generar PDF: ${error?.message || "Intenta nuevamente."}`
      );
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div
      id="cv-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
    >
      {/* Contenedor Principal del Modal */}
      <div
        id="cv-modal-card"
        className="relative bg-slate-900 border border-slate-800 w-full max-w-4xl max-h-[94vh] rounded-2xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Barra Superior con Acciones (Fuera del área exportable del CV) */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-800 bg-slate-950/90 backdrop-blur-sm flex flex-wrap items-center justify-between gap-2 sticky top-0 z-20 print:hidden">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0 animate-pulse" />
            <span className="truncate">Curriculum Vitae • Formato ATS</span>
            {profile.cv_updated_at && (
              <span className="hidden lg:inline-block px-2 py-0.5 rounded-full bg-slate-800 text-[10px] text-sky-400 border border-slate-700 font-sans shrink-0">
                {profile.cv_updated_at}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={handlePrint}
              className="p-2 sm:px-3 sm:py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white rounded-xl border border-slate-700 transition-all text-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
              title="Imprimir CV en formato oficial"
            >
              <Printer size={16} />
              <span className="hidden sm:inline font-medium">Imprimir</span>
            </button>

            {profile.cv_url && profile.cv_url.trim() !== "" && (
              <button
                onClick={() => {
                  window.open(resolveAssetUrl(profile.cv_url), "_blank");
                }}
                className="p-2 sm:px-3.5 sm:py-2 bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 rounded-xl font-bold transition-all text-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
                title="Abrir el archivo PDF adjunto"
              >
                <Download size={15} />
                <span className="hidden md:inline">PDF Adjunto</span>
              </button>
            )}

            <button
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="px-3.5 sm:px-4 py-2 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white rounded-xl font-bold transition-all text-xs flex items-center gap-1.5 shadow-lg shadow-sky-900/30 cursor-pointer active:scale-95"
              title="Descargar versión PDF en formato ATS"
            >
              {isGeneratingPdf ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Generando...</span>
                </>
              ) : (
                <>
                  <FileText size={16} />
                  <span>Descargar PDF (ATS)</span>
                </>
              )}
            </button>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors ml-1 cursor-pointer"
              aria-label="Cerrar"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Hoja del CV (Área exportable: 1 columna lineal limpia, fondo blanco puro ATS) */}
        <div
          id="cv-paper"
          ref={cvPaperRef}
          className="overflow-y-auto bg-[#FFFFFF] text-[#0F172A] p-6 sm:p-10 space-y-6"
          style={{
            borderTop: `4px solid ${theme.primaryHex}`,
          }}
        >
          {/* 1. Cabecera del Candidato (1 sola columna lineal con separadores explícitos) */}
          <div
            className="bg-[#F8FAFC]/95 border border-[#E2E8F0] rounded-xl p-5 sm:p-6 space-y-3 cv-header"
            style={{ borderBottom: `2px solid ${theme.primaryHex}` }}
          >
            <h1
              className="text-2xl sm:text-3xl font-extrabold tracking-tight cv-name"
              style={{ color: theme.primaryHex }}
            >
              {fullName}
            </h1>
            <p
              className="text-sm sm:text-base font-bold cv-headline"
              style={{ color: theme.accentHex }}
            >
              {headline}
            </p>

            <p
              className="text-xs sm:text-sm rounded-lg px-3.5 py-2 leading-relaxed flex flex-wrap items-center gap-x-2 gap-y-1 cv-contact-strip"
              style={{
                backgroundColor: theme.softBgHex,
                border: `1px solid ${theme.softBorderHex}`,
                color: theme.primaryHex,
              }}
            >
              <span className="inline-flex items-center gap-1">
                <MapPin size={13} style={{ color: theme.accentHex }} className="shrink-0" aria-hidden="true" />
                {location}
              </span>
              <span style={{ color: theme.accentHex }} className="font-bold">|</span>
              <span className="inline-flex items-center gap-1">
                <Phone size={13} style={{ color: theme.accentHex }} className="shrink-0" aria-hidden="true" />
                {phone}
              </span>
              {showEmailInCv && email && (
                <>
                  <span style={{ color: theme.accentHex }} className="font-bold">|</span>
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex items-center gap-1 font-medium underline"
                    style={{ textDecorationColor: theme.highlightBorderHex }}
                  >
                    <Mail size={13} style={{ color: theme.accentHex }} className="shrink-0" aria-hidden="true" />
                    {email}
                  </a>
                </>
              )}
              {profile.linkedin_url && profile.linkedin_url.trim() !== "" && (
                <>
                  <span style={{ color: theme.accentHex }} className="font-bold">|</span>
                  <a
                    href={profile.linkedin_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium underline"
                    style={{ textDecorationColor: theme.highlightBorderHex }}
                  >
                    <Linkedin size={13} style={{ color: theme.accentHex }} className="shrink-0" aria-hidden="true" />
                    LinkedIn: {profile.linkedin_url}
                  </a>
                </>
              )}
              {profile.github_url && profile.github_url.trim() !== "" && (
                <>
                  <span style={{ color: theme.accentHex }} className="font-bold">|</span>
                  <a
                    href={profile.github_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium underline"
                    style={{ textDecorationColor: theme.highlightBorderHex }}
                  >
                    <Github size={13} style={{ color: theme.accentHex }} className="shrink-0" aria-hidden="true" />
                    GitHub: {profile.github_url}
                  </a>
                </>
              )}
            </p>

            {profile.portfolio_url && profile.portfolio_url.trim() !== "" && (
              <p
                className="text-xs sm:text-sm rounded-lg px-3.5 py-2 font-semibold flex flex-wrap items-center gap-1.5 cv-portfolio-highlight"
                style={{
                  backgroundColor: theme.highlightBgHex,
                  border: `1px solid ${theme.highlightBorderHex}`,
                  color: theme.primaryHex,
                }}
              >
                <Globe size={14} style={{ color: theme.accentHex }} className="shrink-0" aria-hidden="true" />
                <span>Portafolio Web:</span>
                <a
                  href={profile.portfolio_url}
                  target="_blank"
                  rel="noreferrer"
                  className="underline font-bold break-all"
                  style={{ color: theme.primaryHex, textDecorationColor: theme.accentHex }}
                >
                  {profile.portfolio_url}
                </a>
              </p>
            )}

            {summary && (
              <p className="text-xs sm:text-sm text-[#0F172A] leading-relaxed pt-1">
                {summary}
              </p>
            )}
          </div>

          {/* 2. Experiencia & Trayectoria Profesional */}
          <section className="space-y-4 cv-section">
            <h2
              className="text-xs sm:text-sm font-extrabold uppercase tracking-wider pl-2.5 border-b border-slate-300 pb-1.5 mb-3 flex items-center gap-2 cv-section-title"
              style={{ color: theme.primaryHex, borderLeft: `4px solid ${theme.accentHex}` }}
            >
              <Briefcase size={15} style={{ color: theme.accentHex }} className="shrink-0" aria-hidden="true" />
              <span>EXPERIENCIA</span>
            </h2>

            <div className="space-y-5">
              {experiences.map((item) => (
                <article
                  key={item.id}
                  className="pl-4 space-y-1.5 cv-item cv-exp-item"
                  style={{ borderLeft: `2px solid ${theme.guideHex}` }}
                >
                  <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
                    {item.role}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#334155]">
                    <span className="font-semibold" style={{ color: theme.primaryHex }}>
                      {item.organization}
                    </span>
                    {" | "}
                    <span className="font-medium" style={{ color: theme.accentHex }}>
                      {item.period}
                    </span>
                    {item.location ? (
                      <>
                        {" | "}
                        <span>{item.location}</span>
                      </>
                    ) : null}
                  </p>

                  {item.achievements && item.achievements.length > 0 && (
                    <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-[#0F172A] pt-1">
                      {item.achievements.map((ach, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {ach}
                        </li>
                      ))}
                    </ul>
                  )}

                  {item.skills && item.skills.length > 0 && (
                    <p className="text-xs text-[#334155] pt-1">
                      <span className="font-semibold" style={{ color: theme.primaryHex }}>
                        Tecnologías:
                      </span>{" "}
                      {item.skills.join(" • ")}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </section>

          {/* 3. Educación & Formación Superior (1 línea compacta por ítem) */}
          <section className="space-y-2 cv-section">
            <h2
              className="text-xs sm:text-sm font-extrabold uppercase tracking-wider pl-2.5 border-b border-slate-300 pb-1.5 mb-2 flex items-center gap-2 cv-section-title"
              style={{ color: theme.primaryHex, borderLeft: `4px solid ${theme.accentHex}` }}
            >
              <GraduationCap size={15} style={{ color: theme.accentHex }} className="shrink-0" aria-hidden="true" />
              <span>EDUCACIÓN</span>
            </h2>

            <ul className="space-y-1.5 text-xs sm:text-sm text-[#0F172A]">
              {educationList.map((edu, idx) => (
                <li key={idx} className="leading-snug cv-item">
                  <span className="font-bold text-[#0F172A]">{edu.degree}</span>
                  {" | "}
                  <span className="font-semibold" style={{ color: theme.primaryHex }}>
                    {edu.institution}
                  </span>
                  {" | "}
                  <span className="font-medium" style={{ color: theme.accentHex }}>
                    {edu.period}
                  </span>
                  {edu.location ? ` | ${edu.location}` : ""}
                </li>
              ))}
            </ul>
          </section>

          {/* 3B. Certificaciones (1 línea compacta por ítem, respetando show_in_cv) */}
          {visibleCertificates.length > 0 && (
            <section className="space-y-2 cv-section">
              <h2
                className="text-xs sm:text-sm font-extrabold uppercase tracking-wider pl-2.5 border-b border-slate-300 pb-1.5 mb-2 flex items-center gap-2 cv-section-title"
                style={{ color: theme.primaryHex, borderLeft: `4px solid ${theme.accentHex}` }}
              >
                <Award size={15} style={{ color: theme.accentHex }} className="shrink-0" aria-hidden="true" />
                <span>CERTIFICACIONES</span>
              </h2>

              <ul className="space-y-1.5 text-xs sm:text-sm text-[#0F172A]">
                {visibleCertificates.map((cert) => (
                  <li key={cert.id} className="leading-snug cv-item">
                    <span className="font-bold text-[#0F172A]">{cert.title}</span>
                    {" | "}
                    <span className="font-semibold" style={{ color: theme.primaryHex }}>
                      {cert.issuer}
                    </span>
                    {cert.issue_date && (
                      <>
                        {" | "}
                        <span className="font-medium" style={{ color: theme.accentHex }}>
                          {cert.issue_date.slice(0, 10)}
                        </span>
                      </>
                    )}
                    {cert.credential_id ? ` | ID: ${cert.credential_id}` : ""}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* 4. Competencias Técnicas (Prioriza Stack Técnico agrupado por categorías) */}
          <section className="space-y-3 cv-section">
            <h2
              className="text-xs sm:text-sm font-extrabold uppercase tracking-wider pl-2.5 border-b border-slate-300 pb-1.5 mb-3 flex items-center gap-2 cv-section-title"
              style={{ color: theme.primaryHex, borderLeft: `4px solid ${theme.accentHex}` }}
            >
              <Layers size={15} style={{ color: theme.accentHex }} className="shrink-0" aria-hidden="true" />
              <span>COMPETENCIAS TÉCNICAS</span>
            </h2>

            {skillCategories.some((c) => c.skills && c.skills.length > 0) ? (
              <div className="space-y-2.5">
                {skillCategories
                  .filter((c) => c.skills && c.skills.length > 0)
                  .map((cat) => (
                    <div key={cat.title} className="space-y-1 cv-item">
                      <p className="text-xs sm:text-sm font-bold" style={{ color: theme.primaryHex }}>
                        {cat.title}:
                      </p>
                      <p className="text-xs sm:text-sm text-[#0F172A] leading-relaxed">
                        {cat.skills.join(" • ")}
                      </p>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-[#0F172A] leading-loose flex flex-wrap items-center gap-y-2">
                {competenciesList.map((comp, idx) => (
                  <React.Fragment key={comp}>
                    <span
                      className="inline-block px-2.5 py-0.5 rounded-md font-medium cv-skill-pill"
                      style={{
                        backgroundColor: theme.softBgHex,
                        color: theme.primaryHex,
                        border: `1px solid ${theme.softBorderHex}`,
                      }}
                    >
                      {comp}
                    </span>
                    {idx < competenciesList.length - 1 && (
                      <span style={{ color: theme.accentHex }} className="px-1.5 font-bold">•</span>
                    )}
                  </React.Fragment>
                ))}
              </p>
            )}
          </section>

          {/* 5. Idiomas */}
          <section className="space-y-2.5 cv-section">
            <h2
              className="text-xs sm:text-sm font-extrabold uppercase tracking-wider pl-2.5 border-b border-slate-300 pb-1.5 mb-3 flex items-center gap-2 cv-section-title"
              style={{ color: theme.primaryHex, borderLeft: `4px solid ${theme.accentHex}` }}
            >
              <Languages size={15} style={{ color: theme.accentHex }} className="shrink-0" aria-hidden="true" />
              <span>IDIOMAS</span>
            </h2>

            <p className="text-xs sm:text-sm text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3.5 py-2.5 leading-relaxed cv-lang-strip">
              {languagesList.map((lang, idx) => (
                <React.Fragment key={`${lang.language}-${idx}`}>
                  <span className="font-bold" style={{ color: theme.primaryHex }}>
                    {lang.language}:
                  </span>{" "}
                  <span className="text-[#334155]">{lang.level}</span>
                  {idx < languagesList.length - 1 && (
                    <span style={{ color: theme.accentHex }} className="font-bold">{" | "}</span>
                  )}
                </React.Fragment>
              ))}
            </p>
          </section>

          {/* 6. Proyectos Destacados (Opcional) */}
          {visibleProjects.length > 0 && (
            <section className="space-y-2.5 cv-section">
              <h2
                className="text-xs sm:text-sm font-extrabold uppercase tracking-wider pl-2.5 border-b border-slate-300 pb-1.5 mb-3 flex items-center gap-2 cv-section-title"
                style={{ color: theme.primaryHex, borderLeft: `4px solid ${theme.accentHex}` }}
              >
                <Layers size={15} style={{ color: theme.accentHex }} className="shrink-0" aria-hidden="true" />
                <span>PROYECTOS DESTACADOS</span>
              </h2>

              <div className="space-y-2.5">
                {visibleProjects.map((proj) => (
                  <div
                    key={proj.id}
                    className="pl-3 border-l-2 space-y-0.5 cv-exp-item"
                    style={{ borderColor: theme.highlightBorderHex }}
                  >
                    <p className="text-xs sm:text-sm font-bold text-[#0F172A]">
                      {proj.title}{" "}
                      {proj.category && (
                        <span className="font-semibold" style={{ color: theme.accentHex }}>
                          | {proj.category}
                        </span>
                      )}
                    </p>
                    {proj.description && (
                      <p className="text-xs text-[#334155] leading-relaxed text-justify">
                        {proj.description}
                      </p>
                    )}
                    {proj.tech_used && proj.tech_used.length > 0 && (
                      <p className="text-[11px] font-semibold" style={{ color: theme.primaryHex }}>
                        Tecnologías: {proj.tech_used.join(" • ")}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
