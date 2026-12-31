import { Github, Linkedin, Mail, ArrowUpCircle, ShieldCheck } from "lucide-react";
import type { Profile } from "../../profile/types/profile.types";

interface FooterProps {
  profile?: Profile;
  onNavigateAdmin?: () => void;
}

const Footer = ({ profile, onNavigateAdmin }: FooterProps) => {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const fullName = profile?.full_name || "Danilo Mendoza";
  const headline = profile?.headline || "Ingeniero de Sistemas en formación";
  const location = profile?.location || "Pisco, Perú";
  const githubUrl = profile?.github_url || "https://github.com";
  const linkedinUrl = profile?.linkedin_url || "https://linkedin.com";
  const email = profile?.email || "contacto@danilomendoza.dev";

  return (
    <footer className="py-12 px-4 border-t border-slate-900 bg-slate-950">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
        <div>
          <h2 className="text-xl font-bold text-white mb-2 underline decoration-sky-500 decoration-2 underline-offset-4">
            {fullName}
          </h2>
          <p className="text-slate-500 text-sm">{headline} • {location}</p>
        </div>

        <div className="flex items-center gap-6">
          {githubUrl && (
            <a
              href={githubUrl}
              target="_blank"
              rel="noreferrer"
              className="text-slate-400 hover:text-white transition-colors"
              title="GitHub"
            >
              <Github size={22} />
            </a>
          )}
          {linkedinUrl && (
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="text-slate-400 hover:text-sky-400 transition-colors"
              title="LinkedIn"
            >
              <Linkedin size={22} />
            </a>
          )}
          <a
            href={`mailto:${email}`}
            className="text-slate-400 hover:text-red-400 transition-colors"
            title="Correo Electrónico"
          >
            <Mail size={22} />
          </a>

          {onNavigateAdmin && (
            <button
              onClick={onNavigateAdmin}
              className="flex items-center gap-1 text-slate-500 hover:text-sky-400 text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-900 hover:border-slate-800 transition-all"
              title="Acceso al Panel de Administración"
            >
              <ShieldCheck size={14} /> Admin
            </button>
          )}
        </div>

        <button
          onClick={scrollToTop}
          className="group flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-sm font-medium"
        >
          Volver arriba <ArrowUpCircle size={20} className="group-hover:-translate-y-1 transition-transform" />
        </button>
      </div>

      <div className="mt-12 text-center text-[10px] uppercase tracking-[0.2em] text-slate-700">
        © {new Date().getFullYear()} • Construido con React 19, FastAPI y Supabase
      </div>
    </footer>
  );
};

export default Footer;