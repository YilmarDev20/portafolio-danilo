from fastapi import APIRouter, HTTPException, Depends
from typing import List
from app.schemas.portfolio_schema import SkillCategorySchema
from app.services.portfolio_service import portfolio_service
from app.api.v1.endpoints.projects_routes import verify_admin_key

router = APIRouter()

@router.get("", response_model=List[SkillCategorySchema])
def get_skills():
    """
    Obtiene las categorías y lista de habilidades del stack técnico.
    """
    return portfolio_service.get_all_skills()

@router.put("", response_model=List[SkillCategorySchema])
def update_skills(
    skills_data: List[SkillCategorySchema],
    _auth: bool = Depends(verify_admin_key)
):
    """
    Actualiza el conjunto completo de categorías y habilidades técnicas (requiere clave admin).
    """
    try:
        raw_list = [item.model_dump() for item in skills_data]
        updated = portfolio_service.update_all_skills(raw_list)
        return updated
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error al actualizar habilidades: {e}")
