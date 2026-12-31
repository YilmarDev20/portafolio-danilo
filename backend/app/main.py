# app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1.portfolio_routes import router as portfolio_router

app = FastAPI(title="Danilo Portfolio API")

from app.core.config import settings

# Configuración de CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

import os
from fastapi.staticfiles import StaticFiles

STATIC_DIR = os.path.join(os.path.dirname(__file__), "static")
os.makedirs(os.path.join(STATIC_DIR, "cv"), exist_ok=True)
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

# IMPORTANTE: No le pongas prefix aquí si el router YA LO TIENE
# Si tu portfolio_routes.py tiene prefix="/portfolio", déjalo así:
app.include_router(portfolio_router)

@app.get("/")
async def root():
    return {"message": "API Operativa"}