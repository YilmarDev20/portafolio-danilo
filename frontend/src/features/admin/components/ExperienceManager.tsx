import React, { useState } from "react";
import {
  Briefcase,
  Plus,
  Trash2,
  Edit2,
  MapPin,
  X,
  GraduationCap,
  FolderGit2,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import type {
  ExperienceItem,
  ExperienceCreatePayload,
} from "../../portfolio/types/experience.types";

interface ExperienceManagerProps {
  experiences: ExperienceItem[];
  adminKey: string;
  onAdd: (data: ExperienceCreatePayload, adminKey: string) => Promise<boolean>;
  onEdit: (
    id: number,
    data: Partial<ExperienceCreatePayload>,
    adminKey: string
  ) => Promise<boolean>;
  onDelete: (id: number, adminKey: string) => Promise<boolean>;
  onReorder?: (orderedIds: number[], adminKey: string) => Promise<boolean>;
}

export const ExperienceManager: React.FC<ExperienceManagerProps> = ({
  experiences,
  adminKey,
  onAdd,
  onEdit,
  onDelete,
  onReorder,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Form State
  const [role, setRole] = useState("");
  const [organization, setOrganization] = useState("");
  const [period, setPeriod] = useState("");
  const [location, setLocation] = useState("Pisco, Perú");
  const [type, setType] = useState<"work" | "education" | "project">("work");
  const [achievements, setAchievements] = useState<string[]>([""]);
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = () => {
    setRole("");
    setOrganization("");
    setPeriod("");
    setLocation("Pisco, Perú");
    setType("work");
    setAchievements([""]);
    setSkills([]);
    setSkillInput("");
    setEditingId(null);
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: ExperienceItem) => {
    setEditingId(item.id ?? null);
    setRole(item.role);
    setOrganization(item.organization);
    setPeriod(item.period);
    setLocation(item.location || "Pisco, Perú");
    setType(item.type || "work");
    setAchievements(item.achievements && item.achievements.length > 0 ? item.achievements : [""]);
    setSkills(item.skills || []);
    setIsModalOpen(true);
  };

  const handleAddAchievement = () => {
    setAchievements([...achievements, ""]);
  };

  const handleRemoveAchievement = (index: number) => {
    setAchievements(achievements.filter((_, i) => i !== index));
  };

  const handleAchievementChange = (index: number, val: string) => {
    const updated = [...achievements];
    updated[index] = val;
    setAchievements(updated);
  };

  const handleAddSkill = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ("key" in e && e.key !== "Enter") return;
    e.preventDefault();
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput("");
    }
  };

  const handleRemoveSkill = (tag: string) => {
    setSkills(skills.filter((s) => s !== tag));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const filteredAchievements = achievements.filter((a) => a.trim() !== "");

    const payload: ExperienceCreatePayload = {
      role,
      organization,
      period,
      location,
      type,
      achievements: filteredAchievements,
      skills,
    };

    let success = false;
    if (editingId !== null) {
      success = await onEdit(editingId, payload, adminKey);
    } else {
      success = await onAdd(payload, adminKey);
    }

    setIsSubmitting(false);
    if (success) {
      setIsModalOpen(false);
      resetForm();
    }
  };

  const getTypeBadge = (t: "work" | "education" | "project") => {
    switch (t) {
      case "work":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
            <Briefcase size={12} /> Laboral
          </span>
        );
      case "education":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-950 text-purple-300 border border-purple-500/30 flex items-center gap-1">
            <GraduationCap size={12} /> Académica
          </span>
        );
      case "project":
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-950 text-sky-300 border border-sky-500/30 flex items-center gap-1">
            <FolderGit2 size={12} /> Proyecto
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Cabecera de la sección */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/40 p-6 rounded-3xl border border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Briefcase size={22} className="text-sky-400" /> Experiencia & Trayectoria Profesional
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Gestiona los puestos, consultorías y formación que aparecen en la línea de tiempo del portafolio.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="bg-sky-600 hover:bg-sky-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-sky-900/30 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus size={16} /> Agregar Experiencia
        </button>
      </div>

      {/* Listado de Experiencias */}
      <div className="grid gap-4">
        {experiences.map((item, index) => (
          <div
            key={item.id}
            className="p-6 rounded-3xl bg-slate-900/40 border border-slate-800/80 hover:border-slate-700/80 transition-all flex flex-col sm:flex-row justify-between gap-4"
          >
            <div className="space-y-2 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {getTypeBadge(item.type)}
                <span className="text-xs font-mono text-slate-400 bg-slate-950 px-2 py-0.5 rounded-md border border-slate-800">
                  {item.period}
                </span>
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <MapPin size={12} /> {item.location}
                </span>
              </div>

              <h3 className="text-base font-bold text-white">{item.role}</h3>
              <p className="text-xs text-sky-400 font-medium">{item.organization}</p>

              {/* Logros */}
              {item.achievements && item.achievements.length > 0 && (
                <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside pt-1">
                  {item.achievements.slice(0, 3).map((ach, idx) => (
                    <li key={idx} className="line-clamp-2">
                      {ach}
                    </li>
                  ))}
                  {item.achievements.length > 3 && (
                    <li className="text-slate-500 list-none text-[11px]">
                      +{item.achievements.length - 3} logros más...
                    </li>
                  )}
                </ul>
              )}

              {/* Skills */}
              {item.skills && item.skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {item.skills.map((s) => (
                    <span
                      key={s}
                      className="text-[10px] font-medium bg-slate-950 text-slate-300 px-2 py-0.5 rounded-md border border-slate-800"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Acciones */}
            <div className="flex sm:flex-col gap-2 shrink-0 justify-end sm:justify-start">
              {onReorder && (
                <div className="flex sm:flex-row gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => {
                      const ids = experiences.map((e) => e.id).filter((id): id is number => id !== undefined);
                      if (index > 0 && ids.length === experiences.length) {
                        const next = [...ids];
                        [next[index - 1], next[index]] = [next[index], next[index - 1]];
                        onReorder(next, adminKey);
                      }
                    }}
                    className="p-1.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-30 text-slate-300 rounded-lg border border-slate-800 transition-all cursor-pointer"
                    title="Subir posición (mostrar antes)"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    disabled={index === experiences.length - 1}
                    onClick={() => {
                      const ids = experiences.map((e) => e.id).filter((id): id is number => id !== undefined);
                      if (index < experiences.length - 1 && ids.length === experiences.length) {
                        const next = [...ids];
                        [next[index], next[index + 1]] = [next[index + 1], next[index]];
                        onReorder(next, adminKey);
                      }
                    }}
                    className="p-1.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-30 text-slate-300 rounded-lg border border-slate-800 transition-all cursor-pointer"
                    title="Bajar posición (mostrar después)"
                  >
                    <ArrowDown size={14} />
                  </button>
                </div>
              )}
              <button
                onClick={() => handleOpenEdit(item)}
                className="p-2 bg-slate-800 hover:bg-slate-700 text-sky-400 rounded-xl transition-all cursor-pointer"
                title="Editar experiencia"
              >
                <Edit2 size={16} />
              </button>
              <button
                onClick={() => item.id && onDelete(item.id, adminKey)}
                className="p-2 bg-slate-800 hover:bg-red-500/20 text-red-400 rounded-xl transition-all cursor-pointer"
                title="Eliminar experiencia"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal de Agregar / Editar Experiencia */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-3xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl text-slate-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Briefcase size={20} className="text-sky-400" />
                {editingId !== null ? "Editar Experiencia" : "Nueva Experiencia"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Cargo / Título del Rol
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Especialista en Redes MikroTik"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Empresa / Organización
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Servicios TI Corporativos"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Período
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. 2023 — Presente"
                    value={period}
                    onChange={(e) => setPeriod(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Ubicación
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Pisco, Perú"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Tipo de Experiencia
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
                  >
                    <option value="work">Laboral / Profesional</option>
                    <option value="project">Proyecto Destacado / Consultoría</option>
                    <option value="education">Académica / Formación</option>
                  </select>
                </div>
              </div>

              {/* Logros Viñeta por Viñeta */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Funciones & Logros Clave (Viñetas)
                  </label>
                  <button
                    type="button"
                    onClick={handleAddAchievement}
                    className="text-xs text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus size={14} /> Agregar viñeta
                  </button>
                </div>

                {achievements.map((ach, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 font-mono">•</span>
                    <input
                      type="text"
                      placeholder="Describe un impacto real o logro alcanzado..."
                      value={ach}
                      onChange={(e) => handleAchievementChange(idx, e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-sky-500 outline-none"
                    />
                    {achievements.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveAchievement(idx)}
                        className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Tags de Tecnologías */}
              <div className="space-y-2 pt-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Tecnologías & Herramientas Aplicadas
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Ej. MikroTik, VLANs, Python..."
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={handleAddSkill}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-sky-500 outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddSkill}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Añadir
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {skills.map((s) => (
                    <span
                      key={s}
                      className="text-xs bg-sky-950/60 text-sky-300 border border-sky-500/30 px-2.5 py-1 rounded-lg flex items-center gap-1.5"
                    >
                      {s}
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(s)}
                        className="text-sky-400 hover:text-white"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-sky-900/30 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? "Guardando..." : "Guardar Experiencia"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
