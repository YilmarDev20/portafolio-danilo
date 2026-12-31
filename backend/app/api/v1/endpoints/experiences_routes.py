from fastapi import APIRouter, HTTPException, Depends
from typing import List
from pydantic import BaseModel
from app.schemas.portfolio_schema import (
    ExperienceSchema,
    ExperienceCreateSchema,
    ExperienceUpdateSchema
)
from app.services.portfolio_service import portfolio_service
from app.api.v1.endpoints.projects_routes import verify_admin_key

router = APIRouter()

class ExperienceReorderPayload(BaseModel):
    ordered_ids: List[int]

@router.get("", response_model=List[ExperienceSchema])
def get_experiences():
    """
    Obtiene la lista de experiencias profesionales y académicas.
    """
    return portfolio_service.get_all_experiences()

@router.put("/reorder", response_model=List[ExperienceSchema])
def reorder_experiences(
    payload: ExperienceReorderPayload,
    _auth: bool = Depends(verify_admin_key)
):
    """
    Reordena las experiencias según la lista de IDs proporcionada (requiere clave admin).
    """
    return portfolio_service.reorder_experiences(payload.ordered_ids)

@router.post("", response_model=ExperienceSchema)
def create_experience(
    exp: ExperienceCreateSchema,
    _auth: bool = Depends(verify_admin_key)
):
    """
    Crea una nueva experiencia laboral o de proyecto (requiere clave admin).
    """
    created = portfolio_service.create_experience(exp)
    if not created:
        raise HTTPException(status_code=400, detail="No se pudo registrar la experiencia.")
    return created

@router.put("/{exp_id}", response_model=ExperienceSchema)
def update_experience(
    exp_id: int,
    exp: ExperienceUpdateSchema,
    _auth: bool = Depends(verify_admin_key)
):
    """
    Actualiza una experiencia existente por ID (requiere clave admin).
    """
    updated = portfolio_service.update_experience(exp_id, exp)
    if not updated:
        raise HTTPException(status_code=404, detail="Experiencia no encontrada.")
    return updated

@router.delete("/{exp_id}")
def delete_experience(
    exp_id: int,
    _auth: bool = Depends(verify_admin_key)
):
    """
    Elimina una experiencia por ID (requiere clave admin).
    """
    success = portfolio_service.delete_experience(exp_id)
    if not success:
        raise HTTPException(status_code=404, detail="No se pudo eliminar la experiencia.")
    return {"message": "Experiencia eliminada exitosamente", "id": exp_id}
