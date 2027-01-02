import React, { useState, useEffect } from "react";
import {
  ArrowLeft, Github, ExternalLink, Box,
  ChevronLeft, ChevronRight, MessageCircle,
  Layers, Sparkles, Info,
  Share2, Target, Cpu, TrendingUp
} from "lucide-react";
import { toast } from "sonner";
import type { Project } from "../types/portafolio-type";
import type { Profile } from "../../profile/types/profile.types";

interface ProjectDetailPageProps {
  project: Project;
  profile?: Profile;
  onBack: () => void;
}

export const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({
  project,
  profile,
  onBack,
}) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedVideoIndex, setSelectedVideoIndex] = useState(0);

  const demoLinks =
    project.demo_links && project.demo_links.length > 0
      ? project.demo_links.filter((l) => l.url?.trim())
      : project.project_url?.trim()
        ? [{ label: "Visitar Demo en Vivo", url: project.project_url }]
        : [];

  const githubLinks =
    project.github_links && project.github_links.length > 0
      ? project.github_links.filter((l) => l.url?.trim())
      : project.github_url?.trim()
        ? [{ label: "Ver Repositorio en GitHub", url: project.github_url }]
        : [];

  const videoLinks =
    project.video_links && project.video_links.length > 0
      ? project.video_links.filter((l) => l.url?.trim())
      : project.video_url?.trim()
        ? [{ label: "Video Demo", url: project.video_url }]
        : [];

  // Sanitizar galería
  const allImages = [
    ...(project.image_url ? [project.image_url] : []),
    ...(project.gallery_urls ? project.gallery_urls.filter(Boolean) : []),
  ];
  const images = allImages.length > 0 ? Array.from(new Set(allImages)) : [
    "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=1000"
  ];

  // Helper de video YouTube
  const getEmbedUrl = (url?: string) => {
    if (!url) return "";
    if (url.includes("embed/")) return url;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    if (match && match[1]) {
      return `https://www.youtube.com/embed/${match[1]}`;
    }
    return url.replace("watch?v=", "embed/");
  };

  const nextImage = () => setSelectedImageIndex((prev) => (prev + 1) % images.length);
  const prevImage = () => setSelectedImageIndex((prev) => (prev - 1 + images.length) % images.length);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("¡Enlace directo del proyecto copiado al portapapeles!");
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [project]);

  // Mensaje para WhatsApp contextual al proyecto
  const whatsappNumber = profile?.whatsapp_number || "51900000000";
  const whatsappMessage = encodeURIComponent(
    `Hola Danilo, estuve revisando tu caso de estudio "${project.title}" y me gustaría cotizar una solución o servicio similar.`
  );
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-sky-500/30">
      
      {/* Barra de Navegación de la Página */}
      <header className="sticky top-0 z-40 bg-slate-950/85 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-slate-300 hover:text-sky-400 bg-slate-900/60 hover:bg-slate-800 px-4 py-2 rounded-xl text-xs font-semibold border border-slate-800 transition-all active:scale-95"
          >
            <ArrowLeft size={16} /> Volver a Proyectos
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={handleShare}
              className="p-2 text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 rounded-xl border border-slate-800 transition-colors text-xs flex items-center gap-1.5"
              title="Compartir enlace de este proyecto"
            >
              <Share2 size={15} />
              <span className="hidden sm:inline">Compartir</span>
            </button>

            <span className="text-xs font-black uppercase tracking-widest text-sky-400 bg-sky-400/10 px-3 py-1 rounded-full border border-sky-400/20">
              {project.category}
            </span>
          </div>
        </div>
      </header>

      {/* Contenido Principal */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-12 animate-in fade-in duration-300">
        
        {/* Encabezado del Caso de Estudio */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500">
            <span>Proyecto Exhibido</span>
            {project.client_or_context && (
              <>
                <span>•</span>
                <span className="text-sky-400">{project.client_or_context}</span>
              </>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
            {project.title}
          </h1>

          <p className="text-slate-400 text-base md:text-lg max-w-3xl leading-relaxed">
            {project.description}
          </p>

          {/* Botones de acción directos (Múltiples Demos y Repositorios con nombre personalizado) */}
          <div className="flex flex-wrap items-center gap-3 pt-4">
            {demoLinks.map((demo, idx) => (
              <a
                key={`demo-${idx}`}
                href={demo.url}
                target="_blank"
                rel="noreferrer"
                className="bg-sky-600 hover:bg-sky-500 text-white px-5 py-3 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-sky-900/30 transition-all"
              >
                {demo.label || (demoLinks.length > 1 ? `Demo en Vivo ${idx + 1}` : "Visitar Demo en Vivo")}{" "}
                <ExternalLink size={16} />
              </a>
            ))}

            {githubLinks.map((repo, idx) => (
              <a
                key={`repo-${idx}`}
                href={repo.url}
                target="_blank"
                rel="noreferrer"
                className="bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 px-5 py-3 rounded-xl font-bold text-sm flex items-center gap-2 transition-all"
              >
                <Github size={18} />{" "}
                {repo.label || (githubLinks.length > 1 ? `Repositorio ${idx + 1}` : "Ver Repositorio en GitHub")}
              </a>
            ))}

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/30 px-5 py-3 rounded-xl font-bold text-sm flex items-center gap-2 transition-all"
            >
              <MessageCircle size={18} /> Consultar sobre este proyecto
            </a>
          </div>
        </div>

        {/* Gran Visor Multimedia (Videos + Galería) */}
        <div className="space-y-4">
          {videoLinks.length > 0 && (
            <div className="space-y-3">
              {videoLinks.length > 1 && (
                <div className="flex flex-wrap gap-2">
                  {videoLinks.map((vid, idx) => (
                    <button
                      key={`vid-tab-${idx}`}
                      type="button"
                      onClick={() => setSelectedVideoIndex(idx)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        selectedVideoIndex === idx
                          ? "bg-sky-600 text-white shadow-md shadow-sky-900/30"
                          : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
                      }`}
                    >
                      {vid.label || `Video Demo ${idx + 1}`}
                    </button>
                  ))}
                </div>
              )}
              <div className="rounded-3xl overflow-hidden border border-slate-800 bg-black aspect-video w-full shadow-2xl">
                <iframe
                  src={getEmbedUrl(videoLinks[selectedVideoIndex]?.url || videoLinks[0].url)}
                  className="w-full h-full border-0"
                  allowFullScreen
                  title={videoLinks[selectedVideoIndex]?.label || project.title}
                />
              </div>
            </div>
          )}

          {videoLinks.length === 0 && (
            <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-slate-900 group aspect-video max-h-[600px] w-full shadow-2xl flex items-center justify-center">
              <img
                src={images[selectedImageIndex]}
                alt={project.title}
                className="w-full h-full object-contain bg-black/60"
              />

              {/* Botones de carrusel */}
              {images.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-4 p-3 bg-black/60 hover:bg-sky-600 text-white rounded-2xl backdrop-blur-sm border border-white/10 transition-all opacity-0 group-hover:opacity-100"
                    title="Anterior foto"
                  >
                    <ChevronLeft size={24} />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-4 p-3 bg-black/60 hover:bg-sky-600 text-white rounded-2xl backdrop-blur-sm border border-white/10 transition-all opacity-0 group-hover:opacity-100"
                    title="Siguiente foto"
                  >
                    <ChevronRight size={24} />
                  </button>
                </>
              )}
            </div>
          )}

          {/* Miniaturas de la galería */}
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto py-2">
              {images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImageIndex(index)}
                  className={`w-24 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all bg-black ${
                    selectedImageIndex === index
                      ? "border-sky-500 scale-105 shadow-md shadow-sky-500/20"
                      : "border-slate-800 opacity-60 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt={`Thumb ${index}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Detalles del Proyecto (100% dinámicos, solo se muestran los bloques completados sin repetir) */}
        {(() => {
          const hasChallenge = Boolean(project.challenge && project.challenge.trim());
          const hasSolution = Boolean(project.solution && project.solution.trim());
          const hasResults = Boolean(project.results && project.results.trim());
          const activeCount = [hasChallenge, hasSolution, hasResults].filter(Boolean).length;
          if (activeCount === 0) return null;

          const colClass =
            activeCount === 3
              ? "md:grid-cols-3"
              : activeCount === 2
                ? "md:grid-cols-2"
                : "grid-cols-1";

          return (
            <div className={`grid ${colClass} gap-6`}>
              {hasChallenge && (
                <div className="bg-slate-900/40 border border-slate-800/80 p-6 rounded-3xl space-y-3">
                  <div className="p-3 bg-sky-500/10 text-sky-400 rounded-xl w-fit border border-sky-500/20">
                    <Target size={20} />
                  </div>
                  <h3 className="text-base font-bold text-white">1. El Desafío / Situación</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {project.challenge}
                  </p>
                </div>
              )}

              {hasSolution && (
                <div className="bg-slate-900/40 border border-slate-800/80 p-6 rounded-3xl space-y-3">
                  <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl w-fit border border-emerald-500/20">
                    <Cpu size={20} />
                  </div>
                  <h3 className="text-base font-bold text-white">2. Solución e Implementación</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {project.solution}
                  </p>
                </div>
              )}

              {hasResults && (
                <div className="bg-slate-900/40 border border-slate-800/80 p-6 rounded-3xl space-y-3">
                  <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl w-fit border border-purple-500/20">
                    <TrendingUp size={20} />
                  </div>
                  <h3 className="text-base font-bold text-white">3. Impacto & Resultados</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {project.results}
                  </p>
                </div>
              )}
            </div>
          );
        })()}

        {/* Desglose Técnico & Stack */}
        <div className="grid md:grid-cols-3 gap-8">
          {project.technical_summary && project.technical_summary.trim() !== "" && (
            <div className="md:col-span-2 space-y-8">
              <div className="bg-slate-900/40 border border-slate-800/80 p-8 rounded-3xl space-y-4">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Info size={20} className="text-sky-400" /> Resumen de Entrega Técnica
                </h3>
                <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
                  {project.technical_summary}
                </p>
              </div>
            </div>
          )}

          <div className={`space-y-6 ${project.technical_summary && project.technical_summary.trim() !== "" ? "" : "md:col-span-3 grid sm:grid-cols-2 gap-6 space-y-0"}`}>
            {/* Stack Tecnológico */}
            <div className="bg-slate-900/40 border border-slate-800/80 p-6 rounded-3xl space-y-4">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Layers size={16} className="text-sky-400" /> Tecnologías Utilizadas
              </h4>
              <div className="flex flex-wrap gap-2">
                {project.tech_used && project.tech_used.map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1.5 bg-slate-950 text-slate-200 rounded-xl text-xs font-medium border border-slate-800 flex items-center gap-1.5"
                  >
                    <Box size={12} className="text-sky-400" />
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Tarjeta de Contacto directo */}
            <div className="bg-gradient-to-br from-sky-950/40 to-slate-900 border border-sky-500/20 p-6 rounded-3xl space-y-4">
              <h4 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles size={18} className="text-sky-400" /> ¿Te interesa este proyecto?
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                {profile?.contact_subtitle ||
                  "Escríbeme por WhatsApp si deseas conocer más detalles técnicos o conversar sobre oportunidades."}
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 text-xs shadow-lg shadow-emerald-950/40 transition-all"
              >
                <MessageCircle size={16} /> Contactar por WhatsApp
              </a>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
};
