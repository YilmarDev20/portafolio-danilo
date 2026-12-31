import { useState, useEffect, useCallback, useMemo } from "react";
import type { Project } from "../../portfolio/types/portafolio-type";
import { portfolioService } from "../../portfolio/services/portfolioService";
import { adminService } from "../services/adminService";
import type { ProjectFormData, AdminStats } from "../types/admin.types";
import { toast } from "sonner";

const STORAGE_KEY = "danilo_admin_auth_key";

export const useAdminProjects = () => {
  const [adminKey, setAdminKey] = useState<string>(() => {
    return sessionStorage.getItem(STORAGE_KEY) || "";
  });
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("TODOS");

  const isAuthenticated = Boolean(adminKey.trim());

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    try {
      const data = await portfolioService.getProjects();
      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error al cargar proyectos:", err);
      toast.error("No se pudieron sincronizar los proyectos.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const login = async (key: string): Promise<boolean> => {
    const trimmed = key.trim();
    if (!trimmed) {
      toast.error("Por favor ingresa una clave válida.");
      return false;
    }
    try {
      await adminService.verifyAdminKey(trimmed);
      sessionStorage.setItem(STORAGE_KEY, trimmed);
      setAdminKey(trimmed);
      toast.success("Sesión de administrador iniciada.");
      return true;
    } catch {
      toast.error("Clave de administrador incorrecta. Verifica tu clave e intenta de nuevo.");
      return false;
    }
  };

  const logout = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    setAdminKey("");
    toast.info("Sesión cerrada.");
  };

  const createProject = async (data: ProjectFormData): Promise<boolean> => {
    if (!adminKey) {
      toast.error("Debes iniciar sesión con tu clave de administrador.");
      return false;
    }
    setSubmitting(true);
    try {
      await adminService.createProject(data, adminKey);
      toast.success("¡Proyecto creado y publicado exitosamente!");
      await fetchProjects();
      return true;
    } catch (err: any) {
      console.error("Error al crear proyecto:", err);
      const msg = err.response?.data?.detail || "Error al crear el proyecto. Verifica tu clave de acceso.";
      toast.error(msg);
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const updateProject = async (id: number, data: Partial<ProjectFormData>): Promise<boolean> => {
    if (!adminKey) {
      toast.error("Debes iniciar sesión con tu clave de administrador.");
      return false;
    }
    setSubmitting(true);
    try {
      await adminService.updateProject(id, data, adminKey);
      toast.success("Proyecto actualizado correctamente.");
      await fetchProjects();
      return true;
    } catch (err: any) {
      console.error("Error al actualizar proyecto:", err);
      const msg = err.response?.data?.detail || "Error al actualizar el proyecto.";
      toast.error(msg);
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const deleteProject = async (id: number): Promise<boolean> => {
    if (!adminKey) {
      toast.error("Debes iniciar sesión con tu clave de administrador.");
      return false;
    }
    setSubmitting(true);
    try {
      await adminService.deleteProject(id, adminKey);
      toast.success("Proyecto eliminado del sistema.");
      await fetchProjects();
      return true;
    } catch (err: any) {
      console.error("Error al eliminar proyecto:", err);
      const msg = err.response?.data?.detail || "Error al eliminar el proyecto.";
      toast.error(msg);
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const reorderProjects = async (orderedIds: number[]): Promise<boolean> => {
    if (!adminKey) {
      toast.error("Debes iniciar sesión con tu clave de administrador.");
      return false;
    }
    try {
      const reordered = await adminService.reorderProjects(orderedIds, adminKey);
      setProjects(reordered);
      toast.success("Orden de proyectos actualizado.");
      return true;
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "No se pudo reordenar proyectos.");
      return false;
    }
  };

  // Filtrado dinámico
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchSearch =
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.tech_used?.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchCategory =
        selectedCategory === "TODOS" || p.category.toUpperCase() === selectedCategory.toUpperCase();
      return matchSearch && matchCategory;
    });
  }, [projects, searchTerm, selectedCategory]);

  // Estadísticas del portafolio
  const stats: AdminStats = useMemo(() => {
    const categoriesCount: Record<string, number> = {};
    let withVideoCount = 0;
    let withGalleryCount = 0;

    projects.forEach((p) => {
      categoriesCount[p.category] = (categoriesCount[p.category] || 0) + 1;
      if (p.video_url) withVideoCount++;
      if (p.gallery_urls && p.gallery_urls.length > 0) withGalleryCount++;
    });

    return {
      totalProjects: projects.length,
      categoriesCount,
      withVideoCount,
      withGalleryCount,
    };
  }, [projects]);

  return {
    adminKey,
    isAuthenticated,
    projects: filteredProjects,
    rawProjects: projects,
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
    refreshProjects: fetchProjects,
  };
};
