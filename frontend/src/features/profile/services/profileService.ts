import apiClient from "../../../api/apiClient";
import type { Profile, ProfileUpdatePayload } from "../types/profile.types";

export const profileService = {
  // Obtener la información pública del perfil
  getProfile: async (): Promise<Profile> => {
    const response = await apiClient.get<Profile>("/portfolio/profile");
    return response.data;
  },

  // Actualizar la información del perfil (requiere adminKey)
  updateProfile: async (data: ProfileUpdatePayload, adminKey: string): Promise<Profile> => {
    const response = await apiClient.put<Profile>(
      "/portfolio/profile",
      data,
      {
        headers: {
          "X-Admin-Key": adminKey,
        },
      }
    );
    return response.data;
  },
};
