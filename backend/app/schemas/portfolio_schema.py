from pydantic import BaseModel
from typing import List, Optional
from datetime import date

class ServiceSchema(BaseModel):
    id: Optional[int] = None
    name: str
    description: Optional[str] = None
    icon_name: Optional[str] = None

    class Config:
        from_attributes = True

class ServiceUpdateSchema(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    icon_name: Optional[str] = None

    class Config:
        from_attributes = True

class ProjectSchema(BaseModel):
    id: Optional[int] = None
    title: str
    description: Optional[str] = None
    category: str
    tech_used: List[str]
    image_url: Optional[str] = None
    gallery_urls: List[str] = []
    video_url: Optional[str] = None
    project_url: Optional[str] = None
    github_url: Optional[str] = None
    demo_links: List[dict] = []
    github_links: List[dict] = []
    video_links: List[dict] = []
    show_in_cv: bool = False
    challenge: Optional[str] = None
    solution: Optional[str] = None
    results: Optional[str] = None
    technical_summary: Optional[str] = None
    client_or_context: Optional[str] = None
    created_at: Optional[str] = None

    class Config:
        from_attributes = True

class ProjectUpdateSchema(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    tech_used: Optional[List[str]] = None
    image_url: Optional[str] = None
    gallery_urls: Optional[List[str]] = None
    video_url: Optional[str] = None
    project_url: Optional[str] = None
    github_url: Optional[str] = None
    demo_links: Optional[List[dict]] = None
    github_links: Optional[List[dict]] = None
    video_links: Optional[List[dict]] = None
    show_in_cv: Optional[bool] = None
    challenge: Optional[str] = None
    solution: Optional[str] = None
    results: Optional[str] = None
    technical_summary: Optional[str] = None
    client_or_context: Optional[str] = None

    class Config:
        from_attributes = True

class ProjectResponse(ProjectSchema):
    id: int
    created_at: str

class ContactMessageSchema(BaseModel):
    full_name: str
    email: str
    message_content: str

    class Config:
        from_attributes = True

class ContactMessageResponse(ContactMessageSchema):
    id: Optional[int] = None
    created_at: Optional[str] = None

class CertificateSchema(BaseModel):
    id: Optional[int] = None
    title: str
    issuer: str
    issue_date: Optional[date] = None
    certificate_url: Optional[str] = None
    image_url: Optional[str] = None
    credential_id: Optional[str] = None
    category: str = "TI"
    show_in_cv: bool = True
    sort_order: Optional[int] = 0

    class Config:
        from_attributes = True

class CertificateUpdateSchema(BaseModel):
    title: Optional[str] = None
    issuer: Optional[str] = None
    issue_date: Optional[date] = None
    certificate_url: Optional[str] = None
    image_url: Optional[str] = None
    credential_id: Optional[str] = None
    category: Optional[str] = None
    show_in_cv: Optional[bool] = None
    sort_order: Optional[int] = None

    class Config:
        from_attributes = True

class ProfileSchema(BaseModel):
    id: Optional[int] = 1
    full_name: str = "Danilo Mendoza"
    headline: str = "Ingeniero de Sistemas en formación & Especialista TI"
    bio: Optional[str] = "Especializado en infraestructura de redes (MikroTik, cableado estructurado), soporte técnico empresarial y desarrollo de software escalable. Residiendo en Pisco, Perú."
    avatar_url: Optional[str] = None
    cv_url: Optional[str] = None
    whatsapp_number: Optional[str] = "51900000000"
    linkedin_url: Optional[str] = "https://linkedin.com"
    github_url: Optional[str] = "https://github.com"
    portfolio_url: Optional[str] = None
    email: Optional[str] = "contacto@danilomendoza.dev"
    show_email_in_cv: bool = True
    location: Optional[str] = "Pisco, Perú"
    is_available: bool = True
    availability_text: Optional[str] = "Disponible para contratación & auditoría de TI"
    hero_cta_text: Optional[str] = "Contáctame"
    contact_title: Optional[str] = "¿Hablamos?"
    contact_subtitle: Optional[str] = "Disponible para oportunidades laborales, soporte técnico empresarial y proyectos de desarrollo."
    cv_updated_at: Optional[str] = "Actualizado 2026"
    impact_metrics: Optional[List[dict]] = None

    class Config:
        from_attributes = True

class ProfileUpdateSchema(BaseModel):
    full_name: Optional[str] = None
    headline: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None
    cv_url: Optional[str] = None
    whatsapp_number: Optional[str] = None
    linkedin_url: Optional[str] = None
    github_url: Optional[str] = None
    portfolio_url: Optional[str] = None
    email: Optional[str] = None
    show_email_in_cv: Optional[bool] = None
    location: Optional[str] = None
    is_available: Optional[bool] = None
    availability_text: Optional[str] = None
    hero_cta_text: Optional[str] = None
    contact_title: Optional[str] = None
    contact_subtitle: Optional[str] = None
    cv_updated_at: Optional[str] = None
    impact_metrics: Optional[List[dict]] = None

    class Config:
        from_attributes = True

class ExperienceSchema(BaseModel):
    id: Optional[int] = None
    period: str
    role: str
    organization: str
    location: Optional[str] = "Pisco, Perú"
    type: str = "work"
    achievements: List[str] = []
    skills: List[str] = []

    class Config:
        from_attributes = True

class ExperienceCreateSchema(BaseModel):
    period: str
    role: str
    organization: str
    location: Optional[str] = "Pisco, Perú"
    type: str = "work"
    achievements: List[str] = []
    skills: List[str] = []

class ExperienceUpdateSchema(BaseModel):
    period: Optional[str] = None
    role: Optional[str] = None
    organization: Optional[str] = None
    location: Optional[str] = None
    type: Optional[str] = None
    achievements: Optional[List[str]] = None
    skills: Optional[List[str]] = None

class SkillCategorySchema(BaseModel):
    id: Optional[int] = None
    title: str
    skills: List[str] = []

    class Config:
        from_attributes = True

class CVDigitalSchema(BaseModel):
    summary: Optional[str] = None
    education: Optional[List[dict]] = None
    languages: Optional[List[dict]] = None
    certifications_highlight: Optional[List[str]] = None
    core_competencies: Optional[List[str]] = None
    use_portfolio_experiences: bool = True
    cv_theme: Optional[str] = "navy"

class VisitTrackSchema(BaseModel):
    section: str = "inicio"
    path: Optional[str] = "/"
    device: Optional[str] = "Desktop"
    referrer: Optional[str] = None