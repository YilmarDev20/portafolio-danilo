import { useState, useEffect, useCallback } from "react";
import type { SkillCategory } from "../types/skills.types";
import { skillsService } from "../services/skillsService";
import { toast } from "sonner";

export const DEFAULT_SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 1,
    title: "Desarrollo Fullstack",
    skills: ["Java", "Spring Boot", "Python", "FastAPI", "React", "TypeScript", "Tailwind CSS", "Git"],
  },
  {
    id: 2,
    title: "Infraestructura & Redes",
    skills: ["MikroTik", "WinBox", "Configuración LAN/WAN", "VLANs", "Failover", "VPN WireGuard", "TCP/IP"],
  },
  {
    id: 3,
    title: "Soporte & Hardware",
    skills: ["Mantenimiento PC", "Reparación Impresoras", "Windows Server", "Linux Ubuntu/Debian", "Diagnóstico Electrónico"],
  },
];

export const useSkills = () => {
  const [categories, setCategories] = useState<SkillCategory[]>(DEFAULT_SKILL_CATEGORIES);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);

  const fetchSkills = useCallback(async () => {
    try {
      const data = await skillsService.getSkills();
      if (Array.isArray(data) && data.length > 0) {
        setCategories(data);
      }
    } catch (err) {
      console.warn("Usando categorías de habilidades locales:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSkills();
  }, [fetchSkills]);

  const saveSkills = async (
    newCategories: SkillCategory[],
    adminKey: string
  ): Promise<boolean> => {
    setSaving(true);
    try {
      const updated = await skillsService.updateSkills(newCategories, adminKey);
      setCategories(updated);
      toast.success("¡Stack técnico actualizado exitosamente!");
      return true;
    } catch (err: any) {
      toast.error(err.response?.data?.detail || "Error al actualizar habilidades.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  return {
    categories,
    loading,
    saving,
    refreshSkills: fetchSkills,
    saveSkills,
  };
};
