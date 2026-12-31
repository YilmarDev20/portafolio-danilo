import React, { useState, useEffect } from "react";
import { Sparkles, CheckCircle2, Briefcase, Wrench, Code2, GraduationCap, Plus, Trash2, BarChart3 } from "lucide-react";
import type { ImpactMetric, Profile, ProfileUpdatePayload } from "../../profile/types/profile.types";

const DEFAULT_IMPACT_METRICS: ImpactMetric[] = [
  { value: "+15", label: "Proyectos & Redes MikroTik" },
  { value: "+50", label: "Equipos & Servidores Mantenidos" },
  { value: "99.9%", label: "Disponibilidad & Uptime" },
  { value: "100%", label: "Compromiso & Entrega a Tiempo" },
];

interface AvailabilitySettingsProps {
  profile: Profile;
  isSaving: boolean;
  onSave: (data: ProfileUpdatePayload) => Promise<boolean>;
}

interface PresentationPreset {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  availability_text: string;
  hero_cta_text: string;
  contact_title: string;
  contact_subtitle: string;
}

const PRESENTATION_PRESETS: PresentationPreset[] = [
  {
    id: "hiring",
    label: "Contratación / Empleo",
    description: "Ideal para postular a empresas y reclutadores.",
    icon: <Briefcase size={16} className="text-sky-400" />,
    availability_text: "Disponible para contratación inmediata",
    hero_cta_text: "Contactarme",
    contact_title: "¿Conversamos?",
    contact_subtitle:
      "Escríbeme directo por WhatsApp para oportunidades laborales, entrevistas técnicas o desarrollo de software.",
  },
  {
    id: "consulting",
    label: "Soporte TI & Consultoría",
    description: "Enfoque mixto: contratación + auditoría y redes.",
    icon: <Wrench size={16} className="text-emerald-400" />,
    availability_text: "Disponible para contratación & auditoría de TI",
    hero_cta_text: "Contactarme",
    contact_title: "¿Conversamos?",
    contact_subtitle:
      "Escríbeme directo por WhatsApp para oportunidades laborales, infraestructura de redes o soporte TI.",
  },
  {
    id: "freelance",
    label: "Proyectos / Freelance",
    description: "Orientado a clientes que buscan cotizar sistemas.",
    icon: <Code2 size={16} className="text-purple-400" />,
    availability_text: "Disponible para nuevos proyectos",
    hero_cta_text: "Cotizar / Contactar",
    contact_title: "Impulsemos tu idea",
    contact_subtitle:
      "Cuéntame sobre tu proyecto web, sistema empresarial o requerimiento de infraestructura.",
  },
  {
    id: "internship",
    label: "Prácticas / Formación",
    description: "Para prácticas preprofesionales y primer empleo.",
    icon: <GraduationCap size={16} className="text-amber-400" />,
    availability_text: "Abierto a prácticas preprofesionales y proyectos TI",
    hero_cta_text: "Contáctame",
    contact_title: "Conectemos",
    contact_subtitle:
      "Interesado en aportar valor en equipos de desarrollo, soporte técnico y gestión de redes.",
  },
];

export const AvailabilitySettings: React.FC<AvailabilitySettingsProps> = ({
  profile,
  isSaving,
  onSave,
}) => {
  const [formData, setFormData] = useState({
    is_available: profile.is_available ?? true,
    availability_text:
      profile.availability_text || "Disponible para contratación & auditoría de TI",
    hero_cta_text: profile.hero_cta_text || "Contáctame",
    contact_title: profile.contact_title || "¿Hablamos?",
    contact_subtitle:
      profile.contact_subtitle ||
      "Disponible para oportunidades laborales, soporte técnico empresarial y proyectos de desarrollo.",
    impact_metrics: Array.isArray(profile.impact_metrics)
      ? profile.impact_metrics
      : DEFAULT_IMPACT_METRICS,
  });

  useEffect(() => {
    setFormData({
      is_available: profile.is_available ?? true,
      availability_text:
        profile.availability_text || "Disponible para contratación & auditoría de TI",
      hero_cta_text: profile.hero_cta_text || "Contáctame",
      contact_title: profile.contact_title || "¿Hablamos?",
      contact_subtitle:
        profile.contact_subtitle ||
        "Disponible para oportunidades laborales, soporte técnico empresarial y proyectos de desarrollo.",
      impact_metrics: Array.isArray(profile.impact_metrics)
        ? profile.impact_metrics
        : DEFAULT_IMPACT_METRICS,
    });
  }, [profile]);

  const applyPreset = (preset: PresentationPreset) => {
    setFormData((prev) => ({
      ...prev,
      is_available: true,
      availability_text: preset.availability_text,
      hero_cta_text: preset.hero_cta_text,
      contact_title: preset.contact_title,
      contact_subtitle: preset.contact_subtitle,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(formData);
  };

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="bg-slate-900/40 p-5 sm:p-6 rounded-3xl border border-slate-800">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Sparkles size={22} className="text-emerald-400" /> Presentación & Disponibilidad
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Elige cómo se presenta tu portafolio ante reclutadores o clientes y personaliza cada texto sin tocar código.
        </p>
      </div>

      {/* Modos de Presentación Rápida */}
      <div className="p-5 sm:p-6 rounded-3xl bg-slate-900/40 border border-slate-800 space-y-4">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Modos de Presentación Rápida (1 clic)
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Selecciona una plantilla según tu objetivo actual y luego ajústala si deseas.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          {PRESENTATION_PRESETS.map((preset) => {
            const isSelected =
              formData.contact_title === preset.contact_title &&
              formData.hero_cta_text === preset.hero_cta_text;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? "bg-sky-500/10 border-sky-500/50 shadow-sm"
                    : "bg-slate-950/70 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-xs text-white mb-1">
                  {preset.icon}
                  <span>{preset.label}</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {preset.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-5 sm:p-8 rounded-3xl bg-slate-900/40 border border-slate-800 space-y-6"
      >
        {/* Toggle Switch */}
        <div className="flex items-center justify-between gap-4 p-4 bg-slate-950 rounded-2xl border border-slate-800">
          <div>
            <p className="text-sm font-bold text-white">Mostrar Cintillo en la Portada</p>
            <p className="text-xs text-slate-400">
              Si está activado, aparecerá la píldora de disponibilidad arriba de tu nombre.
            </p>
          </div>

          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={formData.is_available}
              onChange={(e) => setFormData({ ...formData, is_available: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
          </label>
        </div>

        {/* Texto del Cintillo */}
        {formData.is_available && (
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Texto del Cintillo de Disponibilidad
            </label>
            <input
              type="text"
              placeholder="Ej. Disponible para contratación inmediata"
              value={formData.availability_text}
              onChange={(e) => setFormData({ ...formData, availability_text: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
            />
          </div>
        )}

        {/* Textos de Llamado a la Acción y Contacto */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Botón Secundario en Portada (Hero)
            </label>
            <input
              type="text"
              placeholder="Ej. Contáctame"
              value={formData.hero_cta_text}
              onChange={(e) => setFormData({ ...formData, hero_cta_text: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Título de la Sección de Contacto
            </label>
            <input
              type="text"
              placeholder="Ej. ¿Hablamos?"
              value={formData.contact_title}
              onChange={(e) => setFormData({ ...formData, contact_title: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Subtítulo de la Sección de Contacto
          </label>
          <textarea
            rows={2}
            placeholder="Describe en qué te pueden contactar..."
            value={formData.contact_subtitle}
            onChange={(e) => setFormData({ ...formData, contact_subtitle: e.target.value })}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none resize-none"
          />
        </div>

        {/* Indicadores / Métricas de Impacto de la Portada */}
        <div className="p-4 sm:p-5 bg-slate-950/60 rounded-2xl border border-slate-800/80 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                <BarChart3 size={15} className="text-sky-400" /> Indicadores de Impacto en Portada
              </h4>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Edita o elimina los números destacados que aparecen debajo de tu presentación (+15, +50, 99.9%, etc.).
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setFormData((prev) => ({
                  ...prev,
                  impact_metrics: [...prev.impact_metrics, { value: "", label: "" }],
                }))
              }
              className="text-xs font-bold text-sky-400 hover:text-sky-300 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/20 px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus size={14} /> Agregar Indicador
            </button>
          </div>

          {formData.impact_metrics.length === 0 ? (
            <p className="text-xs text-slate-500 italic py-2">
              No hay indicadores configurados. La barra de métricas permanecerá oculta en la portada.
            </p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {formData.impact_metrics.map((metric, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 bg-slate-900/60 border border-slate-800 p-3 rounded-xl"
                >
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      placeholder="Valor (Ej. +15 o 99.9%)"
                      value={metric.value}
                      onChange={(e) => {
                        const updated = [...formData.impact_metrics];
                        updated[idx] = { ...updated[idx], value: e.target.value };
                        setFormData({ ...formData, impact_metrics: updated });
                      }}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono font-bold text-sky-400 focus:border-sky-500 outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Descripción (Ej. Proyectos & Redes MikroTik)"
                      value={metric.label}
                      onChange={(e) => {
                        const updated = [...formData.impact_metrics];
                        updated[idx] = { ...updated[idx], label: e.target.value };
                        setFormData({ ...formData, impact_metrics: updated });
                      }}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:border-sky-500 outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        impact_metrics: prev.impact_metrics.filter((_, i) => i !== idx),
                      }))
                    }
                    title="Eliminar indicador"
                    className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Vista previa en vivo */}
        <div className="p-4 sm:p-5 bg-slate-950/80 rounded-2xl border border-slate-800/80 space-y-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Vista Previa Rápida:
          </p>
          {formData.is_available && (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-medium text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{formData.availability_text}</span>
            </div>
          )}
          <div className="pt-1">
            <p className="text-sm font-bold text-white">{formData.contact_title}</p>
            <p className="text-xs text-slate-400">{formData.contact_subtitle}</p>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-800/80">
          <button
            type="submit"
            disabled={isSaving}
            className="w-full sm:w-auto justify-center bg-sky-600 hover:bg-sky-500 text-white font-bold px-8 py-3 rounded-xl text-xs shadow-lg shadow-sky-900/30 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isSaving ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <CheckCircle2 size={16} /> Guardar Presentación
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
