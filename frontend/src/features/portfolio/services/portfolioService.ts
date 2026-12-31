import apiClient from "../../../api/apiClient";
import type { Service, Project, Certificate } from "../types/portafolio-type";

export const portfolioService = {
  // Trae los servicios desde tu backend en Python
  getServices: async () => {
    const response = await apiClient.get<Service[]>("/portfolio/services");
    return response.data;
  },
  
  // Trae la lista de tus trabajos técnicos
  getProjects: async () => {
    const response = await apiClient.get<Project[]>("/portfolio/projects");
    return response.data;
  },

  // Trae tus diplomas y certificaciones
  getCertificates: async () => {
    const response = await apiClient.get<Certificate[]>("/portfolio/certificates");
    return response.data;
  },

  sendMessage: async (messageData: { full_name: string; email: string; message_content: string }) => {
    const response = await apiClient.post("/portfolio/contact", messageData);
    return response.data;
  },

  trackVisit: (section: string) => {
    try {
      const key = `visited_${section}`;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
      apiClient
        .post("/portfolio/analytics/visit", {
          section,
          path: window.location.pathname + window.location.hash,
          referrer: document.referrer || undefined,
        })
        .catch(() => {});
    } catch {
      // Ignorar errores de tracking para no afectar UX
    }
  },
};