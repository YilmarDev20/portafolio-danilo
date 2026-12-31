import { useState } from "react";
import { usePortfolio } from "../hooks/usePortfolio";
import { ExternalLink, Github, Code2, Box, ArrowRight } from "lucide-react";
import ProjectModal from "./ProjectModal";
import type { Project } from "../types/portafolio-type";

interface ProjectListProps {
  onSelectProject?: (project: Project) => void;
}

const ProjectList: React.FC<ProjectListProps> = ({ onSelectProject }) => {
  const { projects, loading } = usePortfolio();
  
  // Estado para manejar el proyecto seleccionado en modal de respaldo
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  if (loading) return null;

  const handleCardClick = (project: Project) => {
    if (onSelectProject) {
      onSelectProject(project);
    } else {
      setSelectedProject(project);
    }
  };

  return (
    <section id="projects" className="py-24 px-4 bg-slate-950">
      <div className="max-w-7xl mx-auto">
        {/* Encabezado de Sección */}
        <div className="flex items-center gap-4 mb-16">
          <h2 className="text-3xl md:text-4xl font-bold whitespace-nowrap">
            Proyectos Destacados
          </h2>
          <div className="flex-1 h-px bg-linear-to-r from-sky-500/50 to-transparent"></div>
        </div>

        {/* Grilla de Proyectos */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {Array.isArray(projects) && projects.length > 0 ? (
            projects.map((project) => (
              <div 
                key={project.id} 
                onClick={() => handleCardClick(project)}
                className="group bg-slate-900/30 rounded-3xl overflow-hidden border border-slate-800 hover:border-sky-500/40 transition-all duration-500 flex flex-col cursor-pointer"
              >
                {/* Contenedor de Imagen */}
                <div className="relative aspect-video overflow-hidden bg-slate-800">
                  <img 
                    src={project.image_url || "https://images.unsplash.com/photo-1587620498306-4a1ad12e0f60?q=80&w=1000&auto=format&fit=crop"} 
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-90 group-hover:opacity-100"
                    onError={(e) => {
                        e.currentTarget.src = "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1000&auto=format&fit=crop";
                    }}
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-slate-950/80 to-transparent"></div>
                </div>

                {/* Contenido de la Tarjeta */}
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-sky-400 bg-sky-400/10 px-3 py-1 rounded-full border border-sky-400/20">
                      {project.category}
                    </span>
                    <div className="flex gap-3 text-slate-400">
                      {/* Detenemos la propagación para que los links no abran el detalle también */}
                      {project.github_url && (
                        <a 
                          href={project.github_url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()} 
                          className="hover:text-white transition-colors"
                          title="Ver Repositorio"
                        >
                          <Github size={18} />
                        </a>
                      )}
                      {project.project_url && (
                        <a 
                          href={project.project_url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()} 
                          className="hover:text-white transition-colors"
                          title="Ver Demo en Vivo"
                        >
                          <ExternalLink size={18} />
                        </a>
                      )}
                    </div>
                  </div>

                  <h3 className="text-xl font-bold mb-3 group-hover:text-sky-400 transition-colors">
                    {project.title}
                  </h3>
                  
                  <p className="text-slate-400 text-sm mb-6 line-clamp-3 leading-relaxed">
                    {project.description}
                  </p>

                  {/* Etiquetas de Tecnología */}
                  <div className="mt-auto flex flex-wrap gap-2">
                    {Array.isArray(project.tech_used) && project.tech_used.map((tech) => (
                      <div 
                        key={tech} 
                        className="flex items-center gap-1.5 text-[11px] font-medium bg-slate-950 text-slate-300 px-2.5 py-1 rounded-lg border border-slate-800"
                      >
                        <Box size={10} className="text-sky-500" />
                        {tech}
                      </div>
                    ))}
                  </div>

                  {/* Enlace visual de ver proyecto completo */}
                  <div className="pt-4 mt-4 border-t border-slate-900 flex items-center justify-between text-xs text-sky-400 font-bold">
                    <span>Ver caso completo</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-20 text-center border-2 border-dashed border-slate-900 rounded-3xl text-slate-500 italic">
              <Code2 size={48} className="mx-auto mb-4 opacity-20" />
              <p>Aún no hay proyectos registrados en el sistema TI.</p>
            </div>
          )}
        </div>
      </div>

      {/* RENDERIZADO DEL MODAL */}
      {selectedProject && (
        <ProjectModal 
          project={selectedProject} 
          onClose={() => setSelectedProject(null)} 
        />
      )}
    </section>
  );
};

export default ProjectList;