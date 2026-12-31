export interface CVLanguage {
  language: string;
  level: string;
}

export interface CVEducation {
  degree: string;
  institution: string;
  period: string;
  location: string;
}

export interface CVDigital {
  summary?: string;
  languages?: CVLanguage[];
  education?: CVEducation[];
  certifications_highlight?: string[];
  core_competencies?: string[];
  use_portfolio_experiences?: boolean;
}
