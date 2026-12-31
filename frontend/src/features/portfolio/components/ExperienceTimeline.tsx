import React, { useEffect, useState } from "react";
import { MapPin, CheckCircle2, Network, Code2, GraduationCap } from "lucide-react";
import { useExperiences } from "../hooks/useExperiences";
import { cvService } from "../services/cvService";
import type { CVEducation } from "../types/cv.types";

export const ExperienceTimeline: React.FC = () => {
  const { experiences } = useExperiences();
  const [educationList, setEducationList] = useState<CVEducation[]>([]);

  useEffect(() => {
    let active = true;
    cvService
      .getDigitalCV()
      .then((data) => {
        if (active && Array.isArray(data?.education)) {
          setEducationList(data.education);
        }
      })
      .catch(() => {
        // Silencioso si aún no hay datos académicos
      });
    return () => {
      active = false;
    };
  }, []);

  const getExperienceIcon = (type: "work" | "education" | "project") => {
    switch (type) {
      case "work":
        return <Network className="text-emerald-400" size={20} />;
      case "project":
        return <Code2 className="text-sky-400" size={20} />;
      case "education":
        return <GraduationCap className="text-purple-400" size={20} />;
      default:
        return <Network className="text-emerald-400" size={20} />;
    }
  };

  return (
    <section id="experience" className="py-24 px-4 bg-slate-950 border-t border-slate-900/50">
      <div className="max-w-6xl mx-auto">
        
        {/* Encabezado de la Sección */}
        <div className="text-center mb-16 space-y-3">
          <span className="text-xs font-black uppercase tracking-widest text-sky-400 bg-sky-500/10 px-3.5 py-1.5 rounded-full border border-sky-500/20">
            Trayectoria Profesional
          </span>
          <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight">
            Experiencia & Formación
          </h2>
          <p className="text-slate-400 text-sm max-w-xl mx-auto">
            Historial de proyectos técnicos, consultoría en soporte TI y desarrollo de software con impacto verificable.
          </p>
        </div>

        {/* Timeline Vertical Dinámico */}
        <div className="relative border-l border-slate-800 ml-4 md:ml-32 space-y-12">
          {experiences.map((item) => (
            <div key={item.id} className="relative pl-8 md:pl-10 group">
              
              {/* Punto/Ícono del Timeline */}
              <div className="absolute -left-5 top-1.5 w-10 h-10 rounded-2xl bg-slate-950 border-2 border-slate-800 group-hover:border-sky-500 flex items-center justify-center transition-all duration-300 shadow-xl group-hover:scale-110">
                {getExperienceIcon(item.type)}
              </div>

              {/* Tarjeta de Experiencia */}
              <div className="bg-slate-900/40 border border-slate-800/80 hover:border-slate-700 p-6 sm:p-8 rounded-3xl transition-all duration-300 space-y-4 group-hover:bg-slate-900/60">
                
                {/* Meta y Período */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/60 pb-3">
                  <span className="text-xs font-mono font-bold text-sky-400 bg-sky-950/60 border border-sky-500/20 px-3 py-1 rounded-lg">
                    {item.period}
                  </span>

                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <MapPin size={13} className="text-slate-500" />
                    <span>{item.location}</span>
                  </div>
                </div>

                {/* Título del Puesto y Organización */}
                <div>
                  <h3 className="text-xl font-bold text-white group-hover:text-sky-400 transition-colors">
                    {item.role}
                  </h3>
                  <p className="text-sm font-semibold text-slate-300">
                    {item.organization}
                  </p>
                </div>

                {/* Lista de Logros y Funciones Clave */}
                {item.achievements && item.achievements.length > 0 && (
                  <ul className="space-y-2.5 pt-2">
                    {item.achievements.map((ach, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                        <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                        <span>{ach}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Tags de Tecnologías */}
                {item.skills && item.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-4 border-t border-slate-800/60">
                    {item.skills.map((skill) => (
                      <span
                        key={skill}
                        className="text-[11px] font-medium bg-slate-950 text-slate-400 px-3 py-1 rounded-lg border border-slate-800/80"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}

              </div>
            </div>
          ))}
        </div>

        {/* Formación Académica sincronizada desde Centro de CV */}
        {educationList.length > 0 && (
          <div id="education" className="mt-16 pt-12 border-t border-slate-900 scroll-mt-24">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2.5 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
                <GraduationCap size={20} />
              </div>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-white">
                  Formación Académica & Estudios
                </h3>
                <p className="text-xs text-slate-400">
                  Estudios superiores, técnicos y especializaciones sincronizadas con el CV.
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              {educationList.map((edu, idx) => (
                <div
                  key={`${edu.degree}-${idx}`}
                  className="bg-slate-900/40 border border-slate-800/80 hover:border-purple-500/40 p-6 rounded-3xl transition-all duration-300 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono font-bold text-purple-300 bg-purple-500/10 border border-purple-500/20 px-3 py-1 rounded-lg">
                      {edu.period}
                    </span>
                    {edu.location && (
                      <span className="flex items-center gap-1.5 text-xs text-slate-400">
                        <MapPin size={12} className="text-slate-500" />
                        {edu.location}
                      </span>
                    )}
                  </div>
                  <div>
                    <h4 className="text-base sm:text-lg font-bold text-white">{edu.degree}</h4>
                    <p className="text-sm font-medium text-slate-300">{edu.institution}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </section>
  );
};
