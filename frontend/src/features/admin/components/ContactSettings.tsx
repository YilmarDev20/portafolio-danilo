import React, { useState, useEffect } from "react";
import {
  MessageCircle,
  Mail,
  MapPin,
  Linkedin,
  Github,
  CheckCircle2,
  ExternalLink,
  Globe,
  Copy,
  Eye,
  EyeOff,
} from "lucide-react";
import { toast } from "sonner";
import type { Profile, ProfileUpdatePayload } from "../../profile/types/profile.types";

interface ContactSettingsProps {
  profile: Profile;
  isSaving: boolean;
  onSave: (data: ProfileUpdatePayload) => Promise<boolean>;
}

export const ContactSettings: React.FC<ContactSettingsProps> = ({
  profile,
  isSaving,
  onSave,
}) => {
  const [formData, setFormData] = useState({
    whatsapp_number: profile.whatsapp_number || "",
    email: profile.email || "",
    show_email_in_cv: profile.show_email_in_cv ?? true,
    location: profile.location || "Pisco, Perú",
    linkedin_url: profile.linkedin_url || "",
    github_url: profile.github_url || "",
    portfolio_url: profile.portfolio_url || "",
  });

  useEffect(() => {
    setFormData({
      whatsapp_number: profile.whatsapp_number || "",
      email: profile.email || "",
      show_email_in_cv: profile.show_email_in_cv ?? true,
      location: profile.location || "Pisco, Perú",
      linkedin_url: profile.linkedin_url || "",
      github_url: profile.github_url || "",
      portfolio_url: profile.portfolio_url || "",
    });
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(formData);
  };

  const testWhatsAppUrl = `https://wa.me/${formData.whatsapp_number}?text=Hola%20${encodeURIComponent(
    profile.full_name || "Danilo"
  )}%2C%20prueba%20desde%20tu%20panel%20de%20administracion.`;

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="bg-slate-900/40 p-6 rounded-3xl border border-slate-800">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <MessageCircle size={22} className="text-emerald-400" /> Canales de Contacto Directo & Redes
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Configura tus datos para que los reclutadores te contacten por WhatsApp, correo o redes con un solo clic.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-3xl bg-slate-900/40 border border-slate-800 space-y-6">
        <div className="grid sm:grid-cols-2 gap-6">
          {/* WhatsApp */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <MessageCircle size={14} className="text-emerald-400" /> WhatsApp (con código de país)
              </label>
              {formData.whatsapp_number && (
                <a
                  href={testWhatsAppUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
                >
                  <ExternalLink size={12} /> Probar Chat
                </a>
              )}
            </div>
            <input
              type="text"
              placeholder="Ej. 51987654321"
              value={formData.whatsapp_number}
              onChange={(e) => setFormData({ ...formData, whatsapp_number: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
            />
            <p className="text-[11px] text-slate-500">
              Alimentará el botón flotante de WhatsApp y el botón de contacto en cada proyecto.
            </p>
          </div>

          {/* Email */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Mail size={14} className="text-red-400" /> Correo Electrónico Profesional
              </label>
              <button
                type="button"
                onClick={() =>
                  setFormData({ ...formData, show_email_in_cv: !formData.show_email_in_cv })
                }
                className={`px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 border cursor-pointer transition-all ${
                  formData.show_email_in_cv
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                    : "bg-slate-900 border-slate-700 text-slate-400"
                }`}
                title={
                  formData.show_email_in_cv
                    ? "Ocultar correo del CV ATS"
                    : "Mostrar correo en el CV ATS"
                }
              >
                {formData.show_email_in_cv ? <Eye size={12} /> : <EyeOff size={12} />}
                <span>{formData.show_email_in_cv ? "En CV" : "Oculto CV"}</span>
              </button>
            </div>
            <input
              type="email"
              placeholder="tu-correo@ejemplo.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
            />
          </div>

          {/* LinkedIn */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Linkedin size={14} className="text-sky-400" /> Perfil de LinkedIn
            </label>
            <input
              type="url"
              placeholder="https://linkedin.com/in/tu-perfil"
              value={formData.linkedin_url}
              onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
            />
          </div>

          {/* GitHub */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Github size={14} className="text-slate-300" /> Perfil de GitHub
            </label>
            <input
              type="url"
              placeholder="https://github.com/tu-usuario"
              value={formData.github_url}
              onChange={(e) => setFormData({ ...formData, github_url: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
            />
          </div>

          {/* Enlace Web del Portafolio (Protagonista en el CV ATS) */}
          <div className="space-y-2 sm:col-span-2 bg-sky-500/5 border border-sky-500/20 rounded-2xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold text-sky-300 uppercase tracking-wider flex items-center gap-1.5">
                <Globe size={14} className="text-sky-400" /> Enlace Web de tu Portafolio (Destacado en CV ATS)
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const currentOrigin = window.location.origin;
                    setFormData({ ...formData, portfolio_url: currentOrigin });
                    toast.success("URL actual cargada. Recuerda guardar los cambios.");
                  }}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-sky-400 border border-slate-700 font-semibold cursor-pointer"
                >
                  Usar URL actual
                </button>
                {formData.portfolio_url && (
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(formData.portfolio_url);
                      toast.success("Enlace del portafolio copiado.");
                    }}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-emerald-400 border border-slate-700 font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Copy size={11} /> Copiar
                  </button>
                )}
              </div>
            </div>
            <input
              type="url"
              placeholder="https://danilo-mendoza.vercel.app"
              value={formData.portfolio_url}
              onChange={(e) => setFormData({ ...formData, portfolio_url: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
            />
            <p className="text-[11px] text-slate-400">
              Este enlace aparecerá destacado en la cabecera de tu CV ATS para que los reclutadores entren directo a ver tus proyectos y certificaciones.
            </p>
          </div>

          {/* Ubicación */}
          <div className="space-y-2 sm:col-span-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin size={14} className="text-amber-400" /> Ciudad / Ubicación Actual
            </label>
            <input
              type="text"
              placeholder="Ej. Pisco, Ica, Perú"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-800/80">
          <button
            type="submit"
            disabled={isSaving}
            className="bg-sky-600 hover:bg-sky-500 text-white font-bold px-8 py-3 rounded-xl text-xs shadow-lg shadow-sky-900/30 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isSaving ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <CheckCircle2 size={16} /> Guardar Canales de Contacto
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
