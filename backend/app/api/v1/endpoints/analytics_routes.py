from fastapi import APIRouter, Depends, Request, Query
from app.schemas.portfolio_schema import VisitTrackSchema
from app.services.portfolio_service import portfolio_service
from app.api.v1.endpoints.projects_routes import verify_admin_key

router = APIRouter()

@router.post("/visit")
def track_visit(visit: VisitTrackSchema, request: Request):
    """
    Registra una visita al portafolio o a una de sus secciones con hora exacta de Perú (UTC-5).
    """
    user_agent = (request.headers.get("user-agent") or "").lower()
    detected_device = (
        "Mobile"
        if any(k in user_agent for k in ("mobile", "android", "iphone", "ipad"))
        else (visit.device or "Desktop")
    )
    return portfolio_service.record_visit(
        section=visit.section,
        path=visit.path or "/",
        device=detected_device,
        referrer=visit.referrer,
    )

@router.get("/summary")
def get_analytics_summary(
    period: str = Query("all", description="Filtro: all, today, yesterday, last_week, last_month"),
    _auth: bool = Depends(verify_admin_key)
):
    """
    Devuelve el resumen de visitas filtrado por rango de fechas (hora de Perú).
    """
    return portfolio_service.get_analytics_summary(period=period)

@router.delete("/clear")
def clear_analytics(_auth: bool = Depends(verify_admin_key)):
    """
    Limpia el historial de visitas registrado (requiere clave admin).
    """
    portfolio_service.clear_analytics()
    return {"status": "success", "message": "Historial de visitas reiniciado."}
