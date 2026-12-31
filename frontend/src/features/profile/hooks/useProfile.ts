import { useState, useEffect, useCallback } from "react";
import type { Profile, ProfileUpdatePayload } from "../types/profile.types";
import { profileService } from "../services/profileService";
import { toast } from "sonner";

export const DEFAULT_PROFILE: Profile = {
  full_name: "Danilo Mendoza",
  headline: "Ingeniero de Sistemas en formación & Especialista TI",
  bio: "Especializado en infraestructura de redes (MikroTik, cableado estructurado), soporte técnico empresarial y desarrollo de software escalable. Residiendo en Pisco, Perú.",
  avatar_url: "",
  cv_url: "",
  whatsapp_number: "51900000000",
  linkedin_url: "https://linkedin.com",
  github_url: "https://github.com",
  email: "contacto@danilomendoza.dev",
  location: "Pisco, Perú",
  is_available: true,
  availability_text: "Disponible para contratación & auditoría de TI",
  cv_updated_at: "Actualizado 2026",
};

export const useProfile = () => {
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);

  const fetchProfile = useCallback(async () => {
    try {
      const data = await profileService.getProfile();
      if (data && data.full_name) {
        setProfile(data);
      }
    } catch (err) {
      console.warn("Usando perfil local por defecto mientras carga el servidor.", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateProfile = async (
    data: ProfileUpdatePayload,
    adminKey: string
  ): Promise<boolean> => {
    setSaving(true);
    try {
      const updated = await profileService.updateProfile(data, adminKey);
      setProfile(updated);
      toast.success("¡Perfil profesional actualizado exitosamente!");
      return true;
    } catch (err: any) {
      console.error("Error al actualizar perfil:", err);
      const msg = err.response?.data?.detail || "No se pudo actualizar el perfil.";
      toast.error(msg);
      return false;
    } finally {
      setSaving(false);
    }
  };

  return {
    profile,
    loading,
    saving,
    updateProfile,
    refreshProfile: fetchProfile,
  };
};
