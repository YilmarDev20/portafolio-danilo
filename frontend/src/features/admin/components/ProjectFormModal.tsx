import React, { useState, useEffect } from "react";
import {
  X, Plus, Trash2, Image, Video, Github, ExternalLink,
  Layers, Tag, FileText, CheckCircle2, Eye, Sparkles, ArrowLeft
} from "lucide-react";
import type { Project, ProjectLinkItem } from "../../portfolio/types/portafolio-type";
import type { ProjectFormData } from "../types/admin.types";
import { ImageUploader } from "./ImageUploader";

interface ProjectFormModalProps {
  isOpen: boolean;
  editingProject?: Project | null;
  isSubmitting: boolean;
  adminKey?: string;
  inline?: boolean;
  onSave: (data: ProjectFormData, id?: number) => Promise<boolean>;
  onClose: () => void;
}

const DEFAULT_CATEGORIES = [
  "Desarrollo Fullstack",
  "Soporte TI & Hardware",
  "Redes & Telecomunicaciones",
  "Servidores & Linux",
  "Base de Datos & Cloud",
];

const INITIAL_FORM: ProjectFormData = {
  title: "",
  description: "",
  category: "Desarrollo Fullstack",
  tech_used: [],
  image_url: "",
  gallery_urls: [""],
  video_url: "",
  project_url: "",
  github_url: "",
  demo_links: [],
  github_links: [],
  video_links: [],
  show_in_cv: false,
  challenge: "",
  solution: "",
  results: "",
  technical_summary: "",
  client_or_context: "",
};

export const ProjectFormModal: React.FC<ProjectFormModalProps> = ({
  isOpen,
  editingProject,
  isSubmitting,
  adminKey = "",
  inline = false,
  onSave,
  onClose,
}) => {
  const [formData, setFormData] = useState<ProjectFormData>(INITIAL_FORM);
  const [techInput, setTechInput] = useState("");

  useEffect(() => {
    if (editingProject) {
      setFormData({
        title: editingProject.title || "",
        description: editingProject.description || "",
        category: editingProject.category || "Desarrollo Fullstack",
        tech_used: editingProject.tech_used || [],
        image_url: editingProject.image_url || "",
        gallery_urls:
          editingProject.gallery_urls && editingProject.gallery_urls.length > 0
            ? [...editingProject.gallery_urls]
            : [""],
        video_url: editingProject.video_url || "",
        project_url: editingProject.project_url || "",
        github_url: editingProject.github_url || "",
        demo_links:
          editingProject.demo_links && editingProject.demo_links.length > 0
            ? editingProject.demo_links
            : editingProject.project_url
              ? [{ label: "", url: editingProject.project_url }]
              : [],
        github_links:
          editingProject.github_links && editingProject.github_links.length > 0
            ? editingProject.github_links
            : editingProject.github_url
              ? [{ label: "", url: editingProject.github_url }]
              : [],
        video_links:
          editingProject.video_links && editingProject.video_links.length > 0
            ? editingProject.video_links
            : editingProject.video_url
              ? [{ label: "", url: editingProject.video_url }]
              : [],
        show_in_cv: editingProject.show_in_cv ?? false,
        challenge: editingProject.challenge || "",
        solution: editingProject.solution || "",
        results: editingProject.results || "",
        technical_summary: editingProject.technical_summary || "",
        client_or_context: editingProject.client_or_context || "",
      });
    } else {
      setFormData(INITIAL_FORM);
    }
    setTechInput("");
  }, [editingProject, isOpen]);

  if (!isOpen) return null;

  // Manejo de tecnologías (chips)
  const handleAddTech = () => {
    const trimmed = techInput.trim();
    if (trimmed && !formData.tech_used.includes(trimmed)) {
      setFormData({ ...formData, tech_used: [...formData.tech_used, trimmed] });
      setTechInput("");
    }
  };

  const handleKeyDownTech = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      handleAddTech();
    }
  };

  const handleRemoveTech = (tech: string) => {
    setFormData({
      ...formData,
      tech_used: formData.tech_used.filter((t) => t !== tech),
    });
  };

  // Manejo de la galería de imágenes
  const handleGalleryChange = (index: number, value: string) => {
    const updated = [...formData.gallery_urls];
    updated[index] = value;
    setFormData({ ...formData, gallery_urls: updated });
  };

  const handleAddGalleryField = () => {
    if (formData.gallery_urls.length < 8) {
      setFormData({ ...formData, gallery_urls: [...formData.gallery_urls, ""] });
    }
  };

  const handleRemoveGalleryField = (index: number) => {
    const updated = formData.gallery_urls.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      gallery_urls: updated.length > 0 ? updated : [""],
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await onSave(formData, editingProject?.id);
    if (success) {
      onClose();
    }
  };

  return (
    <div
      className={
        inline
          ? "w-full animate-in fade-in duration-200"
          : "fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-8"
      }
    >
      {/* Backdrop (solo en modo modal) */}
      {!inline && (
        <div className="absolute inset-0 bg-black/85 backdrop-blur-md" onClick={onClose} />
      )}

      {/* Contenedor Principal */}
      <div
        className={
          inline
            ? "bg-slate-900/40 border border-slate-800 w-full rounded-3xl shadow-xl flex flex-col overflow-hidden"
            : "relative bg-slate-900 border border-slate-800 w-full max-w-4xl max-h-[92vh] rounded-3xl shadow-2xl flex flex-col z-10 overflow-hidden animate-in zoom-in-95 duration-200"
        }
      >
        
        {/* Header */}
        <div
          className={`px-6 py-5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 ${
            inline ? "bg-slate-900/60" : "bg-slate-900/80 backdrop-blur-sm sticky top-0 z-20"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
              <Sparkles size={22} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">
                {editingProject ? "Editar Proyecto" : "Publicar Nuevo Proyecto"}
              </h2>
              <p className="text-xs text-slate-400">
                {editingProject
                  ? "Actualiza la información técnica y recursos multimedia"
                  : "Completa los datos del proyecto y agrega múltiples fotos o video"}
              </p>
            </div>
          </div>

          {inline ? (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl border border-slate-700 transition-colors flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft size={15} /> Volver a Proyectos
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className={`p-6 space-y-6 flex-1 text-slate-200 ${inline ? "" : "overflow-y-auto"}`}
        >
          
          {/* Título y Categoría */}
          <div className="grid md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <FileText size={14} className="text-sky-400" /> Título del Proyecto *
              </label>
              <input
                type="text"
                required
                placeholder="Ej. Configuración de Red MikroTik con VLANs"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:border-sky-500 outline-none transition-all text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Tag size={14} className="text-sky-400" /> Categoría *
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  list="category-options"
                  placeholder="Selecciona o escribe una categoría"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:border-sky-500 outline-none transition-all text-sm"
                />
                <datalist id="category-options">
                  {DEFAULT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              </div>
            </div>
          </div>

          {/* 1. Introducción / Resumen General (Portada) */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <FileText size={14} className="text-sky-400" /> 1. Introducción / Resumen General (Debajo del Título) *
            </label>
            <textarea
              required
              rows={3}
              placeholder="Resumen breve que aparece en la tarjeta del portafolio y debajo del título principal del proyecto..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:border-sky-500 outline-none transition-all resize-y text-sm leading-relaxed"
            />
          </div>

          {/* 2 al 5: Detalles del Caso de Estudio en orden exacto de visualización */}
          <div className="p-5 rounded-2xl bg-slate-950/50 border border-slate-800/80 space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-sky-400">
                Párrafos del Caso de Estudio (En el mismo orden que los ve el visitante)
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Todos estos bloques son opcionales: si dejas alguno en blanco, no se mostrará en la vista pública.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Cliente / Contexto / Año (Etiqueta superior - Opcional)
              </label>
              <input
                type="text"
                placeholder="Ej. Zarely Moda & Accesorios • Producción 2026"
                value={formData.client_or_context || ""}
                onChange={(e) => setFormData({ ...formData, client_or_context: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 focus:border-sky-500 outline-none transition-all text-sm"
              />
            </div>

            <div className="grid lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  2. El Desafío / Situación (Opcional)
                </label>
                <textarea
                  rows={4}
                  placeholder="Ej. Control manual de inventario y demoras en el cierre de caja entre sucursales..."
                  value={formData.challenge || ""}
                  onChange={(e) => setFormData({ ...formData, challenge: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 focus:border-sky-500 outline-none transition-all resize-y text-xs leading-relaxed"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  3. Solución e Implementación (Opcional)
                </label>
                <textarea
                  rows={4}
                  placeholder="Ej. Arquitectura desacoplada en 3 capas con backend transaccional, POS y storefront..."
                  value={formData.solution || ""}
                  onChange={(e) => setFormData({ ...formData, solution: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 focus:border-sky-500 outline-none transition-all resize-y text-xs leading-relaxed"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  4. Impacto & Resultados (Opcional)
                </label>
                <textarea
                  rows={4}
                  placeholder="Ej. Inventario sincronizado en tiempo real y reducción del 40% en tiempos de atención..."
                  value={formData.results || ""}
                  onChange={(e) => setFormData({ ...formData, results: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 focus:border-sky-500 outline-none transition-all resize-y text-xs leading-relaxed"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                5. Resumen de Entrega Técnica / Arquitectura (Opcional)
              </label>
              <textarea
                rows={3}
                placeholder="Ej. API REST documentada, base de datos PostgreSQL y despliegue en contenedores Docker..."
                value={formData.technical_summary || ""}
                onChange={(e) => setFormData({ ...formData, technical_summary: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 focus:border-sky-500 outline-none transition-all resize-y text-xs leading-relaxed"
              />
            </div>
          </div>

          {/* Stack Tecnológico (Chips dinámicos) */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Layers size={14} className="text-sky-400" /> Tecnologías / Herramientas utilizadas
            </label>
            
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Escribe una tecnología (ej. MikroTik, FastAPI, Docker) y presiona Enter"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                onKeyDown={handleKeyDownTech}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white placeholder:text-slate-600 focus:border-sky-500 outline-none transition-all text-sm"
              />
              <button
                type="button"
                onClick={handleAddTech}
                className="bg-slate-800 hover:bg-sky-600 hover:text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-all flex items-center gap-1.5"
              >
                <Plus size={16} /> Añadir
              </button>
            </div>

            {/* Chips de tecnologías seleccionadas */}
            <div className="flex flex-wrap gap-2 pt-2 min-h-[36px]">
              {formData.tech_used.map((tech) => (
                <span
                  key={tech}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-sky-950/40 border border-sky-500/30 text-sky-300 rounded-lg text-xs font-medium"
                >
                  {tech}
                  <button
                    type="button"
                    onClick={() => handleRemoveTech(tech)}
                    className="hover:text-red-400 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
              {formData.tech_used.length === 0 && (
                <span className="text-xs text-slate-500 italic">
                  Aún no has añadido tecnologías a este proyecto.
                </span>
              )}
            </div>
          </div>

          {/* Imagen Principal (Portada) */}
          <div className="space-y-3 bg-slate-950/40 p-4 rounded-2xl border border-slate-800/80">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Image size={14} className="text-sky-400" /> Imagen Principal (Portada)
            </label>
            <ImageUploader
              value={formData.image_url}
              onChange={(url) => setFormData({ ...formData, image_url: url })}
              adminKey={adminKey || sessionStorage.getItem("danilo_admin_auth_key") || ""}
              folder="projects"
              placeholder="https://... o sube la portada del proyecto"
              previewClassName="w-24 h-16"
            />
          </div>

          {/* Galería Multimedia (3 a 4 imágenes) */}
          <div className="space-y-3 bg-slate-950/40 p-4 rounded-2xl border border-slate-800/80">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Eye size={14} className="text-sky-400" /> Galería de Fotos Adicionales (Antes/Después, Racks, Mantenimiento)
              </label>
              <button
                type="button"
                onClick={handleAddGalleryField}
                className="text-xs font-bold text-sky-400 hover:text-sky-300 flex items-center gap-1"
              >
                <Plus size={14} /> Añadir foto
              </button>
            </div>

            <div className="space-y-3">
              {formData.gallery_urls.map((url, idx) => (
                <div key={idx} className="flex gap-2 items-center">
                  <div className="flex-1">
                    <ImageUploader
                      value={url}
                      onChange={(newUrl) => handleGalleryChange(idx, newUrl)}
                      adminKey={adminKey || sessionStorage.getItem("danilo_admin_auth_key") || ""}
                      folder="projects"
                      placeholder={`URL o subida de foto ${idx + 1}`}
                      previewClassName="w-14 h-10"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveGalleryField(idx)}
                    className="p-2 text-slate-500 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors shrink-0"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Múltiples Videos, Repositorios GitHub y Demos en Vivo (con nombre de botón opcional) */}
          <div className="space-y-4">
            {(
              [
                {
                  key: "demo_links" as const,
                  title: "Demos en Vivo / Enlaces Web",
                  icon: <ExternalLink size={14} className="text-sky-400" />,
                  addLabel: "Añadir Demo",
                  labelPh: "Nombre del botón (Ej. Tienda Web / Sistema POS)",
                  urlPh: "https://mi-proyecto.com",
                },
                {
                  key: "github_links" as const,
                  title: "Repositorios GitHub",
                  icon: <Github size={14} className="text-sky-400" />,
                  addLabel: "Añadir Repo",
                  labelPh: "Nombre del botón (Ej. Repo Backend / Frontend)",
                  urlPh: "https://github.com/usuario/repo",
                },
                {
                  key: "video_links" as const,
                  title: "Videos Demo (YouTube / Loom)",
                  icon: <Video size={14} className="text-sky-400" />,
                  addLabel: "Añadir Video",
                  labelPh: "Título del video (Ej. Demo Instalación / Flujo POS)",
                  urlPh: "https://youtube.com/watch?v=...",
                },
              ] as const
            ).map((group) => {
              const list: ProjectLinkItem[] = formData[group.key] || [];
              return (
                <div
                  key={group.key}
                  className="p-4 rounded-2xl bg-slate-950/50 border border-slate-800/80 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                      {group.icon} {group.title}
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          [group.key]: [...(prev[group.key] || []), { label: "", url: "" }],
                        }))
                      }
                      className="text-xs text-sky-400 hover:text-sky-300 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus size={14} /> {group.addLabel}
                    </button>
                  </div>

                  {list.length === 0 ? (
                    <p className="text-[11px] text-slate-500 italic">
                      Sin enlaces agregados. Haz clic en "{group.addLabel}" si deseas incluir uno o más.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {list.map((item, idx) => (
                        <div key={idx} className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                          <input
                            type="text"
                            placeholder={group.labelPh}
                            value={item.label}
                            onChange={(e) => {
                              const next = [...list];
                              next[idx] = { ...next[idx], label: e.target.value };
                              setFormData({ ...formData, [group.key]: next });
                            }}
                            className="sm:w-64 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-slate-600 focus:border-sky-500 outline-none"
                          />
                          <input
                            type="url"
                            placeholder={group.urlPh}
                            value={item.url}
                            onChange={(e) => {
                              const next = [...list];
                              next[idx] = { ...next[idx], url: e.target.value };
                              setFormData({ ...formData, [group.key]: next });
                            }}
                            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-slate-600 focus:border-sky-500 outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setFormData({
                                ...formData,
                                [group.key]: list.filter((_, i) => i !== idx),
                              })
                            }
                            title="Eliminar enlace"
                            className="p-2 text-slate-500 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors self-end sm:self-center cursor-pointer"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Opción para mostrar en el CV ATS */}
          <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-slate-950/70 border border-slate-800">
            <div>
              <p className="text-xs font-bold text-slate-200 flex items-center gap-2">
                <FileText size={14} className="text-sky-400" /> Mostrar este proyecto en el CV ATS (Opcional)
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Si lo activas, aparecerá al final de tu CV con su nombre, categoría y tecnologías utilizadas.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={Boolean(formData.show_in_cv)}
                onChange={(e) => setFormData({ ...formData, show_in_cv: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-sky-500"></div>
            </label>
          </div>

          {/* Footer del Formulario */}
          <div
            className={`pt-4 border-t border-slate-800 flex items-center justify-end gap-3 ${
              inline ? "" : "sticky bottom-0 bg-slate-900/90 py-2"
            }`}
          >
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm shadow-lg shadow-sky-900/30 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <CheckCircle2 size={18} />
                  {editingProject ? "Guardar Cambios" : "Publicar Proyecto"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
