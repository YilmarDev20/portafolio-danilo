export interface ProjectFormData {
  title: string;
  description: string;
  category: string;
  tech_used: string[];
  image_url: string;
  gallery_urls: string[];
  video_url: string;
  project_url: string;
  github_url: string;
  show_in_cv?: boolean;
  challenge?: string;
  solution?: string;
  results?: string;
  technical_summary?: string;
  client_or_context?: string;
}

export interface AdminStats {
  totalProjects: number;
  categoriesCount: Record<string, number>;
  withVideoCount: number;
  withGalleryCount: number;
}
