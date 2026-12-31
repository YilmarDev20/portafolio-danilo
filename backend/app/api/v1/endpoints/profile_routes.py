from fastapi import APIRouter, HTTPException, Depends
from app.schemas.portfolio_schema import ProfileSchema, ProfileUpdateSchema
from app.services.portfolio_service import portfolio_service
from app.api.v1.endpoints.projects_routes import verify_admin_key

router = APIRouter()

@router.get("", response_model=ProfileSchema)
def get_profile():
    """
    Obtiene la información pública del perfil profesional de Danilo.
    """
    return portfolio_service.get_profile()

@router.put("", response_model=ProfileSchema)
def update_profile(
    profile: ProfileUpdateSchema, 
    _auth: bool = Depends(verify_admin_key)
):
    """
    Actualiza la información personal, foto, redes, CV y WhatsApp (requiere clave admin).
    """
    result = portfolio_service.update_profile(profile)
    if not result:
        raise HTTPException(
            status_code=400,
            detail="No se pudo actualizar el perfil en la base de datos"
        )
    return result
