import React, { useEffect, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";

const PORTFOLIO_SECTIONS = [
  { id: "home", label: "Inicio" },
  { id: "skills", label: "Habilidades" },
  { id: "experience", label: "Experiencia" },
  { id: "education", label: "Estudios" },
  { id: "certificates", label: "Certificados" },
  { id: "projects", label: "Proyectos" },
  { id: "contact", label: "Contacto" },
];

export const SectionNavigator: React.FC = () => {
  const [availableSections, setAvailableSections] = useState(PORTFOLIO_SECTIONS);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const updateActiveSection = () => {
      const present = PORTFOLIO_SECTIONS.filter((sec) => Boolean(document.getElementById(sec.id)));
      const sections = present.length > 0 ? present : PORTFOLIO_SECTIONS;
      setAvailableSections(sections);

      const scrollMiddle = window.scrollY + window.innerHeight * 0.45;
      let current = 0;

      sections.forEach((sec, idx) => {
        const el = document.getElementById(sec.id);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY;
          if (top <= scrollMiddle) {
            current = idx;
          }
        }
      });

      setActiveIndex(current);
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, []);

  const isLastSection = activeIndex >= availableSections.length - 1;
  const targetSection = isLastSection
    ? availableSections[0]
    : availableSections[activeIndex + 1];

  const handleNavigate = () => {
    const el = document.getElementById(targetSection.id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (isLastSection) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 sm:left-6 sm:translate-x-0 sm:bottom-6 z-40">
      <button
        type="button"
        onClick={handleNavigate}
        className="flex items-center gap-2 bg-slate-900/95 hover:bg-slate-800 backdrop-blur-md border border-slate-700/80 hover:border-sky-500/50 text-slate-100 px-3 py-1.5 sm:px-3.5 sm:py-2.5 rounded-full shadow-2xl shadow-slate-950/70 transition-all hover:scale-105 active:scale-95 cursor-pointer group whitespace-nowrap"
        title={
          isLastSection
            ? "Volver al inicio del portafolio"
            : `Ir a la siguiente sección: ${targetSection.label}`
        }
      >
        <span className="text-[10px] font-mono font-bold text-sky-400 bg-sky-500/10 border border-sky-500/20 px-1.5 py-0.5 rounded-full">
          {activeIndex + 1}/{availableSections.length}
        </span>
        <span className="text-[11px] sm:text-xs font-semibold text-slate-200 group-hover:text-white">
          {isLastSection ? "Subir" : `Siguiente: ${targetSection.label}`}
        </span>
        <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-sky-500/15 text-sky-400 flex items-center justify-center group-hover:bg-sky-500 group-hover:text-white transition-colors">
          {isLastSection ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
        </span>
      </button>
    </div>
  );
};
