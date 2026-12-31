import { useState, useEffect } from "react";
import type { Service, Project, Certificate } from "../types/portafolio-type";
import { portfolioService } from "../services/portfolioService";

export const usePortfolio = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]); // Nuevo estado para diplomas
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Usamos Promise.all para ejecutar todas las peticiones en paralelo (eficiencia de ingeniería)
    Promise.all([
      portfolioService.getServices(),
      portfolioService.getProjects(),
      portfolioService.getCertificates() // Integrado al flujo paralelo
    ])
      .then(([servicesData, projectsData, certificatesData]) => {
        console.log("Sincronización completa con FastAPI (Servicios, Proyectos y Certificados)");

        // Validación de seguridad para Servicios
        if (Array.isArray(servicesData)) {
          setServices(servicesData);
        } else {
          console.error("Servicios: Formato de datos inválido", servicesData);
          setServices([]);
        }

        // Validación de seguridad para Proyectos
        if (Array.isArray(projectsData)) {
          setProjects(projectsData);
        } else {
          console.error("Proyectos: Formato de datos inválido", projectsData);
          setProjects([]);
        }

        // Validación de seguridad para Certificados
        if (Array.isArray(certificatesData)) {
          setCertificates(certificatesData);
        } else {
          console.error("Certificados: Formato de datos inválido", certificatesData);
          setCertificates([]);
        }

        setError(null);
      })
      .catch((err) => {
        console.error("Error crítico de conexión:", err);
        setError("No se pudo establecer conexión con el servidor TI.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return { services, projects, certificates, loading, error };
};