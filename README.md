# Portafolio Profesional — Danilo Mendoza

Aplicación web **Full-Stack** modular para portafolio profesional, vitrina de proyectos, certificaciones con vista ampliada y generador dinámico de **CV en formato ATS** (con exportación a PDF de texto real seleccionable e impresión A4).

---

## Arquitectura del Proyecto

### Frontend (`frontend/src/`) — Arquitectura por *Features*
* **`api/apiClient.ts`**: Cliente HTTP `axios` configurado con `VITE_API_URL` y helper `resolveAssetUrl()` para archivos estáticos.
* **`layouts/Navbar.tsx`**: Navegación responsiva.
* **`features/presentation/`**: Portada (`Hero.tsx`) con disponibilidad, métricas y llamados a la acción dinámicos.
* **`features/profile/`**: Gestión del perfil, identidad, redes y textos de presentación.
* **`features/portfolio/`**:
  * Componentes públicos: `Skills`, `ExperienceTimeline`, `CertificatesList` (con Lightbox), `ProjectList`, `ProjectDetailPage`, `ContactForm`, `Footer`.
  * Visor y exportador ATS: `CVViewerModal.tsx` + `utils/atsPdfGenerator.ts` (PDF vectorial de texto real con `jsPDF`).
* **`features/admin/`**: Panel de control protegido (`#admin`) con validación de clave en el servidor (`/portfolio/auth/verify`), subida de imágenes (`ImageUploader.tsx`), gestión de Proyectos, Experiencias, Habilidades, Certificados, Servicios, CV, Identidad, Contacto, Bandeja de Mensajes y Presentación/Disponibilidad.

### Backend (`backend/app/`) — Arquitectura por Capas (FastAPI)
* **`core/config.py`**: Carga de variables `.env` y cliente único de Supabase.
* **`schemas/portfolio_schema.py`**: Validación estricta con Pydantic.
* **`api/v1/endpoints/`**: Rutas separadas por dominio (`projects`, `experiences`, `skills`, `certificates`, `services`, `profile`, `cv`, `contact`, `upload`).
* **`services/portfolio_service.py`**: Lógica de negocio con Supabase + Supabase Storage (bucket `portfolio-assets`) y respaldo en caché JSON (`app/data/`) o almacenamiento local (`app/static/`).

---

## Ejecución en Desarrollo Local

### 1. Backend (FastAPI)
```powershell
cd backend
cp .env.example .env   # Configura SUPABASE_URL, SUPABASE_KEY, ADMIN_KEY, ALLOWED_ORIGINS
.\venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```
* Documentación interactiva Swagger: `http://127.0.0.1:8000/docs`

### 2. Frontend (React 19 + Vite)
```powershell
cd frontend
npm install
npm run dev
```
* Sitio local: `http://localhost:5173`

---

## Despliegue a Producción (Paso a Paso — Plan Gratuito)

### Paso 1: Base de Datos y Storage en Supabase
1. En **SQL Editor** de tu proyecto Supabase, ejecuta `backend/database_schema.sql`.
2. En **Storage**, crea un bucket público llamado `portfolio-assets` para que tus imágenes y PDFs subidos desde el Admin persistan en la nube.
3. Antes de abrir al público, ejecuta el bloque comentado **ENDURECIMIENTO DE SEGURIDAD PARA PRODUCCIÓN** al final de `backend/database_schema.sql` y usa tu clave `service_role` de Supabase en el backend.

### Paso 2: Backend en Render (Free)
1. Sube tu repositorio a GitHub (verificando que `.env` esté ignorado por `.gitignore`).
2. En [render.com](https://render.com) → **New Web Service** → selecciona tu repo:
   * **Root Directory:** `backend`
   * **Build Command:** `pip install -r requirements.txt`
   * **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
3. Configura las **Environment Variables**:
   * `SUPABASE_URL`: URL de tu proyecto Supabase
   * `SUPABASE_KEY`: tu clave `service_role` de Supabase
   * `ADMIN_KEY`: contraseña larga y segura (ej. 20+ caracteres)
   * `ALLOWED_ORIGINS`: URL final de tu frontend en Vercel (ej. `https://danilo-mendoza.vercel.app`)

### Paso 3: Frontend en Vercel (Free)
1. En [vercel.com](https://vercel.com) → **Add New Project** → importa el mismo repositorio:
   * **Root Directory:** `frontend`
   * **Framework Preset:** `Vite`
2. Agrega la variable de entorno:
   * `VITE_API_URL`: la URL de tu backend en Render (ej. `https://tu-api.onrender.com`, sin `/` al final).
3. Haz clic en **Deploy**.

### Paso 4: Dominio Propio (Opcional)
* Con el subdominio gratis de Vercel (`*.vercel.app`) ya tienes HTTPS listo para tu CV y LinkedIn.
* Si adquieres un dominio propio (ej. `.dev` o `.com`), solo agregas el dominio en **Vercel → Settings → Domains** y copias los registros DNS (`A` / `CNAME`) en tu registrador.
