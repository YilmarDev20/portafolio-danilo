from fastapi import APIRouter, Depends
from app.api.v1.endpoints import (
    services_routes,
    projects_routes,
    certificates_routes,
    contact_routes,
    profile_routes,
    experiences_routes,
    skills_routes,
    cv_routes,
    upload_routes,
    analytics_routes
)

# Creamos el enrutador central del portafolio
router = APIRouter(prefix="/portfolio")

@router.get("/auth/verify")
def verify_admin_session(_auth: bool = Depends(projects_routes.verify_admin_key)):
    """
    Valida que la clave de administrador ingresada sea correcta.
    """
    return {"valid": True}

# Montamos cada sub-enrutador de forma independiente
router.include_router(services_routes.router, prefix="/services", tags=["Services"])
router.include_router(projects_routes.router, prefix="/projects", tags=["Projects"])
router.include_router(certificates_routes.router, prefix="/certificates", tags=["Certificates"])
router.include_router(contact_routes.router, prefix="/contact", tags=["Contact"])
router.include_router(profile_routes.router, prefix="/profile", tags=["Profile"])
router.include_router(experiences_routes.router, prefix="/experiences", tags=["Experiences"])
router.include_router(skills_routes.router, prefix="/skills", tags=["Skills"])
router.include_router(cv_routes.router, prefix="/cv", tags=["CV"])
router.include_router(upload_routes.router, prefix="/upload", tags=["Upload"])
router.include_router(analytics_routes.router, prefix="/analytics", tags=["Analytics"])