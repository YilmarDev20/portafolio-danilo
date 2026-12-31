import React, { useState, useEffect } from "react";
import { User, Image, CheckCircle2 } from "lucide-react";
import type { Profile, ProfileUpdatePayload } from "../../profile/types/profile.types";
import { ImageUploader } from "./ImageUploader";

interface IdentitySettingsProps {
  profile: Profile;
  isSaving: boolean;
  adminKey?: string;
  onSave: (data: ProfileUpdatePayload) => Promise<boolean>;
}

export const IdentitySettings: React.FC<IdentitySettingsProps> = ({
  profile,
  isSaving,
  adminKey = "",
  onSave,
}) => {
  const [formData, setFormData] = useState({
    full_name: profile.full_name || "",
    headline: profile.headline || "",
    bio: profile.bio || "",
    avatar_url: profile.avatar_url || "",
  });

  useEffect(() => {
    setFormData({
      full_name: profile.full_name || "",
      headline: profile.headline || "",
      bio: profile.bio || "",
      avatar_url: profile.avatar_url || "",
    });
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(formData);
  };

  const initials = (formData.full_name || "Danilo Mendoza")
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="bg-slate-900/40 p-6 rounded-3xl border border-slate-800">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <User size={22} className="text-sky-400" /> Identidad Profesional & Fotografía
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Configura tu nombre oficial, título y resumen que causarán la primera impresión a reclutadores y clientes.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-3xl bg-slate-900/40 border border-slate-800 space-y-6">
        {/* Avatar Preview & URL */}
        <div className="flex flex-col sm:flex-row gap-6 items-center border-b border-slate-800/80 pb-6">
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
                <span>{initials || "DM"}</span>
              )}
            </div>
            <div className="absolute -bottom-1 -right-1 bg-emerald-500 w-6 h-6 rounded-full border-2 border-slate-900 flex items-center justify-center text-[10px] text-white">
              ✓
            </div>
          </div>

          <div className="space-y-2 flex-1 w-full">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Image size={14} className="text-sky-400" /> Foto de Perfil (URL o Subida Directa)
            </label>
            <ImageUploader
              value={formData.avatar_url}
              onChange={(url) => setFormData({ ...formData, avatar_url: url })}
              adminKey={adminKey}
              folder="avatars"
              placeholder="https://... o sube tu foto desde tu PC"
              showPreview={false}
            />
            <p className="text-[11px] text-slate-500">
              Asegúrate de que la imagen sea cuadrada o con buena resolución de rostro.
            </p>
          </div>
        </div>

        {/* Nombre Completo y Titular */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Nombre Completo
            </label>
            <input
              type="text"
              required
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Titular Profesional / Cargo Destacado
            </label>
            <input
              type="text"
              required
              value={formData.headline}
              onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none transition-all"
            />
          </div>
        </div>

        {/* Biografía Corta */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Biografía / Resumen Profesional para la Portada
          </label>
          <textarea
            rows={4}
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none transition-all resize-none leading-relaxed"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="bg-sky-600 hover:bg-sky-500 text-white font-bold px-8 py-3 rounded-xl text-xs shadow-lg shadow-sky-900/30 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isSaving ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <CheckCircle2 size={16} /> Guardar Identidad
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
