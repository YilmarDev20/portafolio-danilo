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

const PROFILE_CACHE_KEY = "danilo_cached_profile_v1";

const loadCachedProfile = (): Profile | null => {
  try {
    const raw = localStorage.getItem(PROFILE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && parsed.full_name ? parsed : null;
  } catch {
    return null;
  }
};

const saveCachedProfile = (profile: Profile) => {
  try {
    localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(profile));
  } catch {
    // Ignorar si localStorage está lleno o bloqueado
  }
};

export const useProfile = () => {
  const initialCached = loadCachedProfile();
  const [profile, setProfile] = useState<Profile>(initialCached || DEFAULT_PROFILE);
  const [loading, setLoading] = useState<boolean>(!initialCached);
  const [saving, setSaving] = useState<boolean>(false);

  const fetchProfile = useCallback(async () => {
    try {
      const data = await profileService.getProfile();
      if (data && data.full_name) {
        setProfile(data);
        saveCachedProfile(data);
      }
    } catch (err) {
      console.warn("Usando perfil local mientras responde el servidor.", err);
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
      saveCachedProfile(updated);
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
