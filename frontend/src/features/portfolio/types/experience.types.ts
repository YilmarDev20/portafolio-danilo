export interface ExperienceItem {
  id?: number;
  period: string;
  role: string;
  organization: string;
  location: string;
  type: "work" | "education" | "project";
  achievements: string[];
  skills: string[];
}

export type ExperienceCreatePayload = Omit<ExperienceItem, "id">;
export type ExperienceUpdatePayload = Partial<ExperienceCreatePayload>;
