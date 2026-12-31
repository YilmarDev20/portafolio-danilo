import apiClient from "../../../api/apiClient";
import type {
  ExperienceItem,
  ExperienceCreatePayload,
  ExperienceUpdatePayload,
} from "../types/experience.types";

export const experienceService = {
  getExperiences: async (): Promise<ExperienceItem[]> => {
    const res = await apiClient.get<ExperienceItem[]>("/portfolio/experiences");
    return res.data;
  },

  createExperience: async (
    data: ExperienceCreatePayload,
    adminKey: string
  ): Promise<ExperienceItem> => {
    const res = await apiClient.post<ExperienceItem>("/portfolio/experiences", data, {
      headers: { "x-admin-key": adminKey },
    });
    return res.data;
  },

  updateExperience: async (
    id: number,
    data: ExperienceUpdatePayload,
    adminKey: string
  ): Promise<ExperienceItem> => {
    const res = await apiClient.put<ExperienceItem>(
      `/portfolio/experiences/${id}`,
      data,
      {
        headers: { "x-admin-key": adminKey },
      }
    );
    return res.data;
  },

  deleteExperience: async (id: number, adminKey: string): Promise<boolean> => {
    await apiClient.delete(`/portfolio/experiences/${id}`, {
      headers: { "x-admin-key": adminKey },
    });
    return true;
  },

  reorderExperiences: async (
    orderedIds: number[],
    adminKey: string
  ): Promise<ExperienceItem[]> => {
    const res = await apiClient.put<ExperienceItem[]>(
      "/portfolio/experiences/reorder",
      { ordered_ids: orderedIds },
      { headers: { "x-admin-key": adminKey } }
    );
    return res.data;
  },
};
