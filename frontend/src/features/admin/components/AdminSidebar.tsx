import React from "react";
import {
  FolderKanban,
  Briefcase,
  Cpu,
  FileText,
  User,
  PhoneCall,
  Sparkles,
  ArrowLeft,
  X,
  Plus,
  Award,
  Wrench,
  Mail,
  BarChart3,
} from "lucide-react";

export type AdminSection =
  | "analytics"
  | "projects"
  | "experiences"
  | "skills"
  | "certificates"
  | "services"
  | "cv"
  | "identity"
  | "contact"
  | "messages"
  | "availability";

interface AdminSidebarProps {
  activeSection: AdminSection;
  onSelectSection: (section: AdminSection) => void;
  onBackToPortfolio: () => void;
  onNewProject: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  projectCount: number;
  profileName?: string;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeSection,
  onSelectSection,
  onBackToPortfolio,
  onNewProject,
  isOpenMobile,
  onCloseMobile,
  projectCount,
  profileName = "Danilo Mendoza",
}) => {
  const navItems: Array<{
    id: AdminSection;
    label: string;
    icon: React.ReactNode;
    badge?: string | number;
  }> = [
    {
      id: "analytics",
      label: "Analíticas & Visitas",
      icon: <BarChart3 size={18} />,
    },
    {
      id: "projects",
      label: "Proyectos Publicados",
      icon: <FolderKanban size={18} />,
      badge: projectCount,
    },
    {
      id: "experiences",
      label: "Experiencia & Trayectoria",
      icon: <Briefcase size={18} />,
    },
    {
      id: "skills",
      label: "Stack Técnico & Habilidades",
      icon: <Cpu size={18} />,
    },
    {
      id: "certificates",
      label: "Certificados & Diplomas",
      icon: <Award size={18} />,
    },
    {
      id: "services",
      label: "Especialidades & Servicios",
      icon: <Wrench size={18} />,
    },
    {
      id: "cv",
      label: "Centro de CV (PDF & ATS)",
      icon: <FileText size={18} />,
    },
    {
      id: "identity",
      label: "Identidad Profesional & Foto",
      icon: <User size={18} />,
    },
    {
      id: "contact",
      label: "Canales de Contacto & Redes",
      icon: <PhoneCall size={18} />,
    },
    {
      id: "messages",
      label: "Bandeja de Mensajes",
      icon: <Mail size={18} />,
    },
    {
      id: "availability",
      label: "Presentación & Disponibilidad",
      icon: <Sparkles size={18} />,
    },
  ];

  return (
    <>
      {/* Backdrop para móviles */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Contenedor Lateral (Sidebar) */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-slate-950/95 border-r border-slate-800 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpenMobile ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Encabezado del Menú Lateral */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-500 animate-pulse" />
              <span className="text-xs font-mono font-bold tracking-wider text-sky-400 uppercase">
                Panel de Control
              </span>
            </div>
            <h2 className="text-base font-extrabold text-white tracking-tight mt-1">
              {profileName}
            </h2>
          </div>

          <button
            onClick={onCloseMobile}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 lg:hidden"
            aria-label="Cerrar menú"
          >
            <X size={20} />
          </button>
        </div>

        {/* Botón rápido "+ Nuevo Proyecto" en la barra lateral */}
        <div className="p-4 border-b border-slate-900">
          <button
            onClick={() => {
              onNewProject();
              onCloseMobile();
            }}
            className="w-full bg-sky-600 hover:bg-sky-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-sky-900/30 cursor-pointer active:scale-95"
          >
            <Plus size={16} />
            <span>+ Nuevo Proyecto</span>
          </button>
        </div>

        {/* Elementos de Navegación */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-1.5">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-3 mb-2">
            Gestión del Portafolio
          </p>

          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectSection(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? "bg-sky-600/20 text-sky-300 border border-sky-500/40 shadow-xs font-bold"
                    : "text-slate-400 hover:text-white hover:bg-slate-900/60 border border-transparent"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={isActive ? "text-sky-400" : "text-slate-400"}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </div>

                {item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      isActive
                        ? "bg-sky-500 text-white"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Pie del Sidebar: Volver al Portafolio público */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950">
          <button
            onClick={onBackToPortfolio}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold border border-slate-800 hover:border-slate-700 transition-all cursor-pointer"
          >
            <ArrowLeft size={16} className="text-sky-400" />
            <span>Volver al Portafolio</span>
          </button>
        </div>
      </aside>
    </>
  );
};
