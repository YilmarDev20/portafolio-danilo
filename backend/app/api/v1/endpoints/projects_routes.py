from fastapi import APIRouter, HTTPException, Header, Depends, status
from typing import List, Optional
from pydantic import BaseModel
from app.schemas.portfolio_schema import ProjectSchema, ProjectUpdateSchema, ProjectResponse
from app.services.portfolio_service import portfolio_service
from app.core.config import settings

router = APIRouter()

def verify_admin_key(
    x_admin_key: Optional[str] = Header(None, alias="X-Admin-Key"),
    authorization: Optional[str] = Header(None, alias="Authorization")
):
    token = x_admin_key
    if not token and authorization:
        if authorization.startswith("Bearer "):
            token = authorization.replace("Bearer ", "").strip()
        else:
            token = authorization.strip()
    
    if not token or token != settings.ADMIN_KEY:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Acceso no autorizado. Se requiere clave de administrador válida."
        )
    return True

class ProjectReorderPayload(BaseModel):
    ordered_ids: List[int]

@router.get("", response_model=List[ProjectResponse])
def get_projects():
    """
    Obtiene todos los proyectos destacados del portafolio.
    """
    return portfolio_service.get_all_projects()

@router.put("/reorder", response_model=List[ProjectResponse])
def reorder_projects(
    payload: ProjectReorderPayload,
    _auth: bool = Depends(verify_admin_key)
):
    """
    Reordena los proyectos publicados según la lista de IDs (requiere clave admin).
    """
    return portfolio_service.reorder_projects(payload.ordered_ids)

@router.get("/{project_id}", response_model=ProjectResponse)
def get_project(project_id: int):
    """
    Obtiene un proyecto específico por su ID.
    """
    project = portfolio_service.get_project_by_id(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Proyecto no encontrado")
    return project

@router.post("", response_model=ProjectResponse)
def add_project(project: ProjectSchema, _auth: bool = Depends(verify_admin_key)):
    """
    Permite registrar un nuevo proyecto en el sistema (requiere clave admin).
    """
    result = portfolio_service.create_project(project)
    if not result:
        raise HTTPException(
            status_code=400, 
            detail="No se pudo crear el proyecto en la base de datos"
        )
    return result

@router.put("/{project_id}", response_model=ProjectResponse)
def update_project(project_id: int, project: ProjectUpdateSchema, _auth: bool = Depends(verify_admin_key)):
    """
    Actualiza la información de un proyecto existente (requiere clave admin).
    """
    result = portfolio_service.update_project(project_id, project)
    if not result:
        raise HTTPException(
            status_code=400,
            detail="No se pudo actualizar el proyecto o no existe."
        )
    return result

@router.delete("/{project_id}")
def delete_project(project_id: int, _auth: bool = Depends(verify_admin_key)):
    """
    Elimina un proyecto del portafolio (requiere clave admin).
    """
    success = portfolio_service.delete_project(project_id)
    if not success:
        raise HTTPException(
            status_code=400,
            detail="No se pudo eliminar el proyecto o ya no existe."
        )
    return {"status": "success", "message": f"Proyecto {project_id} eliminado exitosamente."}