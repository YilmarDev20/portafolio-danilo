import {
  Github, Linkedin, ChevronDown, Send, Eye
} from "lucide-react";
import { toast } from "sonner";
import type { Profile } from "../profile/types/profile.types";
import { resolveAssetUrl } from "../../api/apiClient";
import { portfolioService } from "../portfolio/services/portfolioService";

interface HeroProps {
  profile?: Profile;
  isLoading?: boolean;
  onOpenCV?: () => void;
}

const Hero = ({ profile, isLoading = false, onOpenCV }: HeroProps) => {
  const fullName = profile?.full_name || "Danilo Mendoza";
  const headline = profile?.headline || "Ingeniero de Sistemas en formación & Especialista TI";
  const bio = profile?.bio || "Especializado en infraestructura de redes (MikroTik, cableado estructurado), soporte técnico empresarial y desarrollo de software escalable. Residiendo en Pisco, Perú.";
  const isAvailable = profile?.is_available ?? true;
  const avatarUrl = profile?.avatar_url;
  const cvUrl = profile?.cv_url;
  const linkedinUrl = profile?.linkedin_url?.trim() || "";
  const githubUrl = profile?.github_url?.trim() || "";
  const whatsappNumber = (profile?.whatsapp_number || "51900000000").replace(/\D/g, "");
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    `Hola ${fullName}, vi tu portafolio y me gustaría contactarte.`
  )}`;

  const handleCVClick = () => {
    if (onOpenCV) {
      onOpenCV();
    } else if (cvUrl && cvUrl.trim() !== "") {
      window.open(resolveAssetUrl(cvUrl), "_blank");
    } else {
      toast.info("Aún no has configurado el enlace a tu CV en el panel de administración (/admin). Puedes solicitarlo por WhatsApp o Contacto.");
    }
  };

  // Obtener iniciales para fallback
  const initials = fullName
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  if (isLoading) {
    return (
      <section
        id="home"
        className="pt-24 sm:pt-32 pb-12 sm:pb-16 px-4 min-h-[85vh] sm:min-h-[90vh] flex flex-col items-center justify-center text-center relative overflow-hidden"
      >
        <div className="w-full max-w-3xl mx-auto flex flex-col items-center space-y-6 animate-pulse">
          <div className="h-7 w-56 rounded-full bg-slate-800/80" />
          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-slate-800/80 border-2 border-slate-700/60" />
          <div className="h-10 sm:h-12 w-3/4 max-w-md rounded-2xl bg-slate-800/80" />
          <div className="h-5 w-2/3 max-w-sm rounded-xl bg-slate-800/70" />
          <div className="space-y-2 w-full max-w-xl pt-2">
            <div className="h-4 w-full rounded-lg bg-slate-900" />
            <div className="h-4 w-5/6 mx-auto rounded-lg bg-slate-900" />
          </div>
          <div className="flex gap-3 pt-4">
            <div className="h-11 w-40 rounded-2xl bg-sky-900/40 border border-sky-500/20" />
            <div className="h-11 w-36 rounded-2xl bg-slate-800/80" />
          </div>
          <p className="text-[11px] font-mono text-slate-500 pt-2">
            Conectando con el servidor del portafolio...
          </p>
        </div>
      </section>
    );
  }

  return (
    <section id="home" className="pt-24 sm:pt-32 pb-12 sm:pb-16 px-4 min-h-[85vh] sm:min-h-[90vh] flex flex-col items-center justify-center text-center relative overflow-hidden">
      
      {/* Glow decorativo de fondo */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Badge de disponibilidad dinámico */}
      {isAvailable && (
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/80 border border-slate-800 text-xs font-medium text-slate-300 mb-8 backdrop-blur-sm animate-in fade-in slide-in-from-top-4 duration-500 shadow-md">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>{profile?.availability_text || "Disponible para contratación & auditoría de TI"}</span>
        </div>
      )}

      {/* Avatar / Foto de Perfil Dinámica */}
      <div className="relative mb-8 group">
        <div className="w-32 h-32 rounded-full bg-linear-to-tr from-sky-500 to-indigo-600 p-1 shadow-2xl shadow-sky-500/20">
          <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center text-3xl font-black tracking-tight text-white overflow-hidden">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={fullName}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <span>{initials || "DY"}</span>
            )}
          </div>
        </div>
        {isAvailable && (
          <div className="absolute -bottom-1 -right-1 bg-emerald-500 w-6 h-6 rounded-full border-4 border-slate-950 flex items-center justify-center text-[10px] text-white font-bold" title="En línea">
            ✓
          </div>
        )}
      </div>

      {/* Título Principal */}
      <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold mb-4 tracking-tight text-white">
        {fullName}
      </h1>
      
      {/* Subtítulo Profesional */}
      <p className="text-lg sm:text-xl md:text-2xl text-transparent bg-clip-text bg-linear-to-r from-sky-400 to-indigo-300 font-semibold mb-6 max-w-2xl">
        {headline}
      </p>
      
      {/* Descripción Breve orientada a resolver problemas reales */}
      <p className="text-slate-400 text-sm sm:text-base max-w-xl mb-10 leading-relaxed">
        {bio}
      </p>

      {/* Botones de Acción Principales */}
      <div className="flex flex-col sm:flex-row flex-wrap justify-center items-center gap-3 sm:gap-4 w-full sm:w-auto px-2 sm:px-0">
        <button
          onClick={handleCVClick}
          className="w-full sm:w-auto justify-center bg-sky-600 hover:bg-sky-500 text-white px-8 py-3.5 rounded-full font-bold transition-all flex items-center gap-2.5 shadow-lg shadow-sky-500/25 active:scale-95 text-sm group cursor-pointer"
        >
          <Eye size={18} className="text-sky-200 group-hover:scale-110 transition-transform" />
          Ver / Descargar CV
        </button>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => portfolioService.trackVisit("whatsapp")}
          className="w-full sm:w-auto justify-center bg-slate-900 hover:bg-emerald-600/20 text-slate-200 hover:text-emerald-300 border border-slate-800 hover:border-emerald-500/40 px-7 py-3.5 rounded-full font-bold transition-all flex items-center gap-2 text-sm active:scale-95"
        >
          <Send size={16} className="text-emerald-400" />
          {profile?.hero_cta_text || "Contáctame"}
        </a>
        
        <div className="flex gap-3 items-center">
          {linkedinUrl && (
            <a 
              href={linkedinUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="p-3 bg-slate-900 text-slate-400 rounded-full hover:bg-slate-800 hover:text-sky-400 transition-all border border-slate-800"
              title="LinkedIn"
            >
              <Linkedin size={18} />
            </a>
          )}
          {githubUrl && (
            <a 
              href={githubUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="p-3 bg-slate-900 text-slate-400 rounded-full hover:bg-slate-800 hover:text-white transition-all border border-slate-800"
              title="GitHub"
            >
              <Github size={18} />
            </a>
          )}
        </div>
      </div>

      {/* BARRA DE MÉTRICAS DE IMPACTO (100% Editable desde Presentación & Disponibilidad) */}
      {(() => {
        const defaultMetrics = [
          { value: "+15", label: "Proyectos & Redes MikroTik" },
          { value: "+50", label: "Equipos & Servidores Mantenidos" },
          { value: "99.9%", label: "Disponibilidad & Uptime" },
          { value: "100%", label: "Compromiso & Entrega a Tiempo" },
        ];
        const rawMetrics = Array.isArray(profile?.impact_metrics)
          ? profile.impact_metrics
          : defaultMetrics;
        const metrics = rawMetrics.filter((m) => m.value?.trim() || m.label?.trim());
        if (metrics.length === 0) return null;

        const accentColors = [
          "text-sky-400",
          "text-emerald-400",
          "text-indigo-400",
          "text-purple-400",
        ];

        return (
          <div className="w-full max-w-4xl mx-auto mt-16 pt-8 border-t border-slate-800/60 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 text-left">
            {metrics.map((metric, idx) => (
              <div
                key={idx}
                className="bg-slate-900/30 border border-slate-800/80 p-4 rounded-2xl"
              >
                <p
                  className={`text-2xl sm:text-3xl font-black font-mono ${
                    accentColors[idx % accentColors.length]
                  }`}
                >
                  {metric.value}
                </p>
                <p className="text-xs text-slate-400 mt-1 font-medium">{metric.label}</p>
              </div>
            ))}
          </div>
        );
      })()}

      {/* Indicador de Desplazamiento */}
      <a href="#skills" className="mt-12 text-slate-500 hover:text-sky-400 transition-colors animate-bounce">
        <ChevronDown size={28} />
      </a>
    </section>
  );
};

export default Hero;