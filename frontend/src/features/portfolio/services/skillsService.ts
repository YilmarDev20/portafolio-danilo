import apiClient from "../../../api/apiClient";
import type { SkillCategory } from "../types/skills.types";

export const skillsService = {
  getSkills: async (): Promise<SkillCategory[]> => {
    const res = await apiClient.get<SkillCategory[]>("/portfolio/skills");
    return res.data;
  },

  updateSkills: async (
    categories: SkillCategory[],
    adminKey: string
  ): Promise<SkillCategory[]> => {
    const res = await apiClient.put<SkillCategory[]>("/portfolio/skills", categories, {
      headers: { "x-admin-key": adminKey },
    });
    return res.data;
  },
};
