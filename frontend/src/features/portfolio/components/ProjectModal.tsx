import { useEffect, useState } from 'react';
import { 
  X, Github, ExternalLink, ChevronLeft, ChevronRight, 
  Tag, Box, Info
} from 'lucide-react';

interface Project {
  id?: number;
  title: string;
  description: string;
  category: string;
  tech_used: string[];
  image_url: string;
  gallery_urls?: string[];
  video_url?: string;
  project_url?: string;
  github_url?: string;
  created_at?: string;
}

const getEmbedUrl = (url?: string) => {
  if (!url) return "";
  if (url.includes("embed/")) return url;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}`;
  }
  return url.replace("watch?v=", "embed/");
};

interface ProjectModalProps {
  project: Project;
  onClose: () => void;
}

const ProjectModal = ({ project, onClose }: ProjectModalProps) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  // Lógica de limpieza de imágenes: Asegura que siempre haya un array válido
  const images = (project.gallery_urls && project.gallery_urls.length > 0)
    ? project.gallery_urls.filter(url => url !== null) 
    : [project.image_url];

  // Imagen de respaldo por si la URL de la base de datos falla o es inválida
  const fallbackImage = "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1000&auto=format&fit=crop";

  useEffect(() => {
    // DEBUG: Revisa la consola del navegador para ver si los campos llegan correctamente
    console.log("🔍 Proyecto recibido en Modal:", project);
    
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'unset'; };
  }, [project]);

  const nextImage = () => setCurrentImageIndex((prev) => (prev + 1) % images.length);
  const prevImage = () => setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10 animate-in fade-in duration-300">
      {/* Fondo con desenfoque (Backdrop) */}
      <div 
        className="absolute inset-0 bg-black/90 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Contenedor Principal */}
      <div className="relative bg-slate-900 w-full max-w-6xl max-h-[90vh] rounded-3xl overflow-hidden border border-slate-800 shadow-2xl flex flex-col md:flex-row animate-in zoom-in duration-300">
        
        {/* Botón Cerrar */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-50 p-2 bg-slate-950/50 hover:bg-red-500 text-white rounded-full transition-all border border-white/10"
        >
          <X size={24} />
        </button>

        {/* ÁREA IZQUIERDA: Multimedia (Video o Imagen) */}
        <div className="w-full md:w-2/3 bg-black flex items-center justify-center relative group min-h-[300px] md:min-h-[500px]">
          {project.video_url ? (
            <div className="w-full h-full aspect-video">
              <iframe
                src={getEmbedUrl(project.video_url)}
                className="w-full h-full border-0"
                allowFullScreen
                title={project.title}
              />
            </div>
          ) : (
            <>
              <img 
                src={images[currentImageIndex] || fallbackImage} 
                alt={`${project.title} view`}
                className="w-full h-full object-contain"
                onError={(e) => {
                  e.currentTarget.src = fallbackImage;
                }}
              />
              
              {/* Controles del Carrusel (Solo si hay más de una imagen) */}
              {images.length > 1 && (
                <>
                  <button 
                    onClick={prevImage} 
                    className="absolute left-4 p-3 bg-black/40 hover:bg-sky-500 text-white rounded-full transition-all border border-white/5 opacity-0 group-hover:opacity-100"
                  >
                    <ChevronLeft size={24} />
                  </button>
                  <button 
                    onClick={nextImage} 
                    className="absolute right-4 p-3 bg-black/40 hover:bg-sky-500 text-white rounded-full transition-all border border-white/5 opacity-0 group-hover:opacity-100"
                  >
                    <ChevronRight size={24} />
                  </button>
                  
                  {/* Indicadores de posición */}
                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
                    {images.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setCurrentImageIndex(i)}
                        className={`h-1.5 rounded-full transition-all ${i === currentImageIndex ? 'w-8 bg-sky-500' : 'w-2 bg-white/20'}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>

        {/* ÁREA DERECHA: Información y Detalles */}
        <div className="w-full md:w-1/3 p-8 overflow-y-auto bg-slate-900 border-l border-slate-800">
          <div className="mb-8">
            <span className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-sky-400 bg-sky-400/10 px-3 py-1 rounded-full border border-sky-400/20 mb-4">
              <Tag size={12} /> {project.category}
            </span>
            <h2 className="text-3xl font-bold text-white leading-tight">
              {project.title}
            </h2>
          </div>

          <div className="space-y-8">
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Info size={14} /> Sobre el Proyecto
              </h4>
              <p className="text-slate-300 text-sm leading-relaxed">
                {project.description}
              </p>
            </div>

            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Box size={14} /> Stack Tecnológico
              </h4>
              <div className="flex flex-wrap gap-2">
                {project.tech_used && project.tech_used.map((tech) => (
                  <span 
                    key={tech} 
                    className="px-3 py-1.5 bg-slate-950 text-slate-300 rounded-xl text-[11px] font-semibold border border-slate-800 hover:border-sky-500/30 transition-colors"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Acciones Finales */}
            <div className="pt-8 border-t border-slate-800 flex flex-wrap gap-3">
              {project.project_url && (
                <a 
                  href={project.project_url} 
                  target="_blank" 
                  rel="noreferrer"
                  className="flex-1 bg-sky-600 hover:bg-sky-500 text-white px-6 py-4 rounded-2xl flex items-center justify-center gap-2 font-bold transition-all shadow-lg shadow-sky-900/20"
                >
                  Ver Demo <ExternalLink size={18} />
                </a>
              )}
              {project.github_url && (
                <a 
                  href={project.github_url} 
                  target="_blank"
                  rel="noreferrer"
                  className="p-4 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl transition-all border border-slate-700"
                  title="Ver Código en GitHub"
                >
                  <Github size={20} />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectModal;