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
import type { Certificate } from "../types/portafolio-type";
import type { ExperienceItem } from "../types/experience.types";
import { cvService } from "../services/cvService";
import { portfolioService } from "../services/portfolioService";
import { profileService } from "../../profile/services/profileService";
import { experienceService } from "../services/experienceService";
import { buildAtsCvPdf } from "../utils/atsPdfGenerator";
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
    ]).then(([freshProfile, freshExperiences, freshCerts, freshDigital]) => {
      if (freshProfile) setProfile(freshProfile);
      if (Array.isArray(freshExperiences)) setExperiences(freshExperiences);
      if (Array.isArray(freshCerts)) setCertificates(freshCerts);
      if (freshDigital) setDigitalData(freshDigital);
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
    digitalData?.summary ||
    profile.bio ||
    "Especializado en infraestructura de redes (MikroTik, cableado estructurado), soporte técnico empresarial y desarrollo de software escalable.";
  const location = profile.location || "Pisco, Perú";
  const email = profile.email || "contacto@danilomendoza.dev";
  const phone = profile.whatsapp_number
    ? `+${profile.whatsapp_number}`
    : "+51 900 000 000";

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

  // Competencias dinámicas
  const competenciesList = digitalData?.core_competencies || [
    "MikroTik RouterOS & WinBox",
    "FastAPI & Python",
    "React 19 & TypeScript",
    "PostgreSQL & Supabase",
    "Cableado Estructurado Cat6",
    "Soporte TI & Servidores",
  ];

  const handleDownloadPdf = async () => {
    try {
      setIsGeneratingPdf(true);
      const pdf = buildAtsCvPdf({
        profile,
        summary,
        experiences,
        educationList,
        certificates,
        languagesList,
        competenciesList,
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
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-800 bg-slate-950/90 backdrop-blur-sm flex items-center justify-between gap-2 sticky top-0 z-20 print:hidden">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0 animate-pulse" />
            <span className="truncate">Curriculum Vitae • Formato ATS Ejecutivo</span>
            {profile.cv_updated_at && (
              <span className="hidden md:inline-block px-2 py-0.5 rounded-full bg-slate-800 text-[10px] text-sky-400 border border-slate-700 font-sans shrink-0">
                {profile.cv_updated_at}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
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

        {/* Hoja del CV (Área exportable: 1 columna lineal, fondo blanco puro, cero SVGs) */}
        <div
          id="cv-paper"
          ref={cvPaperRef}
          className="overflow-y-auto bg-[#FFFFFF] text-[#0F172A] border-t-4 border-[#1E3A8A] p-6 sm:p-10 md:p-12 space-y-6"
        >
          {/* 1. Cabecera del Candidato (1 sola columna lineal con separadores explícitos) */}
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] border-b-2 border-b-[#1E3A8A] rounded-xl p-5 sm:p-6 space-y-2.5 cv-header">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1E3A8A] cv-name">
              {fullName}
            </h1>
            <p className="text-sm sm:text-base font-bold text-[#0284C7] cv-headline">
              {headline}
            </p>

            <p className="text-xs sm:text-sm text-[#1E3A8A] bg-[#EFF6FF] border border-[#BFDBFE] rounded-lg px-3.5 py-2 leading-relaxed flex flex-wrap items-center gap-x-2 gap-y-1 cv-contact-strip">
              <span className="inline-flex items-center gap-1">
                <MapPin size={13} className="text-[#0284C7] shrink-0" aria-hidden="true" />
                {location}
              </span>
              <span className="text-[#0284C7] font-bold">|</span>
              <span className="inline-flex items-center gap-1">
                <Phone size={13} className="text-[#0284C7] shrink-0" aria-hidden="true" />
                {phone}
              </span>
              <span className="text-[#0284C7] font-bold">|</span>
              <a href={`mailto:${email}`} className="inline-flex items-center gap-1 font-medium underline decoration-[#93C5FD]">
                <Mail size={13} className="text-[#0284C7] shrink-0" aria-hidden="true" />
                {email}
              </a>
              {profile.linkedin_url && (
                <>
                  <span className="text-[#0284C7] font-bold">|</span>
                  <a
                    href={profile.linkedin_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium underline decoration-[#93C5FD]"
                  >
                    <Linkedin size={13} className="text-[#0284C7] shrink-0" aria-hidden="true" />
                    LinkedIn: {profile.linkedin_url}
                  </a>
                </>
              )}
              {profile.github_url && (
                <>
                  <span className="text-[#0284C7] font-bold">|</span>
                  <a
                    href={profile.github_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium underline decoration-[#93C5FD]"
                  >
                    <Github size={13} className="text-[#0284C7] shrink-0" aria-hidden="true" />
                    GitHub: {profile.github_url}
                  </a>
                </>
              )}
            </p>

            {profile.portfolio_url && profile.portfolio_url.trim() !== "" && (
              <p className="text-xs sm:text-sm bg-[#DBEAFE]/70 border border-[#93C5FD] text-[#1E3A8A] rounded-lg px-3.5 py-2 font-semibold flex flex-wrap items-center gap-1.5 cv-portfolio-highlight">
                <Globe size={14} className="text-[#0284C7] shrink-0" aria-hidden="true" />
                <span>Portafolio Web:</span>
                <a
                  href={profile.portfolio_url}
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-[#0284C7] font-bold text-[#1E3A8A] break-all"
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
            <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#1E3A8A] border-l-4 border-[#0284C7] pl-2.5 border-b border-slate-300 pb-1 mb-3 flex items-center gap-2 cv-section-title">
              <Briefcase size={15} className="text-[#0284C7] shrink-0" aria-hidden="true" />
              <span>EXPERIENCIA</span>
            </h2>

            <div className="space-y-4">
              {experiences.map((item) => (
                <article
                  key={item.id}
                  className="border-l-2 border-[#BAE6FD] pl-4 space-y-1 cv-item cv-exp-item"
                >
                  <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
                    {item.role}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#334155]">
                    <span className="font-semibold text-[#1E3A8A]">{item.organization}</span>
                    {" | "}
                    <span className="font-medium text-[#0284C7]">{item.period}</span>
                    {item.location ? (
                      <>
                        {" | "}
                        <span>{item.location}</span>
                      </>
                    ) : null}
                  </p>

                  {item.achievements && item.achievements.length > 0 && (
                    <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm text-[#0F172A] pt-1">
                      {item.achievements.map((ach, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {ach}
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          </section>

          {/* 3. Educación & Formación Superior */}
          <section className="space-y-3 cv-section">
            <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#1E3A8A] border-l-4 border-[#0284C7] pl-2.5 border-b border-slate-300 pb-1 mb-3 flex items-center gap-2 cv-section-title">
              <GraduationCap size={15} className="text-[#0284C7] shrink-0" aria-hidden="true" />
              <span>EDUCACIÓN</span>
            </h2>

            <div className="space-y-3">
              {educationList.map((edu, idx) => (
                <article
                  key={idx}
                  className="border-l-2 border-[#BAE6FD] pl-4 space-y-0.5 cv-item cv-exp-item"
                >
                  <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
                    {edu.degree}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#334155]">
                    <span className="font-semibold text-[#1E3A8A]">{edu.institution}</span>
                    {" | "}
                    <span className="font-medium text-[#0284C7]">{edu.period}</span>
                    {edu.location ? (
                      <>
                        {" | "}
                        <span>{edu.location}</span>
                      </>
                    ) : null}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* 3B. Certificaciones (Dinámico desde Admin) */}
          {certificates.length > 0 && (
            <section className="space-y-3 cv-section">
              <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#1E3A8A] border-l-4 border-[#0284C7] pl-2.5 border-b border-slate-300 pb-1 mb-3 flex items-center gap-2 cv-section-title">
                <Award size={15} className="text-[#0284C7] shrink-0" aria-hidden="true" />
                <span>CERTIFICACIONES</span>
              </h2>

              <div className="space-y-2.5">
                {certificates.map((cert) => (
                  <article
                    key={cert.id}
                    className="border-l-2 border-[#BAE6FD] pl-4 space-y-0.5 cv-item cv-exp-item"
                  >
                    <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
                      {cert.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#334155]">
                      <span className="font-semibold text-[#1E3A8A]">{cert.issuer}</span>
                      {cert.issue_date && (
                        <>
                          {" | "}
                          <span className="font-medium text-[#0284C7]">
                            {cert.issue_date.slice(0, 10)}
                          </span>
                        </>
                      )}
                      {cert.credential_id && (
                        <>
                          {" | "}
                          <span>ID: {cert.credential_id}</span>
                        </>
                      )}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* 4. Competencias Técnicas */}
          <section className="space-y-2 cv-section">
            <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#1E3A8A] border-l-4 border-[#0284C7] pl-2.5 border-b border-slate-300 pb-1 mb-3 flex items-center gap-2 cv-section-title">
              <Layers size={15} className="text-[#0284C7] shrink-0" aria-hidden="true" />
              <span>COMPETENCIAS TÉCNICAS</span>
            </h2>

            <p className="text-xs sm:text-sm text-[#0F172A] leading-loose flex flex-wrap items-center gap-y-1.5">
              {competenciesList.map((comp, idx) => (
                <React.Fragment key={comp}>
                  <span className="inline-block bg-[#EFF6FF] text-[#1E3A8A] border border-[#BFDBFE] px-2.5 py-0.5 rounded-md font-medium cv-skill-pill">
                    {comp}
                  </span>
                  {idx < competenciesList.length - 1 && (
                    <span className="text-[#0284C7] px-1.5 font-bold">•</span>
                  )}
                </React.Fragment>
              ))}
            </p>
          </section>

          {/* 5. Idiomas */}
          <section className="space-y-2 cv-section">
            <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#1E3A8A] border-l-4 border-[#0284C7] pl-2.5 border-b border-slate-300 pb-1 mb-3 flex items-center gap-2 cv-section-title">
              <Languages size={15} className="text-[#0284C7] shrink-0" aria-hidden="true" />
              <span>IDIOMAS</span>
            </h2>

            <p className="text-xs sm:text-sm text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3.5 py-2.5 leading-relaxed cv-lang-strip">
              {languagesList.map((lang, idx) => (
                <React.Fragment key={`${lang.language}-${idx}`}>
                  <span className="font-bold text-[#1E3A8A]">{lang.language}:</span>{" "}
                  <span className="text-[#334155]">{lang.level}</span>
                  {idx < languagesList.length - 1 && (
                    <span className="text-[#0284C7] font-bold">{" | "}</span>
                  )}
                </React.Fragment>
              ))}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
