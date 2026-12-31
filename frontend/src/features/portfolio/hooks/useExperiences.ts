import { useState, useEffect, useCallback } from "react";
import type {
  ExperienceItem,
  ExperienceCreatePayload,
  ExperienceUpdatePayload,
} from "../types/experience.types";
import { experienceService } from "../services/experienceService";
import { toast } from "sonner";

export const DEFAULT_EXPERIENCES: ExperienceItem[] = [
  {
    id: 1,
    period: "2023 — Presente",
    role: "Especialista en Infraestructura, Redes & Soporte TI",
    organization: "Servicios Técnicos Corporativos & Consultoría",
    location: "Pisco, Ica, Perú",
    type: "work",
    achievements: [
      "Configuración y administración de routers MikroTik mediante WinBox: despliegue de balanceo de carga Failover (doble WAN), segmentación de red mediante VLANs y reglas de Firewall.",
      "Despliegue de enlaces VPN seguros (WireGuard y OpenVPN) para conexión remota de sucursales y personal administrativo.",
      "Mantenimiento preventivo y correctivo de hardware: diagnóstico electrónico de placas base, repotenciación de servidores y soporte a periféricos industriales.",
      "Mapeo y optimización de redes LAN con cableado estructurado Cat6, reduciendo la latencia y eliminando cuellos de botella.",
    ],
    skills: ["MikroTik", "WinBox", "VLANs", "Failover", "VPNs", "Windows Server", "Hardware PC"],
  },
  {
    id: 2,
    period: "2024 — Presente",
    role: "Desarrollador de Software Fullstack & APIs",
    organization: "Proyectos de Sistemas & Arquitectura Web",
    location: "Remoto / Pisco",
    type: "project",
    achievements: [
      "Diseño y desarrollo de APIs RESTful de alto rendimiento utilizando FastAPI, Python y Pydantic con validación de datos estricta.",
      "Integración de bases de datos PostgreSQL en la nube (Supabase) con políticas de seguridad a nivel de fila (Row Level Security).",
      "Construcción de interfaces de usuario reactivas con React 19, TypeScript y Tailwind CSS bajo el patrón de arquitectura por Features.",
      "Implementación de paneles de administración protegidos para la gestión dinámica de contenidos multimedia (CRUD).",
    ],
    skills: ["FastAPI", "Python", "React 19", "TypeScript", "PostgreSQL", "Supabase", "Git"],
  },
  {
    id: 3,
    period: "En formación avanzada",
    role: "Estudiante de Ingeniería de Sistemas e Informática",
    organization: "Universidad Tecnológica del Perú (UTP)",
    location: "Pisco / Ica, Perú",
    type: "education",
    achievements: [
      "Sólida base en algoritmos, estructuras de datos, patrones de diseño de software y metodologías ágiles (Scrum).",
      "Diseño y normalización de bases de datos relacionales (PostgreSQL, MySQL) y desarrollo en Java con Spring Boot.",
      "Participación activa en proyectos de resolución de problemas tecnológicos aplicados a la productividad de empresas locales.",
    ],
    skills: ["Java", "Spring Boot", "Bases de Datos SQL", "Arquitectura de Software", "Scrum"],
  },
];

export const useExperiences = () => {
  const [experiences, setExperiences] = useState<ExperienceItem[]>(DEFAULT_EXPERIENCES);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchExperiences = useCallback(async () => {
    try {
      const data = await experienceService.getExperiences();
      if (Array.isArray(data) && data.length > 0) {
        setExperiences(data);
      }
    } catch (err) {
      console.warn("Usando experiencias locales por defecto:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExperiences();
  }, [fetchExperiences]);

  const addExperience = async (
    data: ExperienceCreatePayload,
    adminKey: string
  ): Promise<boolean> => {
    try {
      const created = await experienceService.createExperience(data, adminKey);
      setExperiences((prev) => [...prev, created]);
      toast.success("¡Experiencia registrada exitosamente!");
      return true;
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Error al registrar experiencia.");
      return false;
    }
  };

  const editExperience = async (
    id: number,
    data: ExperienceUpdatePayload,
    adminKey: string
  ): Promise<boolean> => {
    try {
      const updated = await experienceService.updateExperience(id, data, adminKey);
      setExperiences((prev) => prev.map((e) => (e.id === id ? updated : e)));
      toast.success("¡Experiencia actualizada correctamente!");
      return true;
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Error al actualizar experiencia.");
      return false;
    }
  };

  const removeExperience = async (id: number, adminKey: string): Promise<boolean> => {
    try {
      await experienceService.deleteExperience(id, adminKey);
      setExperiences((prev) => prev.filter((e) => e.id !== id));
      toast.success("Experiencia eliminada.");
      return true;
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Error al eliminar experiencia.");
      return false;
    }
  };

  const reorderExperiences = async (
    orderedIds: number[],
    adminKey: string
  ): Promise<boolean> => {
    try {
      const reordered = await experienceService.reorderExperiences(orderedIds, adminKey);
      setExperiences(reordered);
      toast.success("Orden actualizado.");
      return true;
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "No se pudo reordenar.");
      return false;
    }
  };

  return {
    experiences,
    loading,
    refreshExperiences: fetchExperiences,
    addExperience,
    editExperience,
    removeExperience,
    reorderExperiences,
  };
};
