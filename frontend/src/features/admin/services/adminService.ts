import apiClient from "../../../api/apiClient";
import type {
  Project,
  ProjectLinkItem,
  Certificate,
  Service,
  ContactMessage,
} from "../../portfolio/types/portafolio-type";

const sanitizeLinks = (links?: ProjectLinkItem[]): ProjectLinkItem[] =>
  (links || [])
    .map((item) => ({ label: (item.label || "").trim(), url: (item.url || "").trim() }))
    .filter((item) => item.url !== "");
import type { ProjectFormData } from "../types/admin.types";

export const adminService = {
  // Configuración del header con la clave de administrador
  getAuthHeaders: (adminKey: string) => ({
    headers: {
      "X-Admin-Key": adminKey,
    },
  }),

  // Verificar si la clave de administrador es válida en el servidor
  verifyAdminKey: async (adminKey: string): Promise<boolean> => {
    await apiClient.get("/portfolio/auth/verify", adminService.getAuthHeaders(adminKey));
    return true;
  },

  // Crear un nuevo proyecto
  createProject: async (data: ProjectFormData, adminKey: string): Promise<Project> => {
    const demoLinks = sanitizeLinks(data.demo_links);
    const githubLinks = sanitizeLinks(data.github_links);
    const videoLinks = sanitizeLinks(data.video_links);
    const payload = {
      ...data,
      gallery_urls: data.gallery_urls.filter((url) => url.trim() !== ""),
      demo_links: demoLinks,
      github_links: githubLinks,
      video_links: videoLinks,
      video_url: videoLinks[0]?.url || data.video_url.trim() || undefined,
      project_url: demoLinks[0]?.url || data.project_url.trim() || undefined,
      github_url: githubLinks[0]?.url || data.github_url.trim() || undefined,
      image_url: data.image_url.trim() || undefined,
    };
    const response = await apiClient.post<Project>(
      "/portfolio/projects",
      payload,
      adminService.getAuthHeaders(adminKey)
    );
    return response.data;
  },

  // Actualizar un proyecto existente (preserva cadenas vacías "" para poder borrar enlaces/campos)
  updateProject: async (
    id: number,
    data: Partial<ProjectFormData>,
    adminKey: string
  ): Promise<Project> => {
    const demoLinks = data.demo_links !== undefined ? sanitizeLinks(data.demo_links) : undefined;
    const githubLinks = data.github_links !== undefined ? sanitizeLinks(data.github_links) : undefined;
    const videoLinks = data.video_links !== undefined ? sanitizeLinks(data.video_links) : undefined;
    const payload = {
      ...data,
      gallery_urls: data.gallery_urls ? data.gallery_urls.filter((url) => url.trim() !== "") : undefined,
      demo_links: demoLinks,
      github_links: githubLinks,
      video_links: videoLinks,
      video_url:
        videoLinks !== undefined
          ? videoLinks[0]?.url || ""
          : data.video_url !== undefined
            ? data.video_url.trim()
            : undefined,
      project_url:
        demoLinks !== undefined
          ? demoLinks[0]?.url || ""
          : data.project_url !== undefined
            ? data.project_url.trim()
            : undefined,
      github_url:
        githubLinks !== undefined
          ? githubLinks[0]?.url || ""
          : data.github_url !== undefined
            ? data.github_url.trim()
            : undefined,
      image_url: data.image_url !== undefined ? data.image_url.trim() : undefined,
      challenge: data.challenge !== undefined ? data.challenge.trim() : undefined,
      solution: data.solution !== undefined ? data.solution.trim() : undefined,
      results: data.results !== undefined ? data.results.trim() : undefined,
      technical_summary: data.technical_summary !== undefined ? data.technical_summary.trim() : undefined,
      client_or_context: data.client_or_context !== undefined ? data.client_or_context.trim() : undefined,
    };
    const response = await apiClient.put<Project>(
      `/portfolio/projects/${id}`,
      payload,
      adminService.getAuthHeaders(adminKey)
    );
    return response.data;
  },

  // Eliminar un proyecto
  deleteProject: async (id: number, adminKey: string): Promise<{ status: string; message: string }> => {
    const response = await apiClient.delete<{ status: string; message: string }>(
      `/portfolio/projects/${id}`,
      adminService.getAuthHeaders(adminKey)
    );
    return response.data;
  },

  reorderProjects: async (orderedIds: number[], adminKey: string): Promise<Project[]> => {
    const response = await apiClient.put<Project[]>(
      "/portfolio/projects/reorder",
      { ordered_ids: orderedIds },
      adminService.getAuthHeaders(adminKey)
    );
    return response.data;
  },

  // Subir imagen al servidor (proyectos, certificados, perfil)
  uploadImage: async (file: File, folder: string, adminKey: string): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await apiClient.post<{ full_url: string; relative_url: string }>(
      `/portfolio/upload/image?folder=${encodeURIComponent(folder)}`,
      formData,
      {
        headers: {
          "X-Admin-Key": adminKey,
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data.full_url;
  },

  // Certificados CRUD
  createCertificate: async (
    data: Omit<Certificate, "id" | "created_at">,
    adminKey: string
  ): Promise<Certificate> => {
    const response = await apiClient.post<Certificate>(
      "/portfolio/certificates",
      data,
      adminService.getAuthHeaders(adminKey)
    );
    return response.data;
  },

  updateCertificate: async (
    id: number,
    data: Partial<Omit<Certificate, "id" | "created_at">>,
    adminKey: string
  ): Promise<Certificate> => {
    const response = await apiClient.put<Certificate>(
      `/portfolio/certificates/${id}`,
      data,
      adminService.getAuthHeaders(adminKey)
    );
    return response.data;
  },

  deleteCertificate: async (id: number, adminKey: string): Promise<void> => {
    await apiClient.delete(
      `/portfolio/certificates/${id}`,
      adminService.getAuthHeaders(adminKey)
    );
  },

  reorderCertificates: async (
    orderedIds: number[],
    adminKey: string
  ): Promise<Certificate[]> => {
    const response = await apiClient.put<Certificate[]>(
      "/portfolio/certificates/reorder",
      { ordered_ids: orderedIds },
      adminService.getAuthHeaders(adminKey)
    );
    return response.data;
  },

  // Servicios CRUD
  createService: async (
    data: Omit<Service, "id">,
    adminKey: string
  ): Promise<Service> => {
    const response = await apiClient.post<Service>(
      "/portfolio/services",
      data,
      adminService.getAuthHeaders(adminKey)
    );
    return response.data;
  },

  updateService: async (
    id: number,
    data: Partial<Omit<Service, "id">>,
    adminKey: string
  ): Promise<Service> => {
    const response = await apiClient.put<Service>(
      `/portfolio/services/${id}`,
      data,
      adminService.getAuthHeaders(adminKey)
    );
    return response.data;
  },

  deleteService: async (id: number, adminKey: string): Promise<void> => {
    await apiClient.delete(
      `/portfolio/services/${id}`,
      adminService.getAuthHeaders(adminKey)
    );
  },

  reorderServices: async (
    orderedIds: number[],
    adminKey: string
  ): Promise<Service[]> => {
    const response = await apiClient.put<Service[]>(
      "/portfolio/services/reorder",
      { ordered_ids: orderedIds },
      adminService.getAuthHeaders(adminKey)
    );
    return response.data;
  },

  // Mensajes de Contacto
  getMessages: async (adminKey: string): Promise<ContactMessage[]> => {
    const response = await apiClient.get<ContactMessage[]>(
      "/portfolio/contact",
      adminService.getAuthHeaders(adminKey)
    );
    return response.data;
  },

  deleteMessage: async (id: number, adminKey: string): Promise<void> => {
    await apiClient.delete(
      `/portfolio/contact/${id}`,
      adminService.getAuthHeaders(adminKey)
    );
  },

  // Analíticas de Visitas (Hora Perú) con filtro por rango
  getAnalyticsSummary: async (adminKey: string, period = "all") => {
    const response = await apiClient.get<{
      period: string;
      total_visits: number;
      today_visits_peru: number;
      period_counts: {
        all: number;
        today: number;
        yesterday: number;
        last_week: number;
        last_month: number;
      };
      top_section: string;
      by_section: Record<string, number>;
      by_device: Record<string, number>;
      recent_visits: Array<{
        id: number;
        section: string;
        path: string;
        device: string;
        visited_at_peru: string;
      }>;
      current_peru_time: string;
    }>(`/portfolio/analytics/summary?period=${encodeURIComponent(period)}`, adminService.getAuthHeaders(adminKey));
    return response.data;
  },

  clearAnalytics: async (adminKey: string): Promise<void> => {
    await apiClient.delete(
      "/portfolio/analytics/clear",
      adminService.getAuthHeaders(adminKey)
    );
  },
};
