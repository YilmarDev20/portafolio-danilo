from fastapi import APIRouter, HTTPException, Depends
from typing import List
from app.schemas.portfolio_schema import ContactMessageSchema, ContactMessageResponse
from app.services.portfolio_service import portfolio_service
from app.api.v1.endpoints.projects_routes import verify_admin_key

router = APIRouter()

@router.post("")
def send_message(message: ContactMessageSchema):
    """
    Recibe un mensaje del formulario de contacto y lo almacena en Supabase.
    """
    result = portfolio_service.create_message(message)
    if not result:
        raise HTTPException(
            status_code=400, 
            detail="Error al procesar el mensaje. Inténtelo más tarde."
        )
    return {"status": "success", "message": "Mensaje recibido correctamente", "data": result}

@router.get("", response_model=List[ContactMessageResponse])
def list_messages(_auth: bool = Depends(verify_admin_key)):
    """
    Lista los mensajes recibidos desde el formulario de contacto (requiere clave admin).
    """
    return portfolio_service.get_all_messages()

@router.delete("/{message_id}")
def delete_message(message_id: int, _auth: bool = Depends(verify_admin_key)):
    """
    Elimina un mensaje de contacto (requiere clave admin).
    """
    success = portfolio_service.delete_message(message_id)
    if not success:
        raise HTTPException(status_code=404, detail="Mensaje no encontrado.")
    return {"status": "success", "message": f"Mensaje {message_id} eliminado."}