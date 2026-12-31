import React, { useState, useEffect, useRef } from "react";
import {
  FileText,
  Upload,
  ExternalLink,
  CheckCircle2,
  Clock,
  Sparkles,
  Eye,
  FileCheck,
  Languages,
  GraduationCap,
  Briefcase,
  Plus,
  Trash2,
  Layers,
  Edit2,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { toast } from "sonner";
import { cvService } from "../../portfolio/services/cvService";
import type { Profile, ProfileUpdatePayload } from "../../profile/types/profile.types";
import type { CVDigital, CVLanguage, CVEducation, CVThemeKey } from "../../portfolio/types/cv.types";
import { CV_THEMES } from "../../portfolio/utils/cvThemes";

interface CVManagerProps {
  profile: Profile;
  adminKey: string;
  isSaving: boolean;
  onSaveProfile: (data: ProfileUpdatePayload) => Promise<boolean>;
  onOpenPreviewCV: () => void;
}

export const CVManager: React.FC<CVManagerProps> = ({
  profile,
  adminKey,
  isSaving,
  onSaveProfile,
  onOpenPreviewCV,
}) => {
  const [activeTab, setActiveTab] = useState<"file" | "digital">("digital");
  const [cvUrl, setCvUrl] = useState(profile.cv_url || "");
  const [cvUpdatedAt, setCvUpdatedAt] = useState(profile.cv_updated_at || "Actualizado 2026");
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Digital ATS state
  const [digitalData, setDigitalData] = useState<CVDigital>({
    summary:
      profile.bio ||
      "Especializado en infraestructura de redes (MikroTik, cableado estructurado), soporte técnico empresarial y desarrollo de software escalable. Residiendo en Pisco, Perú.",
    languages: [
      { language: "Español", level: "Nativo" },
      { language: "Inglés", level: "Técnico B1 (Lectura de documentación & soporte)" },
    ],
    education: [
      {
        degree: "Ingeniería de Sistemas e Informática",
        institution: "Universidad Tecnológica del Perú (UTP)",
        period: "En formación avanzada (2021 — Presente)",
        location: "Pisco / Ica, Perú",
      },
    ],
    core_competencies: [
      "MikroTik RouterOS & WinBox",
      "FastAPI & Python",
      "React 19 & TypeScript",
      "PostgreSQL & Supabase",
      "Cableado Estructurado Cat6",
      "Soporte TI & Servidores",
    ],
    use_portfolio_experiences: true,
    cv_theme: "navy",
  });

  // Inputs para agregar nuevos elementos
  const [newLangName, setNewLangName] = useState("");
  const [newLangLevel, setNewLangLevel] = useState("Intermedio B1");
  const [newDegree, setNewDegree] = useState("");
  const [newInstitution, setNewInstitution] = useState("");
  const [newEduPeriod, setNewEduPeriod] = useState("");
  const [newEduLocation, setNewEduLocation] = useState("Pisco, Perú");
  const [isAddingEdu, setIsAddingEdu] = useState(false);
  const [editingEduIndex, setEditingEduIndex] = useState<number | null>(null);
  const [competencyInput, setCompetencyInput] = useState("");
  const [savingDigital, setSavingDigital] = useState(false);

  // Cargar digital CV del backend
  useEffect(() => {
    cvService
      .getDigitalCV()
      .then((data) => {
        if (data) {
          setDigitalData({
            summary: data.summary ?? "",
            languages: data.languages && data.languages.length > 0 ? data.languages : [
              { language: "Español", level: "Nativo" },
              { language: "Inglés", level: "Técnico B1 (Lectura técnica & desarrollo)" },
            ],
            education: data.education && data.education.length > 0 ? data.education : [
              {
                degree: "Ingeniería de Sistemas e Informática",
                institution: "Universidad Tecnológica del Perú (UTP)",
                period: "En formación avanzada (2021 — Presente)",
                location: "Pisco / Ica, Perú",
              },
            ],
            core_competencies: data.core_competencies || [],
            use_portfolio_experiences: data.use_portfolio_experiences ?? true,
            cv_theme: (data.cv_theme as CVThemeKey) || "navy",
          });
        }
      })
      .catch((err) => console.warn("Usando CV digital local", err));
  }, [profile.bio]);

  // Manejo de PDF Upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Por favor selecciona un archivo en formato PDF (.pdf).");
      return;
    }

    setIsUploading(true);
    try {
      const res = await cvService.uploadCVFile(file, adminKey);
      setCvUrl(res.relative_url);
      await onSaveProfile({ cv_url: res.relative_url, cv_updated_at: cvUpdatedAt });
      toast.success("¡Archivo PDF subido y guardado exitosamente!");
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Error al subir el archivo PDF.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveFileSettings = async () => {
    await onSaveProfile({
      cv_url: cvUrl,
      cv_updated_at: cvUpdatedAt,
    });
  };

  const handleSaveDigital = async () => {
    setSavingDigital(true);
    try {
      await cvService.updateDigitalCV(digitalData, adminKey);
      toast.success("¡Contenido del CV ATS actualizado exitosamente!");
    } catch (err: any) {
      toast.error("Error al actualizar CV digital.");
    } finally {
      setSavingDigital(false);
    }
  };

  // Idiomas
  const handleAddLanguage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLangName.trim()) return;
    const item: CVLanguage = {
      language: newLangName.trim(),
      level: newLangLevel.trim() || "Intermedio",
    };
    setDigitalData({
      ...digitalData,
      languages: [...(digitalData.languages || []), item],
    });
    setNewLangName("");
  };

  const handleRemoveLanguage = (index: number) => {
    setDigitalData({
      ...digitalData,
      languages: (digitalData.languages || []).filter((_, i) => i !== index),
    });
  };

  // Educación
  const handleAddEducation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDegree.trim() || !newInstitution.trim()) return;
    const edu: CVEducation = {
      degree: newDegree.trim(),
      institution: newInstitution.trim(),
      period: newEduPeriod.trim() || "En curso",
      location: newEduLocation.trim() || "Pisco, Perú",
    };
    const currentList = [...(digitalData.education || [])];
    if (editingEduIndex !== null) {
      currentList[editingEduIndex] = edu;
    } else {
      currentList.push(edu);
    }
    setDigitalData({
      ...digitalData,
      education: currentList,
    });
    setNewDegree("");
    setNewInstitution("");
    setNewEduPeriod("");
    setNewEduLocation("Pisco, Perú");
    setEditingEduIndex(null);
    setIsAddingEdu(false);
  };

  const handleStartEditEducation = (index: number) => {
    const target = (digitalData.education || [])[index];
    if (!target) return;
    setEditingEduIndex(index);
    setNewDegree(target.degree || "");
    setNewInstitution(target.institution || "");
    setNewEduPeriod(target.period || "");
    setNewEduLocation(target.location || "Pisco, Perú");
    setIsAddingEdu(true);
  };

  const handleMoveEducation = (index: number, direction: -1 | 1) => {
    const list = [...(digitalData.education || [])];
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    [list[index], list[targetIdx]] = [list[targetIdx], list[index]];
    setDigitalData({ ...digitalData, education: list });
  };

  const handleRemoveEducation = (index: number) => {
    if (editingEduIndex === index) {
      setEditingEduIndex(null);
      setIsAddingEdu(false);
    }
    setDigitalData({
      ...digitalData,
      education: (digitalData.education || []).filter((_, i) => i !== index),
    });
  };

  // Competencias
  const handleAddCompetency = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ("key" in e && e.key !== "Enter") return;
    e.preventDefault();
    if (
      competencyInput.trim() &&
      !digitalData.core_competencies?.includes(competencyInput.trim())
    ) {
      setDigitalData({
        ...digitalData,
        core_competencies: [
          ...(digitalData.core_competencies || []),
          competencyInput.trim(),
        ],
      });
      setCompetencyInput("");
    }
  };

  const handleRemoveCompetency = (comp: string) => {
    setDigitalData({
      ...digitalData,
      core_competencies: (digitalData.core_competencies || []).filter((c) => c !== comp),
    });
  };

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/40 p-6 rounded-3xl border border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FileText size={22} className="text-sky-400" /> Centro de Curriculum Vitae (CV)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Gestiona la versión en PDF descargable y el formato ATS digitalizado sin información quemada.
          </p>
        </div>

        <button
          onClick={onOpenPreviewCV}
          className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-sky-400 hover:text-white font-bold rounded-xl text-xs flex items-center gap-2 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Eye size={16} /> Previsualizar CV Online
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800 gap-4">
        <button
          onClick={() => setActiveTab("digital")}
          className={`pb-3 text-xs font-bold transition-all border-b-2 cursor-pointer flex items-center gap-1.5 ${
            activeTab === "digital"
              ? "border-sky-500 text-sky-400"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          <Sparkles size={14} /> 1. Digitalizador ATS (Formato Online 100% Dinámico)
        </button>

        <button
          onClick={() => setActiveTab("file")}
          className={`pb-3 text-xs font-bold transition-all border-b-2 cursor-pointer flex items-center gap-1.5 ${
            activeTab === "file"
              ? "border-sky-500 text-sky-400"
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          <Upload size={14} /> 2. Archivo PDF (Subida Directa / Enlace)
        </button>
      </div>

      {/* TAB 1: Digitalizador ATS Dinámico */}
      {activeTab === "digital" && (
        <div className="space-y-6 text-slate-200">
          
          {/* Card: Sincronización de Experiencias */}
          <div className="p-6 rounded-3xl bg-slate-900/40 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Briefcase size={16} className="text-emerald-400" /> Sincronización de Experiencia & Trayectoria
                </h3>
                <p className="text-xs text-slate-400">
                  Muestra en el CV las mismas experiencias laborales, consultorías y proyectos que registraste en la sección <strong>"Experiencia & Trayectoria"</strong> del menú lateral.
                </p>
              </div>

              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/30 shrink-0">
                ✓ Sincronizado
              </span>
            </div>
          </div>

          {/* Card: Resumen del Perfil */}
          <div className="p-6 rounded-3xl bg-slate-900/40 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles size={16} className="text-sky-400" /> Resumen del Perfil Profesional (ATS Summary)
            </h3>
            <textarea
              rows={4}
              value={digitalData.summary || ""}
              onChange={(e) => setDigitalData({ ...digitalData, summary: e.target.value })}
              placeholder="Si escribes aquí, este resumen aparecerá SOLO en tu CV (sin cambiar tu portada). Si lo dejas vacío, el CV usará tu Biografía de la Portada."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none leading-relaxed"
            />
          </div>

          {/* Card: Paleta de Colores del CV ATS */}
          <div className="p-6 rounded-3xl bg-slate-900/40 border border-slate-800 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Paleta de Colores del CV (Vista Previa, Impresión y PDF ATS)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Elige el estilo visual de tu currículum manteniendo el formato ATS de 1 columna.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {Object.values(CV_THEMES).map((t) => {
                const active = (digitalData.cv_theme || "navy") === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setDigitalData({ ...digitalData, cv_theme: t.key })}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      active
                        ? "bg-slate-900 border-sky-500 shadow-sm"
                        : "bg-slate-950 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/20 shrink-0"
                        style={{ backgroundColor: t.primaryHex }}
                      />
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/20 shrink-0"
                        style={{ backgroundColor: t.accentHex }}
                      />
                    </div>
                    <p className="text-xs font-bold text-white">{t.label}</p>
                    <p className="text-[10px] text-slate-400 line-clamp-1">{t.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Card: Idiomas / Lenguajes (NUEVO REQUERIMIENTO) */}
          <div className="p-6 rounded-3xl bg-slate-900/40 border border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Languages size={18} className="text-emerald-400" /> Idiomas / Lenguajes
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Agrega los idiomas que dominas y tu nivel de competencia para reclutadores nacionales e internacionales.
                </p>
              </div>
            </div>

            {/* Listado de Idiomas actuales */}
            <div className="grid sm:grid-cols-2 gap-3">
              {digitalData.languages?.map((lang, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800/80 flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-bold text-white flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      {lang.language}
                    </p>
                    <p className="text-[11px] text-sky-400 mt-0.5">{lang.level}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveLanguage(idx)}
                    className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg"
                    title="Eliminar idioma"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            {/* Formulario rápido para añadir idioma */}
            <form
              onSubmit={handleAddLanguage}
              className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 flex flex-col sm:flex-row gap-3 items-end"
            >
              <div className="space-y-1 flex-1 w-full">
                <label className="text-[11px] font-semibold text-slate-400 uppercase">
                  Idioma
                </label>
                <input
                  type="text"
                  placeholder="Ej. Español, Inglés, Portugués..."
                  value={newLangName}
                  onChange={(e) => setNewLangName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-sky-500 outline-none"
                />
              </div>

              <div className="space-y-1 flex-1 w-full">
                <label className="text-[11px] font-semibold text-slate-400 uppercase">
                  Nivel de Competencia
                </label>
                <select
                  value={newLangLevel}
                  onChange={(e) => setNewLangLevel(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-sky-500 outline-none"
                >
                  <option value="Nativo">Nativo / Materno</option>
                  <option value="Técnico B1 (Lectura técnica & docs)">Técnico B1 (Lectura de documentación & soporte)</option>
                  <option value="Intermedio B2 (Conversacional)">Intermedio B2 (Conversacional)</option>
                  <option value="Avanzado C1 (Fluido)">Avanzado C1 (Fluido profesional)</option>
                  <option value="Básico A2">Básico A2</option>
                </select>
              </div>

              <button
                type="submit"
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-sky-400 hover:text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
              >
                <Plus size={14} /> Añadir Idioma
              </button>
            </form>
          </div>

          {/* Card: Educación & Formación Superior */}
          <div className="p-6 rounded-3xl bg-slate-900/40 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <GraduationCap size={18} className="text-purple-400" /> Educación & Formación Superior
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Estudios universitarios, técnicos y especializaciones.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setEditingEduIndex(null);
                  setNewDegree("");
                  setNewInstitution("");
                  setNewEduPeriod("");
                  setNewEduLocation("Pisco, Perú");
                  setIsAddingEdu(!isAddingEdu);
                }}
                className="text-xs text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Plus size={14} /> Nueva Formación
              </button>
            </div>

            <div className="space-y-3">
              {digitalData.education?.map((edu, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-950 border border-slate-800/80 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-white">{edu.degree}</h4>
                    <p className="text-xs text-slate-400 font-medium">{edu.institution}</p>
                    <div className="flex items-center gap-3 text-[11px] text-slate-500 font-mono pt-1">
                      <span>{edu.period}</span>
                      <span>•</span>
                      <span>{edu.location}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveEducation(idx, -1)}
                      className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 rounded-lg hover:bg-slate-800 cursor-pointer"
                      title="Subir (mostrar antes)"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === (digitalData.education?.length || 0) - 1}
                      onClick={() => handleMoveEducation(idx, 1)}
                      className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 rounded-lg hover:bg-slate-800 cursor-pointer"
                      title="Bajar (mostrar después)"
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartEditEducation(idx)}
                      className="p-1.5 text-slate-400 hover:text-sky-400 rounded-lg hover:bg-slate-800 cursor-pointer"
                      title="Editar formación"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveEducation(idx)}
                      className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg hover:bg-slate-800 cursor-pointer"
                      title="Eliminar"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {isAddingEdu && (
              <form
                onSubmit={handleAddEducation}
                className="p-4 rounded-2xl bg-slate-950/80 border border-sky-500/30 space-y-3 animate-in fade-in duration-200"
              >
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Grado / Carrera (Ej. Ingeniería de Sistemas e Informática)"
                    value={newDegree}
                    onChange={(e) => setNewDegree(e.target.value)}
                    className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-sky-500 outline-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Universidad / Instituto"
                    value={newInstitution}
                    onChange={(e) => setNewInstitution(e.target.value)}
                    className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-sky-500 outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Periodo (Ej. 2021 — Presente)"
                    value={newEduPeriod}
                    onChange={(e) => setNewEduPeriod(e.target.value)}
                    className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-sky-500 outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Ubicación (Ej. Pisco / Ica, Perú)"
                    value={newEduLocation}
                    onChange={(e) => setNewEduLocation(e.target.value)}
                    className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-sky-500 outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingEdu(false);
                      setEditingEduIndex(null);
                    }}
                    className="px-3 py-1.5 bg-slate-800 text-slate-400 rounded-xl text-xs cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-xs cursor-pointer"
                  >
                    {editingEduIndex !== null ? "Actualizar Formación" : "Guardar Formación"}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Card: Competencias Clave */}
          <div className="p-6 rounded-3xl bg-slate-900/40 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers size={18} className="text-sky-400" /> Competencias & Habilidades Clave Destacadas
            </h3>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ej. MikroTik RouterOS, FastAPI, Redes Cisco..."
                value={competencyInput}
                onChange={(e) => setCompetencyInput(e.target.value)}
                onKeyDown={handleAddCompetency}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-sky-500 outline-none"
              />
              <button
                type="button"
                onClick={handleAddCompetency}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                Añadir
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {digitalData.core_competencies?.map((comp) => (
                <span
                  key={comp}
                  className="text-xs bg-slate-950 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 rounded-lg flex items-center gap-1.5"
                >
                  {comp}
                  <button
                    type="button"
                    onClick={() => handleRemoveCompetency(comp)}
                    className="text-emerald-400 hover:text-white font-bold ml-1"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Botones de Acción */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenPreviewCV}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-sky-400 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Eye size={14} /> Ver en Modal ATS
            </button>

            <button
              type="button"
              onClick={handleSaveDigital}
              disabled={savingDigital}
              className="px-6 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-sky-900/30 cursor-pointer disabled:opacity-50"
            >
              {savingDigital ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <CheckCircle2 size={16} /> Guardar CV Digital ATS
                </>
              )}
            </button>
          </div>

        </div>
      )}

      {/* TAB 2: Archivo PDF (Subida / Enlace) */}
      {activeTab === "file" && (
        <div className="space-y-6">
          {/* Zona de Subida Directa */}
          <div className="p-8 rounded-3xl bg-slate-900/40 border-2 border-dashed border-slate-800 hover:border-sky-500/50 transition-all text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
              <Upload size={24} />
            </div>

            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white">Subir tu archivo PDF directamente</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Selecciona el PDF de tu CV desde tu computadora. El sistema lo guardará de inmediato en el servidor y actualizará los botones de descarga.
              </p>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".pdf,application/pdf"
              className="hidden"
            />

            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="px-6 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-sky-900/30 transition-all cursor-pointer disabled:opacity-50"
              >
                {isUploading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Subiendo PDF...
                  </>
                ) : (
                  <>
                    <FileCheck size={16} /> Seleccionar PDF de mi equipo
                  </>
                )}
              </button>
            </div>
          </div>

          {/* O bien, Enlace Externo */}
          <div className="p-6 rounded-3xl bg-slate-900/40 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileText size={16} className="text-sky-400" /> O utiliza un enlace externo
            </h3>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  URL del PDF
                </label>
                <input
                  type="text"
                  placeholder="https://drive.google.com/... o /static/cv/Danilo_Mendoza_CV.pdf"
                  value={cvUrl}
                  onChange={(e) => setCvUrl(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Clock size={14} className="text-amber-400" /> Etiqueta de Última Actualización
                </label>
                <input
                  type="text"
                  placeholder="Ej. Actualizado: Marzo 2026"
                  value={cvUpdatedAt}
                  onChange={(e) => setCvUpdatedAt(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
                />
              </div>

              <div className="flex items-end gap-3">
                {cvUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      const full = cvUrl.startsWith("http") ? cvUrl : `http://127.0.0.1:8000${cvUrl}`;
                      window.open(full, "_blank");
                    }}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-sky-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <ExternalLink size={14} /> Probar / Ver PDF
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleSaveFileSettings}
                  disabled={isSaving}
                  className="px-6 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-sky-900/30 transition-all cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 size={16} /> Guardar Configuración
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
