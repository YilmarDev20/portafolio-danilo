export interface ImpactMetric {
  value: string;
  label: string;
}

export interface Profile {
  id?: number;
  full_name: string;
  headline: string;
  bio?: string;
  avatar_url?: string;
  cv_url?: string;
  whatsapp_number?: string;
  linkedin_url?: string;
  github_url?: string;
  portfolio_url?: string;
  email?: string;
  show_email_in_cv?: boolean;
  location?: string;
  is_available: boolean;
  availability_text?: string;
  hero_cta_text?: string;
  contact_title?: string;
  contact_subtitle?: string;
  cv_updated_at?: string;
  impact_metrics?: ImpactMetric[];
}

export type ProfileUpdatePayload = Partial<Omit<Profile, "id">>;
