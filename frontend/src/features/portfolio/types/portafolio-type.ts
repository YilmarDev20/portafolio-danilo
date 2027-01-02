// Estructura de los servicios (Soporte, Redes, Software)
export interface Service {
  id: number;
  name: string;
  description: string;
  icon_name: string;
}

export interface ProjectLinkItem {
  label: string;
  url: string;
}

// Estructura de tus proyectos realizados
export interface Project {
  id: number;
  title: string;
  description: string;
  category: string;
  tech_used: string[];
  image_url: string;
  gallery_urls?: string[]; // Añadido para el soporte multimedia
  video_url?: string;      // Añadido para demos de video
  project_url?: string;
  github_url?: string;     // Enlace al repositorio GitHub
  demo_links?: ProjectLinkItem[];
  github_links?: ProjectLinkItem[];
  video_links?: ProjectLinkItem[];
  show_in_cv?: boolean;    // Opcional: incluir en el CV ATS
  challenge?: string;
  solution?: string;
  results?: string;
  technical_summary?: string;
  client_or_context?: string;
  created_at: string;
}

// Nueva estructura para tus Certificados
export interface Certificate {
  id: number;
  title: string;
  issuer: string;
  issue_date?: string;     // En formato YYYY-MM-DD
  certificate_url?: string; // Enlace público de verificación o PDF
  image_url?: string;       // Imagen o diploma visual del certificado
  credential_id?: string;   // ID de credencial para verificación
  category: string;
  show_in_cv?: boolean;     // Mostrar u ocultar en el CV ATS
  sort_order?: number;
  created_at?: string;
}

export interface ContactMessage {
  id: number;
  full_name: string;
  email: string;
  message_content: string;
  created_at?: string;
}