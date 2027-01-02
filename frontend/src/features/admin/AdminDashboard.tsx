import React, { useState } from "react";
import {
  Edit,
  Trash2,
  Search,
  LogOut,
  FolderGit2,
  Video,
  Images,
  Tag,
  ExternalLink,
  Github,
  ShieldCheck,
  RefreshCw,
  Menu,
  ArrowUp,
  ArrowDown,
  Plus,
} from "lucide-react";
import { useAdminProjects } from "./hooks/useAdminProjects";
import { useProfile } from "../profile/hooks/useProfile";
import { useExperiences } from "../portfolio/hooks/useExperiences";
import { useSkills } from "../portfolio/hooks/useSkills";

// Componentes del Administrador
import { AdminSidebar, type AdminSection } from "./components/AdminSidebar";
import { ProjectFormModal } from "./components/ProjectFormModal";
import { DeleteConfirmModal } from "./components/DeleteConfirmModal";
import { AdminLoginModal } from "./components/AdminLoginModal";
import { ExperienceManager } from "./components/ExperienceManager";
import { SkillsManager } from "./components/SkillsManager";
import { CVManager } from "./components/CVManager";
import { IdentitySettings } from "./components/IdentitySettings";
import { ContactSettings } from "./components/ContactSettings";
import { AvailabilitySettings } from "./components/AvailabilitySettings";
import { CertificateManager } from "./components/CertificateManager";
import { ServiceManager } from "./components/ServiceManager";
import { AnalyticsManager } from "./components/AnalyticsManager";

// Modal ATS de previsualización
import { CVViewerModal } from "../portfolio/components/CVViewerModal";

import type { Project } from "../portfolio/types/portafolio-type";
import type { ProjectFormData } from "./types/admin.types";

interface AdminDashboardProps {
  onBackToPortfolio: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBackToPortfolio }) => {
  const {
    adminKey,
    isAuthenticated,
    projects,
    rawProjects,
    loading,
    submitting,
    searchTerm,
    setSearchTerm,
    selectedCategory,
    setSelectedCategory,
    stats,
    login,
    logout,
    createProject,
    updateProject,
    deleteProject,
    reorderProjects,
    refreshProjects,
  } = useAdminProjects();

  const { profile, saving: savingProfile, updateProfile } = useProfile();
  const {
    experiences,
    addExperience,
    editExperience,
    removeExperience,
    reorderExperiences,
  } = useExperiences();
  const {
    categories: skillCategories,
    saving: savingSkills,
    saveSkills,
  } = useSkills();

  // Navegación Sidebar (abre por defecto en Analíticas & Visitas)
  const [activeSection, setActiveSection] = useState<AdminSection>("analytics");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Modales
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(!isAuthenticated);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isCVPreviewOpen, setIsCVPreviewOpen] = useState(false);

  // Abrir vista dedicada de creación
  const handleOpenCreate = () => {
    if (!isAuthenticated) {
      setIsLoginModalOpen(true);
      return;
    }
    setActiveSection("projects");
    setEditingProject(null);
    setIsFormModalOpen(true);
  };

  // Abrir vista dedicada de edición
  const handleOpenEdit = (project: Project) => {
    if (!isAuthenticated) {
      setIsLoginModalOpen(true);
      return;
    }
    setActiveSection("projects");
    setEditingProject(project);
    setIsFormModalOpen(true);
  };

  // Guardado de proyecto
  const handleSaveProject = async (data: ProjectFormData, id?: number): Promise<boolean> => {
    if (id) {
      return await updateProject(id, data);
    }
    return await createProject(data);
  };

  // Eliminar proyecto
  const handleConfirmDelete = async () => {
    if (!projectToDelete) return;
    setIsDeleting(true);
    const success = await deleteProject(projectToDelete.id);
    setIsDeleting(false);
    if (success) {
      setProjectToDelete(null);
    }
  };

  const categories = ["TODOS", ...Array.from(new Set(rawProjects.map((p) => p.category)))];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-sky-500/30 flex">
      {/* 1. Barra Lateral (Sidebar) */}
      <AdminSidebar
        activeSection={activeSection}
        onSelectSection={(section) => {
          setIsFormModalOpen(false);
          setActiveSection(section);
        }}
        onBackToPortfolio={onBackToPortfolio}
        onNewProject={handleOpenCreate}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        projectCount={stats.totalProjects}
        profileName={profile.full_name}
      />

      {/* 2. Área de Contenido Principal (con offset en desktop por el sidebar) */}
      <div className="flex-1 lg:pl-72 flex flex-col min-w-0">
        
        {/* Barra Superior */}
        <header className="sticky top-0 z-30 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 h-16 flex items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="p-2 text-slate-400 hover:text-white rounded-xl bg-slate-900 border border-slate-800 lg:hidden cursor-pointer"
              aria-label="Abrir menú"
            >
              <Menu size={20} />
            </button>

            <span className="text-xs font-mono text-slate-400 hidden sm:inline">
              Gestor de Portafolio • {profile.full_name || "Danilo Mendoza"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {activeSection === "projects" && (
              <>
                <button
                  onClick={handleOpenCreate}
                  className="flex items-center gap-1.5 bg-sky-600 hover:bg-sky-500 text-white px-3.5 py-2 rounded-xl font-bold text-xs shadow-lg shadow-sky-900/30 transition-all cursor-pointer active:scale-95"
                >
                  <Plus size={15} />
                  <span>Nuevo Proyecto</span>
                </button>
                <button
                  onClick={refreshProjects}
                  title="Refrescar lista"
                  className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl border border-slate-800 transition-all cursor-pointer"
                >
                  <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                </button>
              </>
            )}

            {isAuthenticated ? (
              <button
                onClick={logout}
                title="Cerrar Sesión"
                className="p-2 bg-slate-900 hover:bg-red-500/10 hover:text-red-400 text-slate-400 rounded-xl border border-slate-800 hover:border-red-500/30 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
              >
                <LogOut size={16} />
                <span className="hidden sm:inline">Salir</span>
              </button>
            ) : (
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="flex items-center gap-1.5 bg-slate-800 hover:bg-sky-600 text-white px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer"
              >
                <ShieldCheck size={16} /> Iniciar Sesión
              </button>
            )}
          </div>
        </header>

        {/* Contenido Dinámico según la Sección Seleccionada */}
        <main className="p-4 sm:p-8 flex-1 max-w-6xl w-full mx-auto space-y-8">
          
          {/* SECCIÓN 0: ANALÍTICAS Y VISITAS */}
          {activeSection === "analytics" && (
            <AnalyticsManager adminKey={adminKey} />
          )}

          {/* SECCIÓN 1: PROYECTOS (Lista o Pestaña Dedicada de Crear/Editar) */}
          {activeSection === "projects" && isFormModalOpen && (
            <ProjectFormModal
              inline
              isOpen={isFormModalOpen}
              editingProject={editingProject}
              isSubmitting={submitting}
              adminKey={adminKey}
              onClose={() => setIsFormModalOpen(false)}
              onSave={handleSaveProject}
            />
          )}

          {activeSection === "projects" && !isFormModalOpen && (
            <div className="space-y-8">
              {/* KPI Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl flex items-center gap-4">
                  <div className="p-3 bg-sky-500/10 text-sky-400 rounded-xl border border-sky-500/20">
                    <FolderGit2 size={24} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-medium">Total Proyectos</p>
                    <p className="text-2xl font-black text-white">{stats.totalProjects}</p>
                  </div>
                </div>

                <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl flex items-center gap-4">
                  <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20">
                    <Images size={24} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-medium">Con Galería</p>
                    <p className="text-2xl font-black text-white">{stats.withGalleryCount}</p>
                  </div>
                </div>

                <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl flex items-center gap-4">
                  <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl border border-purple-500/20">
                    <Video size={24} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-medium">Con Video</p>
                    <p className="text-2xl font-black text-white">{stats.withVideoCount}</p>
                  </div>
                </div>

                <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl flex items-center gap-4">
                  <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
                    <Tag size={24} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-medium">Categorías</p>
                    <p className="text-2xl font-black text-white">
                      {Object.keys(stats.categoriesCount).length}
                    </p>
                  </div>
                </div>
              </div>

              {/* Barra de Filtros & Búsqueda */}
              <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
                <div className="relative flex-1 max-w-md">
                  <Search
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    type="text"
                    placeholder="Buscar por título, tecnología o descripción..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-900/60 border border-slate-800 rounded-2xl text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                  />
                </div>

                {/* Filtro por Categorías */}
                <div className="flex flex-wrap gap-2 items-center">
                  {categories.map((category) => (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        selectedCategory === category
                          ? "bg-sky-600 text-white shadow-md shadow-sky-900/20"
                          : "bg-slate-900/60 text-slate-400 hover:text-white border border-slate-800"
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              {/* Grid de Proyectos */}
              {loading ? (
                <div className="py-20 flex flex-col items-center justify-center gap-3">
                  <div className="w-8 h-8 border-3 border-sky-500/20 border-t-sky-500 rounded-full animate-spin" />
                  <p className="text-xs text-slate-400">Cargando proyectos...</p>
                </div>
              ) : projects.length === 0 ? (
                <div className="bg-slate-900/20 border border-slate-800 rounded-3xl p-12 text-center space-y-4">
                  <div className="p-4 bg-slate-900 w-fit mx-auto rounded-2xl border border-slate-800 text-slate-500">
                    <FolderGit2 size={32} />
                  </div>
                  <h3 className="text-lg font-bold text-white">No se encontraron proyectos</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    {searchTerm || selectedCategory !== "TODOS"
                      ? "Intenta cambiando los términos de búsqueda o los filtros."
                      : "Aún no has registrado ningún proyecto en el portafolio."}
                  </p>
                  <button
                    onClick={handleOpenCreate}
                    className="bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-lg shadow-sky-900/30 transition-all cursor-pointer"
                  >
                    + Crear Primer Proyecto
                  </button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {projects.map((project, index) => (
                    <div
                      key={project.id}
                      className="bg-slate-900/30 border border-slate-800/80 rounded-3xl overflow-hidden hover:border-slate-700/80 transition-all flex flex-col group"
                    >
                      {/* Imagen y Badges */}
                      <div className="relative aspect-video bg-slate-950 overflow-hidden">
                        {project.image_url ? (
                          <img
                            src={project.image_url}
                            alt={project.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-700">
                            <FolderGit2 size={48} />
                          </div>
                        )}

                        <div className="absolute top-3 left-3 flex gap-2">
                          <span className="bg-slate-950/80 backdrop-blur-md text-sky-400 border border-sky-500/30 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                            {project.category}
                          </span>
                        </div>

                        <div className="absolute top-3 right-3 flex gap-1.5">
                          {project.gallery_urls && project.gallery_urls.length > 0 && (
                            <span className="bg-slate-950/80 backdrop-blur-md text-indigo-300 border border-indigo-500/30 text-[10px] font-bold px-2 py-1 rounded-md flex items-center gap-1">
                              <Images size={12} /> {project.gallery_urls.length}
                            </span>
                          )}
                          {project.video_url && (
                            <span className="bg-slate-950/80 backdrop-blur-md text-purple-300 border border-purple-500/30 text-[10px] font-bold px-2 py-1 rounded-md flex items-center gap-1">
                              <Video size={12} /> Video
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Cuerpo de la Card */}
                      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <h3 className="text-lg font-bold text-white group-hover:text-sky-400 transition-colors">
                            {project.title}
                          </h3>
                          <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                            {project.description}
                          </p>
                        </div>

                        {/* Tech Tags */}
                        <div className="flex flex-wrap gap-1.5 pt-2">
                          {project.tech_used.map((tech) => (
                            <span
                              key={tech}
                              className="text-[10px] bg-slate-950 text-slate-300 border border-slate-800/80 px-2.5 py-0.5 rounded-md font-medium"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        {/* Acciones */}
                        <div className="flex items-center justify-between pt-4 border-t border-slate-800/60">
                          <div className="flex gap-2">
                            {project.github_url && (
                              <a
                                href={project.github_url}
                                target="_blank"
                                rel="noreferrer"
                                className="p-2 text-slate-400 hover:text-white bg-slate-950 rounded-xl border border-slate-800 transition-colors"
                                title="Repositorio GitHub"
                              >
                                <Github size={14} />
                              </a>
                            )}
                            {project.project_url && (
                              <a
                                href={project.project_url}
                                target="_blank"
                                rel="noreferrer"
                                className="p-2 text-slate-400 hover:text-sky-400 bg-slate-950 rounded-xl border border-slate-800 transition-colors"
                                title="Sitio en Producción"
                              >
                                <ExternalLink size={14} />
                              </a>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={index === 0 || searchTerm !== "" || selectedCategory !== "TODOS"}
                              onClick={() => {
                                const ids = rawProjects.map((p) => p.id);
                                if (index > 0) {
                                  const next = [...ids];
                                  [next[index - 1], next[index]] = [next[index], next[index - 1]];
                                  reorderProjects(next);
                                }
                              }}
                              className="p-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300 rounded-lg transition-all cursor-pointer"
                              title="Mostrar antes"
                            >
                              <ArrowUp size={13} />
                            </button>
                            <button
                              type="button"
                              disabled={index === rawProjects.length - 1 || searchTerm !== "" || selectedCategory !== "TODOS"}
                              onClick={() => {
                                const ids = rawProjects.map((p) => p.id);
                                if (index < rawProjects.length - 1) {
                                  const next = [...ids];
                                  [next[index], next[index + 1]] = [next[index + 1], next[index]];
                                  reorderProjects(next);
                                }
                              }}
                              className="p-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300 rounded-lg transition-all cursor-pointer"
                              title="Mostrar después"
                            >
                              <ArrowDown size={13} />
                            </button>
                            <button
                              onClick={() => handleOpenEdit(project)}
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-sky-400 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                            >
                              <Edit size={14} /> Editar
                            </button>
                            <button
                              onClick={() => setProjectToDelete(project)}
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-red-500/20 text-red-400 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                            >
                              <Trash2 size={14} /> Eliminar
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SECCIÓN 2: EXPERIENCIAS */}
          {activeSection === "experiences" && (
            <ExperienceManager
              experiences={experiences}
              adminKey={adminKey}
              onAdd={addExperience}
              onEdit={editExperience}
              onDelete={removeExperience}
              onReorder={reorderExperiences}
            />
          )}

          {/* SECCIÓN 3: STACK TÉCNICO */}
          {activeSection === "skills" && (
            <SkillsManager
              categories={skillCategories}
              adminKey={adminKey}
              isSaving={savingSkills}
              onSave={saveSkills}
            />
          )}

          {/* SECCIÓN 3B: CERTIFICADOS */}
          {activeSection === "certificates" && (
            <CertificateManager adminKey={adminKey} />
          )}

          {/* SECCIÓN 3C: SERVICIOS */}
          {activeSection === "services" && (
            <ServiceManager adminKey={adminKey} />
          )}

          {/* SECCIÓN 4: CENTRO DE CV */}
          {activeSection === "cv" && (
            <CVManager
              profile={profile}
              adminKey={adminKey}
              isSaving={savingProfile}
              onSaveProfile={(data) => updateProfile(data, adminKey)}
              onOpenPreviewCV={() => setIsCVPreviewOpen(true)}
            />
          )}

          {/* SECCIÓN 5: IDENTIDAD */}
          {activeSection === "identity" && (
            <IdentitySettings
              profile={profile}
              adminKey={adminKey}
              isSaving={savingProfile}
              onSave={(data) => updateProfile(data, adminKey)}
            />
          )}

          {/* SECCIÓN 6: CONTACTO */}
          {activeSection === "contact" && (
            <ContactSettings
              profile={profile}
              isSaving={savingProfile}
              onSave={(data) => updateProfile(data, adminKey)}
            />
          )}

          {/* SECCIÓN 7: DISPONIBILIDAD */}
          {activeSection === "availability" && (
            <AvailabilitySettings
              profile={profile}
              isSaving={savingProfile}
              onSave={(data) => updateProfile(data, adminKey)}
            />
          )}
        </main>
      </div>

      {/* Modal de Confirmación de Borrado */}
      <DeleteConfirmModal
        isOpen={!!projectToDelete}
        projectTitle={projectToDelete?.title || ""}
        onClose={() => setProjectToDelete(null)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />

      {/* Modal de Autenticación Admin */}
      <AdminLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLogin={login}
      />

      {/* Modal de Previsualización del CV ATS */}
      <CVViewerModal
        isOpen={isCVPreviewOpen}
        profile={profile}
        onClose={() => setIsCVPreviewOpen(false)}
      />
    </div>
  );
};
