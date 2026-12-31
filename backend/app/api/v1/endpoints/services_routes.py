from fastapi import APIRouter, HTTPException, Depends
from typing import List
from pydantic import BaseModel
from app.schemas.portfolio_schema import ServiceSchema, ServiceUpdateSchema
from app.services.portfolio_service import portfolio_service
from app.api.v1.endpoints.projects_routes import verify_admin_key

router = APIRouter()

class ServiceReorderPayload(BaseModel):
    ordered_ids: List[int]

@router.get("", response_model=List[ServiceSchema])
def get_services():
    """
    Obtiene la lista de servicios de soporte y desarrollo.
    """
    return portfolio_service.get_all_services()

@router.put("/reorder", response_model=List[ServiceSchema])
def reorder_services(
    payload: ServiceReorderPayload,
    _auth: bool = Depends(verify_admin_key)
):
    """
    Reordena los servicios según la lista de IDs (requiere clave admin).
    """
    return portfolio_service.reorder_services(payload.ordered_ids)

@router.post("", response_model=ServiceSchema)
def create_service(
    service: ServiceSchema,
    _auth: bool = Depends(verify_admin_key)
):
    """
    Crea un nuevo servicio en el portafolio (requiere clave admin).
    """
    result = portfolio_service.create_service(service)
    if not result:
        raise HTTPException(status_code=400, detail="No se pudo crear el servicio.")
    return result

@router.put("/{service_id}", response_model=ServiceSchema)
def update_service(
    service_id: int,
    service: ServiceUpdateSchema,
    _auth: bool = Depends(verify_admin_key)
):
    """
    Actualiza un servicio existente (requiere clave admin).
    """
    result = portfolio_service.update_service(service_id, service)
    if not result:
        raise HTTPException(status_code=404, detail="Servicio no encontrado.")
    return result

@router.delete("/{service_id}")
def delete_service(
    service_id: int,
    _auth: bool = Depends(verify_admin_key)
):
    """
    Elimina un servicio del portafolio (requiere clave admin).
    """
    success = portfolio_service.delete_service(service_id)
    if not success:
        raise HTTPException(status_code=404, detail="No se pudo eliminar el servicio.")
    return {"status": "success", "message": f"Servicio {service_id} eliminado."}