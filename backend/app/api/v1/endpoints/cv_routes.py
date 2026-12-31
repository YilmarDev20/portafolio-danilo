from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, Request
from app.schemas.portfolio_schema import CVDigitalSchema
from app.services.portfolio_service import portfolio_service
from app.api.v1.endpoints.projects_routes import verify_admin_key

router = APIRouter()

@router.get("/digital", response_model=CVDigitalSchema)
def get_digital_cv():
    """
    Obtiene los datos estructurados del CV ATS digitalizado.
    """
    return portfolio_service.get_cv_digital()

@router.put("/digital", response_model=CVDigitalSchema)
def update_digital_cv(
    cv_data: CVDigitalSchema,
    _auth: bool = Depends(verify_admin_key)
):
    """
    Actualiza la redacción y síntesis del CV digital ATS (requiere clave admin).
    """
    raw = cv_data.model_dump(exclude_none=True)
    return portfolio_service.update_cv_digital(raw)

@router.post("/upload")
async def upload_cv_file(
    request: Request,
    file: UploadFile = File(...),
    _auth: bool = Depends(verify_admin_key)
):
    """
    Permite subir directamente un archivo PDF oficial de CV al servidor (requiere clave admin).
    """
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Solo se admiten archivos en formato PDF (.pdf)."
        )
    
    content = await file.read()
    if len(content) > 15 * 1024 * 1024: # 15 MB máximo
        raise HTTPException(
            status_code=400,
            detail="El archivo excede el tamaño máximo permitido de 15MB."
        )

    saved_url = portfolio_service.save_cv_pdf(content, file.filename)
    base_url = str(request.base_url).rstrip('/')
    full_url = saved_url if saved_url.startswith("http") else f"{base_url}{saved_url}"

    return {
        "message": "CV en PDF subido y configurado exitosamente",
        "relative_url": saved_url,
        "full_url": full_url
    }
