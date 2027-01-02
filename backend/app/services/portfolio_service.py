import os
import json
import re
import uuid
from datetime import datetime, timezone, timedelta
from app.core.config import supabase
from app.schemas.portfolio_schema import (
    ProjectSchema,
    ServiceSchema,
    ContactMessageSchema,
    CertificateSchema,
)
from typing import List

CACHE_DIR = os.path.join(os.path.dirname(__file__), "..", "data")
os.makedirs(CACHE_DIR, exist_ok=True)

PROFILE_CACHE_FILE = os.path.join(CACHE_DIR, "profile_cache.json")
EXPERIENCES_CACHE_FILE = os.path.join(CACHE_DIR, "experiences_cache.json")
SKILLS_CACHE_FILE = os.path.join(CACHE_DIR, "skills_cache.json")
CV_DIGITAL_CACHE_FILE = os.path.join(CACHE_DIR, "cv_digital_cache.json")
CERTIFICATES_CACHE_FILE = os.path.join(CACHE_DIR, "certificates_cache.json")
PROJECTS_CACHE_FILE = os.path.join(CACHE_DIR, "projects_cache.json")
SERVICES_CACHE_FILE = os.path.join(CACHE_DIR, "services_cache.json")
MESSAGES_CACHE_FILE = os.path.join(CACHE_DIR, "messages_cache.json")
ANALYTICS_CACHE_FILE = os.path.join(CACHE_DIR, "analytics_cache.json")

PERU_TZ = timezone(timedelta(hours=-5))

DEFAULT_PROFILE = {
    "id": 1,
    "full_name": "Danilo Mendoza",
    "headline": "Ingeniero de Sistemas en formación & Especialista TI",
    "bio": "Especializado en infraestructura de redes (MikroTik, cableado estructurado), soporte técnico empresarial y desarrollo de software escalable. Residiendo en Pisco, Perú.",
    "avatar_url": None,
    "cv_url": None,
    "whatsapp_number": "51900000000",
    "linkedin_url": "https://linkedin.com",
    "github_url": "https://github.com",
    "portfolio_url": "",
    "email": "contacto@danilomendoza.dev",
    "show_email_in_cv": True,
    "location": "Pisco, Perú",
    "is_available": True,
    "availability_text": "Disponible para contratación & auditoría de TI",
    "hero_cta_text": "Contáctame",
    "contact_title": "¿Hablamos?",
    "contact_subtitle": "Disponible para oportunidades laborales, soporte técnico empresarial y proyectos de desarrollo.",
    "cv_updated_at": "Actualizado 2026",
    "impact_metrics": [
        {"value": "+15", "label": "Proyectos & Redes MikroTik"},
        {"value": "+50", "label": "Equipos & Servidores Mantenidos"},
        {"value": "99.9%", "label": "Disponibilidad & Uptime"},
        {"value": "100%", "label": "Compromiso & Entrega a Tiempo"},
    ],
}

DEFAULT_EXPERIENCES = [
    {
        "id": 1,
        "period": "2023 — Presente",
        "role": "Especialista en Infraestructura, Redes & Soporte TI",
        "organization": "Servicios Técnicos Corporativos & Consultoría",
        "location": "Pisco, Ica, Perú",
        "type": "work",
        "achievements": [
            "Configuración y administración de routers MikroTik mediante WinBox: despliegue de balanceo de carga Failover (doble WAN), segmentación de red mediante VLANs y reglas de Firewall.",
            "Despliegue de enlaces VPN seguros (WireGuard y OpenVPN) para conexión remota de sucursales y personal administrativo.",
            "Mantenimiento preventivo y correctivo de hardware: diagnóstico electrónico de placas base, repotenciación de servidores y soporte a periféricos industriales.",
            "Mapeo y optimización de redes LAN con cableado estructurado Cat6, reduciendo la latencia y eliminando cuellos de botella."
        ],
        "skills": ["MikroTik", "WinBox", "VLANs", "Failover", "VPNs", "Windows Server", "Hardware PC"]
    },
    {
        "id": 2,
        "period": "2024 — Presente",
        "role": "Desarrollador de Software Fullstack & APIs",
        "organization": "Proyectos de Sistemas & Arquitectura Web",
        "location": "Remoto / Pisco",
        "type": "project",
        "achievements": [
            "Diseño y desarrollo de APIs RESTful de alto rendimiento utilizando FastAPI, Python y Pydantic con validación de datos estricta.",
            "Integración de bases de datos PostgreSQL en la nube (Supabase) con políticas de seguridad a nivel de fila (Row Level Security).",
            "Construcción de interfaces de usuario reactivas con React 19, TypeScript y Tailwind CSS bajo el patrón de arquitectura por Features.",
            "Implementación de paneles de administración protegidos para la gestión dinámica de contenidos multimedia (CRUD)."
        ],
        "skills": ["FastAPI", "Python", "React 19", "TypeScript", "PostgreSQL", "Supabase", "Git"]
    },
    {
        "id": 3,
        "period": "En formación avanzada",
        "role": "Estudiante de Ingeniería de Sistemas e Informática",
        "organization": "Universidad Tecnológica del Perú (UTP)",
        "location": "Pisco / Ica, Perú",
        "type": "education",
        "achievements": [
            "Sólida base en algoritmos, estructuras de datos, patrones de diseño de software y metodologías ágiles (Scrum).",
            "Diseño y normalización de bases de datos relacionales (PostgreSQL, MySQL) y desarrollo en Java con Spring Boot.",
            "Participación activa en proyectos de resolución de problemas tecnológicos aplicados a la productividad de empresas locales."
        ],
        "skills": ["Java", "Spring Boot", "Bases de Datos SQL", "Arquitectura de Software", "Scrum"]
    }
]

DEFAULT_SKILLS = [
    {
        "id": 1,
        "title": "Desarrollo Fullstack",
        "skills": ["Java", "Spring Boot", "Python", "FastAPI", "React", "TypeScript", "Tailwind CSS", "Git"]
    },
    {
        "id": 2,
        "title": "Infraestructura & Redes",
        "skills": ["MikroTik", "WinBox", "Configuración LAN/WAN", "VLANs", "Failover", "VPN WireGuard", "TCP/IP"]
    },
    {
        "id": 3,
        "title": "Soporte & Hardware",
        "skills": ["Mantenimiento PC", "Reparación Impresoras", "Windows Server", "Linux Ubuntu/Debian", "Diagnóstico Electrónico"]
    }
]

DEFAULT_CV_DIGITAL = {
    "summary": "",
    "core_competencies": [
        "MikroTik RouterOS & WinBox",
        "FastAPI & Python",
        "React 19 & TypeScript",
        "PostgreSQL & Supabase",
        "Cableado Estructurado Cat6",
        "Soporte TI & Servidores"
    ],
    "languages": [
        {"language": "Español", "level": "Nativo"},
        {"language": "Inglés", "level": "Técnico B1 (Lectura técnica & desarrollo)"}
    ],
    "education": [
        {
            "degree": "Ingeniería de Sistemas e Informática",
            "institution": "Universidad Tecnológica del Perú (UTP)",
            "period": "En formación avanzada (2021 — Presente)",
            "location": "Pisco / Ica, Perú"
        }
    ],
    "use_portfolio_experiences": True
}

def _load_cached_profile() -> dict:
    try:
        if os.path.exists(PROFILE_CACHE_FILE):
            with open(PROFILE_CACHE_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
                return {**DEFAULT_PROFILE, **data}
    except Exception:
        pass
    return dict(DEFAULT_PROFILE)

def _save_cached_profile(data: dict) -> None:
    try:
        with open(PROFILE_CACHE_FILE, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
    except Exception as e:
        print(f"⚠️ Error al guardar profile_cache.json: {e}")

def _load_cached_experiences() -> List[dict]:
    try:
        if os.path.exists(EXPERIENCES_CACHE_FILE):
            with open(EXPERIENCES_CACHE_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
                if isinstance(data, list) and len(data) > 0:
                    return data
    except Exception:
        pass
    return list(DEFAULT_EXPERIENCES)

def _save_cached_experiences(data: List[dict]) -> None:
    try:
        with open(EXPERIENCES_CACHE_FILE, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
    except Exception as e:
        print(f"⚠️ Error al guardar experiences_cache.json: {e}")

def _load_cached_skills() -> List[dict]:
    try:
        if os.path.exists(SKILLS_CACHE_FILE):
            with open(SKILLS_CACHE_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
                if isinstance(data, list) and len(data) > 0:
                    return data
    except Exception:
        pass
    return list(DEFAULT_SKILLS)

def _save_cached_skills(data: List[dict]) -> None:
    try:
        with open(SKILLS_CACHE_FILE, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
    except Exception as e:
        print(f"⚠️ Error al guardar skills_cache.json: {e}")

def _load_cached_cv_digital() -> dict:
    try:
        if os.path.exists(CV_DIGITAL_CACHE_FILE):
            with open(CV_DIGITAL_CACHE_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
                return {**DEFAULT_CV_DIGITAL, **data}
    except Exception:
        pass
    return dict(DEFAULT_CV_DIGITAL)

def _save_cached_cv_digital(data: dict) -> None:
    try:
        with open(CV_DIGITAL_CACHE_FILE, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
    except Exception as e:
        print(f"⚠️ Error al guardar cv_digital_cache.json: {e}")

def _load_list_cache(file_path: str) -> List[dict]:
    try:
        if os.path.exists(file_path):
            with open(file_path, "r", encoding="utf-8") as f:
                data = json.load(f)
                if isinstance(data, list):
                    return data
    except Exception:
        pass
    return []

def _save_list_cache(file_path: str, data: List[dict]) -> None:
    try:
        with open(file_path, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2, default=str)
    except Exception as e:
        print(f"⚠️ Error al guardar caché {os.path.basename(file_path)}: {e}")

def _sort_with_cached_order(items: List[dict], cached: List[dict]) -> List[dict]:
    cached_order = {e.get("id"): idx for idx, e in enumerate(cached) if e.get("id") is not None}
    return sorted(
        items,
        key=lambda x: (
            x.get("sort_order")
            if isinstance(x.get("sort_order"), int) and x.get("sort_order") > 0
            else cached_order.get(x.get("id"), 9999),
            x.get("id") or 0,
        ),
    )

def _reorder_collection(
    table_name: str,
    cache_file: str,
    current_items: List[dict],
    ordered_ids: List[int],
) -> List[dict]:
    by_id = {e.get("id"): e for e in current_items if e.get("id") is not None}
    reordered: List[dict] = []
    seen = set()
    for idx, eid in enumerate(ordered_ids, start=1):
        if eid in by_id and eid not in seen:
            reordered.append({**by_id[eid], "sort_order": idx})
            seen.add(eid)
    for item in current_items:
        eid = item.get("id")
        if eid not in seen:
            reordered.append({**item, "sort_order": len(reordered) + 1})

    _save_list_cache(cache_file, reordered)
    try:
        for item in reordered:
            if item.get("id") is not None:
                supabase.table(table_name).update(
                    {"sort_order": item["sort_order"]}
                ).eq("id", item["id"]).execute()
    except Exception:
        pass
    return reordered

class PortfolioService:
    @staticmethod
    def get_all_services() -> List[dict]:
        cached = _load_list_cache(SERVICES_CACHE_FILE)
        try:
            response = supabase.table("services").select("*").order("id", desc=False).execute()
            if response.data is not None:
                ordered = _sort_with_cached_order(list(response.data), cached)
                _save_list_cache(SERVICES_CACHE_FILE, ordered)
                return ordered
            return cached
        except Exception as e:
            print(f"⚠️ Error al consultar tabla 'services' en Supabase: {e}")
            return cached

    @staticmethod
    def reorder_services(ordered_ids: List[int]) -> List[dict]:
        current = PortfolioService.get_all_services()
        return _reorder_collection("services", SERVICES_CACHE_FILE, current, ordered_ids)

    @staticmethod
    def create_service(service_data: ServiceSchema) -> dict:
        cached = _load_list_cache(SERVICES_CACHE_FILE)
        data = service_data.model_dump(exclude_none=True)
        try:
            response = supabase.table("services").insert(data).execute()
            if response.data:
                created = response.data[0]
                cached.append(created)
                _save_list_cache(SERVICES_CACHE_FILE, cached)
                return created
        except Exception as e:
            print(f"⚠️ Error al crear servicio en Supabase (usando caché local): {e}")

        next_id = max([s.get("id", 0) for s in cached] + [0]) + 1
        data["id"] = next_id
        cached.append(data)
        _save_list_cache(SERVICES_CACHE_FILE, cached)
        return data

    @staticmethod
    def update_service(service_id: int, service_data) -> dict:
        cached = _load_list_cache(SERVICES_CACHE_FILE)
        update_dict = service_data.model_dump(exclude_none=True)
        updated_item = None
        for i, item in enumerate(cached):
            if item.get("id") == service_id:
                cached[i] = {**item, **update_dict}
                updated_item = cached[i]
                break

        try:
            response = supabase.table("services").update(update_dict).eq("id", service_id).execute()
            if response.data:
                updated_item = response.data[0]
        except Exception as e:
            print(f"⚠️ Error al actualizar servicio en Supabase: {e}")

        if updated_item:
            _save_list_cache(SERVICES_CACHE_FILE, cached)
            return updated_item
        return {}

    @staticmethod
    def delete_service(service_id: int) -> bool:
        cached = _load_list_cache(SERVICES_CACHE_FILE)
        new_cached = [s for s in cached if s.get("id") != service_id]
        _save_list_cache(SERVICES_CACHE_FILE, new_cached)
        try:
            response = supabase.table("services").delete().eq("id", service_id).execute()
            if response.data:
                return True
        except Exception as e:
            print(f"⚠️ Error al eliminar servicio en Supabase: {e}")
        return len(new_cached) < len(cached)

    @staticmethod
    def get_all_projects() -> List[dict]:
        cached = _load_list_cache(PROJECTS_CACHE_FILE)
        try:
            response = supabase.table("projects").select("*").order("created_at", desc=True).execute()
            projects = response.data or []
            for p in projects:
                if p.get('gallery_urls') is None:
                    p['gallery_urls'] = []
            ordered = _sort_with_cached_order(projects, cached)
            _save_list_cache(PROJECTS_CACHE_FILE, ordered)
            return ordered
        except Exception as e:
            print(f"⚠️ Error al consultar tabla 'projects' en Supabase: {e}")
            return cached

    @staticmethod
    def reorder_projects(ordered_ids: List[int]) -> List[dict]:
        current = PortfolioService.get_all_projects()
        return _reorder_collection("projects", PROJECTS_CACHE_FILE, current, ordered_ids)

    @staticmethod
    def get_project_by_id(project_id: int):
        try:
            response = supabase.table("projects").select("*").eq("id", project_id).execute()
            if response.data and len(response.data) > 0:
                project = response.data[0]
                if project.get('gallery_urls') is None:
                    project['gallery_urls'] = []
                return project
            return None
        except Exception as e:
            print(f"Error al obtener proyecto por ID: {e}")
            return None

    @staticmethod
    def create_project(project_data: ProjectSchema) -> dict:
        data = project_data.model_dump(exclude_none=True)
        extra_keys = {"show_in_cv", "challenge", "solution", "results", "technical_summary", "client_or_context", "demo_links", "github_links", "video_links"}
        try:
            response = supabase.table("projects").insert(data).execute()
            if response.data:
                return response.data[0]
        except Exception as e:
            if any(k in data for k in extra_keys):
                try:
                    base_data = {k: v for k, v in data.items() if k not in extra_keys}
                    response = supabase.table("projects").insert(base_data).execute()
                    if response.data:
                        row = {**response.data[0], **{k: data[k] for k in extra_keys if k in data}}
                        cached = _load_list_cache(PROJECTS_CACHE_FILE)
                        _save_list_cache(PROJECTS_CACHE_FILE, [row, *cached])
                        return row
                except Exception:
                    pass
            print(f"Error al crear proyecto: {e}")
        return {}

    @staticmethod
    def update_project(project_id: int, project_data) -> dict:
        data = project_data.model_dump(exclude_none=True)
        extra_keys = {"show_in_cv", "challenge", "solution", "results", "technical_summary", "client_or_context", "demo_links", "github_links", "video_links"}
        try:
            response = supabase.table("projects").update(data).eq("id", project_id).execute()
            if response.data:
                return response.data[0]
        except Exception as e:
            if any(k in data for k in extra_keys):
                try:
                    base_data = {k: v for k, v in data.items() if k not in extra_keys}
                    if base_data:
                        response = supabase.table("projects").update(base_data).eq("id", project_id).execute()
                        base_row = response.data[0] if response.data else {"id": project_id}
                    else:
                        base_row = {"id": project_id}
                    cached = _load_list_cache(PROJECTS_CACHE_FILE)
                    updated_cache = [
                        {**p, **data} if p.get("id") == project_id else p for p in cached
                    ]
                    _save_list_cache(PROJECTS_CACHE_FILE, updated_cache)
                    return {**base_row, **data}
                except Exception:
                    pass
            print(f"Error al actualizar proyecto: {e}")
        return {}

    @staticmethod
    def delete_project(project_id: int) -> bool:
        try:
            response = supabase.table("projects").delete().eq("id", project_id).execute()
            # Supabase retorna los registros eliminados en response.data
            return bool(response.data and len(response.data) > 0)
        except Exception as e:
            print(f"Error al eliminar proyecto: {e}")
            return False

    @staticmethod
    def create_message(message_data: ContactMessageSchema) -> dict:
        data = message_data.model_dump()
        cached = _load_list_cache(MESSAGES_CACHE_FILE)
        try:
            response = supabase.table("messages").insert(data).execute()
            if response.data:
                created = response.data[0]
                cached.insert(0, created)
                _save_list_cache(MESSAGES_CACHE_FILE, cached)
                return created
        except Exception as e:
            print(f"⚠️ Error al insertar mensaje en Supabase: {e}")

        next_id = max([m.get("id", 0) for m in cached] + [0]) + 1
        local_msg = {
            **data,
            "id": next_id,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        cached.insert(0, local_msg)
        _save_list_cache(MESSAGES_CACHE_FILE, cached)
        return local_msg

    @staticmethod
    def get_all_messages() -> List[dict]:
        cached = _load_list_cache(MESSAGES_CACHE_FILE)
        try:
            response = supabase.table("messages").select("*").order("created_at", desc=True).execute()
            if response.data is not None:
                _save_list_cache(MESSAGES_CACHE_FILE, response.data)
                return response.data
            return cached
        except Exception as e:
            print(f"⚠️ Error al consultar tabla 'messages' en Supabase: {e}")
            return cached

    @staticmethod
    def delete_message(message_id: int) -> bool:
        cached = _load_list_cache(MESSAGES_CACHE_FILE)
        new_cached = [m for m in cached if m.get("id") != message_id]
        _save_list_cache(MESSAGES_CACHE_FILE, new_cached)
        try:
            response = supabase.table("messages").delete().eq("id", message_id).execute()
            if response.data:
                return True
        except Exception as e:
            print(f"⚠️ Error al eliminar mensaje en Supabase: {e}")
        return len(new_cached) < len(cached)

    @staticmethod
    def get_all_certificates() -> List[dict]:
        cached = _load_list_cache(CERTIFICATES_CACHE_FILE)
        cached_by_id = {c.get("id"): c for c in cached if c.get("id") is not None}
        try:
            response = supabase.table("certificates").select("*").order("issue_date", desc=True).execute()
            if response.data is not None:
                merged = []
                for item in response.data:
                    cid = item.get("id")
                    prev = cached_by_id.get(cid, {})
                    if not item.get("image_url") and prev.get("image_url"):
                        item["image_url"] = prev["image_url"]
                    if item.get("show_in_cv") is None:
                        item["show_in_cv"] = prev.get("show_in_cv", True)
                    if not item.get("sort_order") and prev.get("sort_order"):
                        item["sort_order"] = prev["sort_order"]
                    merged.append(item)
                ordered = _sort_with_cached_order(merged, cached)
                _save_list_cache(CERTIFICATES_CACHE_FILE, ordered)
                return ordered
            return cached
        except Exception as e:
            print(f"⚠️ Error al consultar tabla 'certificates' en Supabase: {e}")
            return cached

    @staticmethod
    def reorder_certificates(ordered_ids: List[int]) -> List[dict]:
        current = PortfolioService.get_all_certificates()
        return _reorder_collection("certificates", CERTIFICATES_CACHE_FILE, current, ordered_ids)

    @staticmethod
    def create_certificate(cert_data: CertificateSchema) -> dict:
        cached = _load_list_cache(CERTIFICATES_CACHE_FILE)
        data = cert_data.model_dump(exclude_none=True, mode="json")
        extra_keys = {"image_url", "show_in_cv", "sort_order"}

        try:
            response = supabase.table("certificates").insert(data).execute()
            if response.data:
                created = response.data[0]
                cached.insert(0, created)
                _save_list_cache(CERTIFICATES_CACHE_FILE, cached)
                return created
        except Exception as e:
            if any(k in data for k in extra_keys):
                try:
                    base_data = {k: v for k, v in data.items() if k not in extra_keys}
                    response = supabase.table("certificates").insert(base_data).execute()
                    if response.data:
                        created = {
                            **response.data[0],
                            **{k: data[k] for k in extra_keys if k in data},
                        }
                        cached.insert(0, created)
                        _save_list_cache(CERTIFICATES_CACHE_FILE, cached)
                        return created
                except Exception as inner_e:
                    print(f"⚠️ Error al crear certificado en Supabase: {inner_e}")
            else:
                print(f"⚠️ Error al crear certificado en Supabase: {e}")

        next_id = max([c.get("id", 0) for c in cached] + [0]) + 1
        data["id"] = next_id
        cached.insert(0, data)
        _save_list_cache(CERTIFICATES_CACHE_FILE, cached)
        return data

    @staticmethod
    def update_certificate(cert_id: int, cert_data) -> dict:
        cached = _load_list_cache(CERTIFICATES_CACHE_FILE)
        update_dict = cert_data.model_dump(exclude_none=True, mode="json")
        extra_keys = {"image_url", "show_in_cv", "sort_order"}
        updated_item = None
        for i, item in enumerate(cached):
            if item.get("id") == cert_id:
                cached[i] = {**item, **update_dict}
                updated_item = cached[i]
                break

        try:
            response = supabase.table("certificates").update(update_dict).eq("id", cert_id).execute()
            if response.data:
                updated_item = {**(updated_item or {}), **response.data[0]}
        except Exception as e:
            if any(k in update_dict for k in extra_keys):
                try:
                    base_update = {k: v for k, v in update_dict.items() if k not in extra_keys}
                    if base_update:
                        supabase.table("certificates").update(base_update).eq("id", cert_id).execute()
                except Exception:
                    pass
            else:
                print(f"⚠️ Error al actualizar certificado en Supabase: {e}")

        if updated_item:
            _save_list_cache(CERTIFICATES_CACHE_FILE, cached)
            return updated_item
        return {}

    @staticmethod
    def delete_certificate(cert_id: int) -> bool:
        cached = _load_list_cache(CERTIFICATES_CACHE_FILE)
        new_cached = [c for c in cached if c.get("id") != cert_id]
        _save_list_cache(CERTIFICATES_CACHE_FILE, new_cached)
        try:
            response = supabase.table("certificates").delete().eq("id", cert_id).execute()
            if response.data:
                return True
        except Exception as e:
            print(f"⚠️ Error al eliminar certificado en Supabase: {e}")
        return len(new_cached) < len(cached)

    @staticmethod
    def get_profile() -> dict:
        cached = _load_cached_profile()
        try:
            response = supabase.table("profile").select("*").eq("id", 1).execute()
            if response.data and len(response.data) > 0:
                cloud_data = response.data[0]
                merged = {**DEFAULT_PROFILE, **cached, **cloud_data}
                # Preservar campos nuevos del caché si aún no existen o están NULL en la tabla remota
                for key in ("hero_cta_text", "contact_title", "contact_subtitle", "portfolio_url", "show_email_in_cv", "impact_metrics"):
                    if cloud_data.get(key) is None and key in cached and cached.get(key) is not None:
                        merged[key] = cached[key]
                _save_cached_profile(merged)
                return merged
            # Si no existe la fila 1 en la tabla de Supabase, intentamos crearla
            try:
                insert_res = supabase.table("profile").insert(cached).execute()
                if insert_res.data:
                    return insert_res.data[0]
            except Exception:
                pass
            return cached
        except Exception as e:
            # Si la tabla 'profile' en Supabase aún no ha sido creada vía SQL, usamos el cache local
            return cached

    @staticmethod
    def update_profile(profile_data) -> dict:
        cached = _load_cached_profile()
        data = profile_data.model_dump(exclude_none=True)
        merged = {**cached, **data, "id": 1}
        # Guardamos en caché local inmediatamente
        _save_cached_profile(merged)

        try:
            response = supabase.table("profile").upsert(merged).execute()
            if response.data and len(response.data) > 0:
                return {**merged, **response.data[0]}
            return merged
        except Exception as e:
            # Si faltan columnas nuevas en Supabase, reintentar con columnas base
            extra_keys = {"hero_cta_text", "contact_title", "contact_subtitle", "portfolio_url", "show_email_in_cv", "impact_metrics"}
            try:
                base_payload = {k: v for k, v in merged.items() if k not in extra_keys}
                supabase.table("profile").upsert(base_payload).execute()
            except Exception:
                print(f"⚠️ Nota: Error al guardar profile en Supabase (guardado localmente): {e}")
            return merged

    # ==========================================
    # EXPERIENCIAS LABORALES & ACADÉMICAS
    # ==========================================
    @staticmethod
    def get_all_experiences() -> List[dict]:
        cached = _load_cached_experiences()
        cached_order = {e.get("id"): idx for idx, e in enumerate(cached) if e.get("id") is not None}
        try:
            res = supabase.table("experiences").select("*").order("id", desc=False).execute()
            if res.data and len(res.data) > 0:
                items = list(res.data)
                # Respetar sort_order si existe en BD, o el orden personalizado guardado en caché
                items.sort(
                    key=lambda x: (
                        x.get("sort_order")
                        if isinstance(x.get("sort_order"), int) and x.get("sort_order") > 0
                        else cached_order.get(x.get("id"), 9999),
                        x.get("id") or 0,
                    )
                )
                _save_cached_experiences(items)
                return items
            return cached
        except Exception:
            return cached

    @staticmethod
    def reorder_experiences(ordered_ids: List[int]) -> List[dict]:
        current = PortfolioService.get_all_experiences()
        by_id = {e.get("id"): e for e in current if e.get("id") is not None}
        reordered: List[dict] = []
        seen = set()
        for idx, eid in enumerate(ordered_ids, start=1):
            if eid in by_id and eid not in seen:
                item = {**by_id[eid], "sort_order": idx}
                reordered.append(item)
                seen.add(eid)
        for item in current:
            eid = item.get("id")
            if eid not in seen:
                reordered.append({**item, "sort_order": len(reordered) + 1})

        _save_cached_experiences(reordered)
        try:
            for item in reordered:
                if item.get("id") is not None:
                    supabase.table("experiences").update(
                        {"sort_order": item["sort_order"]}
                    ).eq("id", item["id"]).execute()
        except Exception:
            pass
        return reordered

    @staticmethod
    def create_experience(exp_data) -> dict:
        cached = _load_cached_experiences()
        data = exp_data.model_dump()
        next_id = max([e.get("id", 0) for e in cached] + [0]) + 1
        data["id"] = next_id
        cached.append(data)
        _save_cached_experiences(cached)

        try:
            res = supabase.table("experiences").insert(data).execute()
            if res.data and len(res.data) > 0:
                return res.data[0]
        except Exception:
            pass
        return data

    @staticmethod
    def update_experience(exp_id: int, exp_data) -> dict:
        cached = _load_cached_experiences()
        update_dict = exp_data.model_dump(exclude_none=True)
        updated_item = None
        for i, item in enumerate(cached):
            if item.get("id") == exp_id:
                cached[i] = {**item, **update_dict}
                updated_item = cached[i]
                break
        
        if updated_item:
            _save_cached_experiences(cached)
            try:
                supabase.table("experiences").update(update_dict).eq("id", exp_id).execute()
            except Exception:
                pass
            return updated_item
        return {}

    @staticmethod
    def delete_experience(exp_id: int) -> bool:
        cached = _load_cached_experiences()
        cached = [e for e in cached if e.get("id") != exp_id]
        _save_cached_experiences(cached)
        try:
            supabase.table("experiences").delete().eq("id", exp_id).execute()
        except Exception:
            pass
        return True

    # ==========================================
    # STACK TÉCNICO & HABILIDADES
    # ==========================================
    @staticmethod
    def get_all_skills() -> List[dict]:
        cached = _load_cached_skills()
        try:
            res = supabase.table("skills").select("*").order("id", desc=False).execute()
            if res.data and len(res.data) > 0:
                _save_cached_skills(res.data)
                return res.data
            return cached
        except Exception:
            return cached

    @staticmethod
    def update_all_skills(skills_list: List[dict]) -> List[dict]:
        _save_cached_skills(skills_list)
        try:
            for cat in skills_list:
                supabase.table("skills").upsert(cat).execute()
        except Exception:
            pass
        return skills_list

    # ==========================================
    # GESTIÓN Y DIGITALIZACIÓN DE CV
    # ==========================================
    @staticmethod
    def get_cv_digital() -> dict:
        return _load_cached_cv_digital()

    @staticmethod
    def update_cv_digital(data: dict) -> dict:
        _save_cached_cv_digital(data)
        return data

    @staticmethod
    def _upload_to_supabase_storage(
        file_bytes: bytes, storage_path: str, content_type: str
    ) -> str | None:
        """
        Intenta subir el archivo al bucket público 'portfolio-assets' en Supabase Storage.
        Si el bucket no existe o falla en local, devuelve None para usar almacenamiento estático local.
        """
        bucket_name = os.getenv("SUPABASE_STORAGE_BUCKET", "portfolio-assets")
        try:
            supabase.storage.from_(bucket_name).upload(
                path=storage_path,
                file=file_bytes,
                file_options={"content-type": content_type, "upsert": "true"},
            )
            public_url = supabase.storage.from_(bucket_name).get_public_url(storage_path)
            if isinstance(public_url, str) and public_url.startswith("http"):
                return public_url
        except Exception as e:
            print(f"ℹ️ Storage en nube no disponible, usando almacenamiento local: {e}")
        return None

    @staticmethod
    def save_cv_pdf(file_bytes: bytes, filename: str) -> str:
        safe_filename = "Danilo_Mendoza_CV.pdf"
        cloud_url = PortfolioService._upload_to_supabase_storage(
            file_bytes, f"cv/{safe_filename}", "application/pdf"
        )

        if not cloud_url:
            static_cv_dir = os.path.join(os.path.dirname(__file__), "..", "static", "cv")
            os.makedirs(static_cv_dir, exist_ok=True)
            file_path = os.path.join(static_cv_dir, safe_filename)
            with open(file_path, "wb") as f:
                f.write(file_bytes)

        final_url = cloud_url or f"/static/cv/{safe_filename}"

        # Actualizar automáticamente la URL de CV en el perfil
        cached_profile = _load_cached_profile()
        cached_profile["cv_url"] = final_url
        _save_cached_profile(cached_profile)

        try:
            supabase.table("profile").update({"cv_url": final_url}).eq("id", 1).execute()
        except Exception:
            pass

        return final_url

    @staticmethod
    def save_uploaded_image(file_bytes: bytes, filename: str, folder: str = "general") -> str:
        safe_folder = re.sub(r"[^a-zA-Z0-9_-]", "", folder) or "general"
        name_part, ext_part = os.path.splitext(filename or "image.png")
        safe_name = re.sub(r"[^a-zA-Z0-9_-]", "_", name_part)[:40] or "img"
        safe_ext = ext_part.lower() if ext_part.lower() in {".jpg", ".jpeg", ".png", ".webp", ".gif"} else ".png"
        unique_filename = f"{safe_name}_{uuid.uuid4().hex[:8]}{safe_ext}"

        mime_map = {
            ".jpg": "image/jpeg",
            ".jpeg": "image/jpeg",
            ".png": "image/png",
            ".webp": "image/webp",
            ".gif": "image/gif",
        }
        cloud_url = PortfolioService._upload_to_supabase_storage(
            file_bytes,
            f"images/{safe_folder}/{unique_filename}",
            mime_map.get(safe_ext, "image/png"),
        )
        if cloud_url:
            return cloud_url

        static_img_dir = os.path.join(os.path.dirname(__file__), "..", "static", "images", safe_folder)
        os.makedirs(static_img_dir, exist_ok=True)
        file_path = os.path.join(static_img_dir, unique_filename)
        with open(file_path, "wb") as f:
            f.write(file_bytes)

        return f"/static/images/{safe_folder}/{unique_filename}"

    # ==========================================
    # ANALÍTICAS DE VISITAS (HORA DE PERÚ)
    # ==========================================
    @staticmethod
    def record_visit(
        section: str = "inicio",
        path: str = "/",
        device: str = "Desktop",
        referrer: str | None = None,
    ) -> dict:
        now_peru = datetime.now(PERU_TZ)
        visited_at_peru = now_peru.strftime("%d/%m/%Y %H:%M:%S")
        date_peru = now_peru.strftime("%Y-%m-%d")

        cached = _load_list_cache(ANALYTICS_CACHE_FILE)
        next_id = max([v.get("id", 0) for v in cached] + [0]) + 1
        entry = {
            "id": next_id,
            "section": section or "inicio",
            "path": path or "/",
            "device": device or "Desktop",
            "referrer": referrer,
            "visited_at_peru": visited_at_peru,
            "date_peru": date_peru,
            "created_at": now_peru.isoformat(),
        }

        try:
            payload = {
                "section": entry["section"],
                "path": entry["path"],
                "device": entry["device"],
                "referrer": entry["referrer"],
                "visited_at_peru": visited_at_peru,
            }
            res = supabase.table("page_visits").insert(payload).execute()
            if res.data:
                entry["id"] = res.data[0].get("id", next_id)
        except Exception:
            pass

        cached.insert(0, entry)
        # Mantener hasta 500 registros recientes en caché local
        _save_list_cache(ANALYTICS_CACHE_FILE, cached[:500])
        return entry

    @staticmethod
    def get_analytics_summary(period: str = "all") -> dict:
        visits = _load_list_cache(ANALYTICS_CACHE_FILE)
        try:
            res = (
                supabase.table("page_visits")
                .select("*")
                .order("created_at", desc=True)
                .limit(1000)
                .execute()
            )
            if res.data is not None and len(res.data) > 0:
                visits = res.data
                _save_list_cache(ANALYTICS_CACHE_FILE, visits)
        except Exception:
            pass

        now_peru = datetime.now(PERU_TZ)
        today_date = now_peru.date()
        yesterday_date = today_date - timedelta(days=1)

        # Rango de "semana pasada" (lunes a domingo de la semana anterior) y últimos 7 días
        start_of_this_week = today_date - timedelta(days=today_date.weekday())
        last_week_start = start_of_this_week - timedelta(days=7)
        last_week_end = start_of_this_week - timedelta(days=1)

        # Rango de "mes pasado" (primer y último día del mes calendario anterior)
        first_of_this_month = today_date.replace(day=1)
        last_month_end = first_of_this_month - timedelta(days=1)
        last_month_start = last_month_end.replace(day=1)

        def parse_visit_date(v: dict):
            v_time = v.get("visited_at_peru") or ""
            if len(v_time) >= 10:
                try:
                    return datetime.strptime(v_time[:10], "%d/%m/%Y").date()
                except ValueError:
                    pass
            return None

        period_counts = {
            "all": len(visits),
            "today": 0,
            "yesterday": 0,
            "last_week": 0,
            "last_month": 0,
        }

        filtered_visits = []
        for v in visits:
            v_date = parse_visit_date(v)
            if v_date:
                if v_date == today_date:
                    period_counts["today"] += 1
                if v_date == yesterday_date:
                    period_counts["yesterday"] += 1
                if last_week_start <= v_date <= last_week_end:
                    period_counts["last_week"] += 1
                if last_month_start <= v_date <= last_month_end:
                    period_counts["last_month"] += 1

            if period == "all":
                filtered_visits.append(v)
            elif period == "today" and v_date == today_date:
                filtered_visits.append(v)
            elif period == "yesterday" and v_date == yesterday_date:
                filtered_visits.append(v)
            elif period == "last_week" and v_date and last_week_start <= v_date <= last_week_end:
                filtered_visits.append(v)
            elif period == "last_month" and v_date and last_month_start <= v_date <= last_month_end:
                filtered_visits.append(v)

        by_section: dict[str, int] = {}
        by_device: dict[str, int] = {"Desktop": 0, "Mobile": 0}

        for v in filtered_visits:
            sec = v.get("section") or "inicio"
            by_section[sec] = by_section.get(sec, 0) + 1

            dev = v.get("device") or "Desktop"
            by_device[dev] = by_device.get(dev, 0) + 1

        top_section = (
            max(by_section.items(), key=lambda item: item[1])[0]
            if by_section
            else "inicio"
        )

        return {
            "period": period,
            "total_visits": len(filtered_visits),
            "today_visits_peru": period_counts["today"],
            "period_counts": period_counts,
            "top_section": top_section,
            "by_section": by_section,
            "by_device": by_device,
            "recent_visits": filtered_visits[:100],
            "current_peru_time": now_peru.strftime("%d/%m/%Y %H:%M:%S"),
        }

    @staticmethod
    def clear_analytics() -> None:
        _save_list_cache(ANALYTICS_CACHE_FILE, [])
        try:
            supabase.table("page_visits").delete().neq("id", 0).execute()
        except Exception:
            pass

portfolio_service = PortfolioService()

