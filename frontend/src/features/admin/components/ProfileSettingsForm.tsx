import React, { useState, useEffect } from "react";
import {
  User, Image, FileText, MessageCircle, Linkedin, Github,
  Mail, MapPin, CheckCircle2, Sparkles, ExternalLink, Clock
} from "lucide-react";
import type { Profile, ProfileUpdatePayload } from "../../profile/types/profile.types";

interface ProfileSettingsFormProps {
  profile: Profile;
  isSaving: boolean;
  onSave: (data: ProfileUpdatePayload) => Promise<boolean>;
}

export const ProfileSettingsForm: React.FC<ProfileSettingsFormProps> = ({
  profile,
  isSaving,
  onSave,
}) => {
  const [formData, setFormData] = useState<ProfileUpdatePayload>({
    full_name: profile.full_name || "",
    headline: profile.headline || "",
    bio: profile.bio || "",
    avatar_url: profile.avatar_url || "",
    cv_url: profile.cv_url || "",
    cv_updated_at: profile.cv_updated_at || "Actualizado 2026",
    whatsapp_number: profile.whatsapp_number || "",
    linkedin_url: profile.linkedin_url || "",
    github_url: profile.github_url || "",
    email: profile.email || "",
    location: profile.location || "Pisco, Perú",
    is_available: profile.is_available ?? true,
    availability_text: profile.availability_text || "Disponible para contratación & auditoría de TI",
  });

  useEffect(() => {
    setFormData({
      full_name: profile.full_name || "",
      headline: profile.headline || "",
      bio: profile.bio || "",
      avatar_url: profile.avatar_url || "",
      cv_url: profile.cv_url || "",
      cv_updated_at: profile.cv_updated_at || "Actualizado 2026",
      whatsapp_number: profile.whatsapp_number || "",
      linkedin_url: profile.linkedin_url || "",
      github_url: profile.github_url || "",
      email: profile.email || "",
      location: profile.location || "Pisco, Perú",
      is_available: profile.is_available ?? true,
      availability_text: profile.availability_text || "Disponible para contratación & auditoría de TI",
    });
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 text-slate-200">
      
      {/* 1. Tarjeta de Identidad & Avatar */}
      <div className="bg-slate-900/40 border border-slate-800/80 p-6 sm:p-8 rounded-3xl space-y-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <User size={20} className="text-sky-400" /> Identidad Profesional & Foto
        </h3>

        <div className="flex flex-col sm:flex-row gap-6 items-center">
          {/* Vista previa del Avatar */}
          <div className="relative group shrink-0">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 border-sky-500 bg-slate-950 flex items-center justify-center text-3xl font-black text-white shadow-xl shadow-sky-500/10">
              {formData.avatar_url ? (
                <img
                  src={formData.avatar_url}
                  alt="Avatar preview"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <span>DY</span>
              )}
            </div>
            <div className="absolute -bottom-1 -right-1 bg-emerald-500 w-6 h-6 rounded-full border-2 border-slate-900 flex items-center justify-center text-[10px] text-white">
              ✓
            </div>
          </div>

          <div className="space-y-4 flex-1 w-full">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Image size={14} className="text-sky-400" /> URL de Foto de Perfil
              </label>
              <input
                type="url"
                placeholder="https://i.imgur.com/... o enlace público de tu foto"
                value={formData.avatar_url || ""}
                onChange={(e) => setFormData({ ...formData, avatar_url: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-sky-500 outline-none transition-all"
              />
              <p className="text-[11px] text-slate-500">
                Pega el enlace de una foto tuya (por ejemplo de Imgur, Google Drive público o tu bucket de Supabase).
              </p>
            </div>
          </div>
        </div>

        {/* Nombre y Título */}
        <div className="grid sm:grid-cols-2 gap-4 pt-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Nombre Completo
            </label>
            <input
              type="text"
              required
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:border-sky-500 outline-none transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Título / Titular Profesional
            </label>
            <input
              type="text"
              required
              value={formData.headline}
              onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:border-sky-500 outline-none transition-all"
            />
          </div>
        </div>

        {/* Biografía Corta */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Biografía / Resumen Profesional
          </label>
          <textarea
            rows={3}
            value={formData.bio || ""}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:border-sky-500 outline-none transition-all resize-none leading-relaxed"
          />
        </div>
      </div>

      {/* 2. DEDICADO: Gestión del Curriculum Vitae (CV) */}
      <div className="bg-slate-900/40 border border-slate-800/80 p-6 sm:p-8 rounded-3xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <FileText size={20} className="text-sky-400" /> Administración de Curriculum Vitae (CV)
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Gestiona el archivo PDF oficial que verán y descargarán los reclutadores desde tu portafolio.
            </p>
          </div>
          {formData.cv_url && (
            <button
              type="button"
              onClick={() => window.open(formData.cv_url, "_blank")}
              className="px-3 py-1.5 bg-sky-950 border border-sky-500/30 text-sky-300 hover:bg-sky-900/40 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-all self-start sm:self-auto cursor-pointer"
            >
              <ExternalLink size={13} /> Probar / Ver PDF
            </button>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <FileText size={14} className="text-sky-400" /> Enlace público de tu CV en PDF
            </label>
            <input
              type="url"
              placeholder="https://drive.google.com/... o enlace directo a tu PDF"
              value={formData.cv_url || ""}
              onChange={(e) => setFormData({ ...formData, cv_url: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:border-sky-500 outline-none transition-all placeholder:text-slate-600"
            />
            <p className="text-[11px] text-slate-500">
              Puedes colocar un enlace de Google Drive (asegúrate de que tenga permiso de "Cualquier persona con el enlace puede ver"), Dropbox, OneDrive o Supabase Storage.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Clock size={14} className="text-amber-400" /> Etiqueta de Versión / Última Actualización
            </label>
            <input
              type="text"
              placeholder="Ej. Actualizado: Marzo 2026"
              value={formData.cv_updated_at || ""}
              onChange={(e) => setFormData({ ...formData, cv_updated_at: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:border-sky-500 outline-none transition-all"
            />
            <p className="text-[11px] text-slate-500">
              Aparecerá en el visor del CV para demostrar a los reclutadores que tus datos están al día.
            </p>
          </div>
        </div>
      </div>

      {/* 3. DEDICADO: Banner de Disponibilidad & Estado Laboral */}
      <div className="bg-slate-900/40 border border-slate-800/80 p-6 sm:p-8 rounded-3xl space-y-6">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Sparkles size={20} className="text-emerald-400" /> Cintillo de Disponibilidad Laboral
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Personaliza el mensaje destacado que aparece en la parte superior de tu portafolio.
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="is_available_cb"
              checked={formData.is_available}
              onChange={(e) => setFormData({ ...formData, is_available: e.target.checked })}
              className="w-5 h-5 accent-emerald-500 rounded cursor-pointer"
            />
            <label htmlFor="is_available_cb" className="text-sm text-slate-300 cursor-pointer select-none font-medium">
              Activar cintillo de disponibilidad en la portada principal
            </label>
          </div>

          {formData.is_available && (
            <div className="space-y-3 pt-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Texto Personalizado del Cintillo
                </label>
                <input
                  type="text"
                  placeholder="Ej. Disponible para contratación y auditoría de TI"
                  value={formData.availability_text || ""}
                  onChange={(e) => setFormData({ ...formData, availability_text: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:border-sky-500 outline-none transition-all"
                />
              </div>

              {/* Vista previa en tiempo real */}
              <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800 flex flex-col gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Vista Previa en tu Portafolio:
                </span>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-medium text-slate-300 w-fit">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>{formData.availability_text || "Disponible para contratación & auditoría de TI"}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4. Canales de Contacto Directo & Redes */}
      <div className="bg-slate-900/40 border border-slate-800/80 p-6 sm:p-8 rounded-3xl space-y-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <MessageCircle size={20} className="text-emerald-400" /> Contacto Directo & Redes
        </h3>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <MessageCircle size={14} className="text-emerald-400" /> WhatsApp (con código de país)
            </label>
            <input
              type="text"
              placeholder="Ej. 51987654321"
              value={formData.whatsapp_number || ""}
              onChange={(e) => setFormData({ ...formData, whatsapp_number: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:border-sky-500 outline-none transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Mail size={14} className="text-red-400" /> Correo Electrónico
            </label>
            <input
              type="email"
              placeholder="tu-correo@ejemplo.com"
              value={formData.email || ""}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:border-sky-500 outline-none transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Linkedin size={14} className="text-sky-400" /> Perfil de LinkedIn
            </label>
            <input
              type="url"
              placeholder="https://linkedin.com/in/tu-perfil"
              value={formData.linkedin_url || ""}
              onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:border-sky-500 outline-none transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Github size={14} className="text-slate-300" /> Perfil de GitHub
            </label>
            <input
              type="url"
              placeholder="https://github.com/tu-usuario"
              value={formData.github_url || ""}
              onChange={(e) => setFormData({ ...formData, github_url: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:border-sky-500 outline-none transition-all"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <MapPin size={14} className="text-amber-400" /> Ubicación
            </label>
            <input
              type="text"
              placeholder="Ej. Pisco, Perú"
              value={formData.location || ""}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:border-sky-500 outline-none transition-all"
            />
          </div>
        </div>
      </div>

      {/* Botón de Guardar */}
      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={isSaving}
          className="bg-sky-600 hover:bg-sky-500 text-white font-bold px-8 py-3.5 rounded-xl text-sm shadow-lg shadow-sky-900/30 transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
        >
          {isSaving ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <CheckCircle2 size={18} /> Guardar Cambios de Perfil
            </>
          )}
        </button>
      </div>

    </form>
  );
};
