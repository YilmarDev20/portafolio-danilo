from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, Request, Query
from app.services.portfolio_service import portfolio_service
from app.api.v1.endpoints.projects_routes import verify_admin_key

router = APIRouter()

ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}
MAX_IMAGE_SIZE = 10 * 1024 * 1024  # 10 MB

@router.post("/image")
async def upload_image(
    request: Request,
    file: UploadFile = File(...),
    folder: str = Query("general", description="Subcarpeta de destino (projects, certificates, avatars, general)"),
    _auth: bool = Depends(verify_admin_key)
):
    """
    Sube una imagen al almacenamiento estático del servidor (requiere clave admin).
    """
    filename = file.filename or ""
    ext = f".{filename.rsplit('.', 1)[-1].lower()}" if "." in filename else ""
    if ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Formato no permitido. Usa JPG, PNG, WEBP o GIF."
        )

    content = await file.read()
    if len(content) > MAX_IMAGE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="La imagen supera el tamaño máximo permitido de 10 MB."
        )

    saved_url = portfolio_service.save_uploaded_image(content, filename, folder=folder)
    base_url = str(request.base_url).rstrip("/")
    full_url = saved_url if saved_url.startswith("http") else f"{base_url}{saved_url}"

    return {
        "message": "Imagen subida exitosamente",
        "relative_url": saved_url,
        "full_url": full_url,
    }
