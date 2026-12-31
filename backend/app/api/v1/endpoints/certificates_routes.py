from fastapi import APIRouter, HTTPException, Depends
from typing import List
from pydantic import BaseModel
from app.schemas.portfolio_schema import CertificateSchema, CertificateUpdateSchema
from app.services.portfolio_service import portfolio_service
from app.api.v1.endpoints.projects_routes import verify_admin_key

router = APIRouter()

class ReorderPayload(BaseModel):
    ordered_ids: List[int]

@router.get("", response_model=List[CertificateSchema])
def get_certificates():
    """
    Obtiene la lista de certificados de soporte, redes y desarrollo.
    """
    return portfolio_service.get_all_certificates()

@router.put("/reorder", response_model=List[CertificateSchema])
def reorder_certificates(
    payload: ReorderPayload,
    _auth: bool = Depends(verify_admin_key)
):
    """
    Reordena los certificados según la lista de IDs (requiere clave admin).
    """
    return portfolio_service.reorder_certificates(payload.ordered_ids)

@router.post("", response_model=CertificateSchema)
def create_certificate(
    cert: CertificateSchema,
    _auth: bool = Depends(verify_admin_key)
):
    """
    Registra un nuevo certificado en el portafolio (requiere clave admin).
    """
    result = portfolio_service.create_certificate(cert)
    if not result:
        raise HTTPException(status_code=400, detail="No se pudo crear el certificado.")
    return result

@router.put("/{certificate_id}", response_model=CertificateSchema)
def update_certificate(
    certificate_id: int,
    cert: CertificateUpdateSchema,
    _auth: bool = Depends(verify_admin_key)
):
    """
    Actualiza un certificado existente (requiere clave admin).
    """
    result = portfolio_service.update_certificate(certificate_id, cert)
    if not result:
        raise HTTPException(status_code=404, detail="Certificado no encontrado.")
    return result

@router.delete("/{certificate_id}")
def delete_certificate(
    certificate_id: int,
    _auth: bool = Depends(verify_admin_key)
):
    """
    Elimina un certificado del portafolio (requiere clave admin).
    """
    success = portfolio_service.delete_certificate(certificate_id)
    if not success:
        raise HTTPException(status_code=404, detail="No se pudo eliminar el certificado.")
    return {"status": "success", "message": f"Certificado {certificate_id} eliminado."}