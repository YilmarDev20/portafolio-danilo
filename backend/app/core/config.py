import os
from dotenv import load_dotenv
from supabase import create_client, Client

# Cargamos el archivo .env
load_dotenv()

class Settings:
    PROJECT_TITLE: str = "Portafolio de Danilo Yilmar"
    SUPABASE_URL: str = os.getenv("SUPABASE_URL")
    SUPABASE_KEY: str = os.getenv("SUPABASE_KEY")
    ADMIN_KEY: str = os.getenv("ADMIN_KEY", "danilo_admin_2026")
    ALLOWED_ORIGINS: list[str] = [
        origin.strip() 
        for origin in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",") 
        if origin.strip()
    ]

settings = Settings()

# Inicializamos el cliente una sola vez para toda la app
if not settings.SUPABASE_URL or not settings.SUPABASE_KEY:
    raise ValueError("❌ Faltan las credenciales de Supabase en el archivo .env")

supabase: Client = create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)