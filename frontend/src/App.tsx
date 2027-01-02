import { useState, useEffect } from "react";
import Navbar from "./layouts/Navbar";
import Hero from "./features/presentation/Hero";
import { Toaster } from "sonner";
import { MessageCircle } from "lucide-react";
import apiClient from "./api/apiClient";

// Componentes del Portafolio
import ProjectList from "./features/portfolio/components/ProjectList";
import ContactForm from "./features/portfolio/components/ContactForm";
import Skills from "./features/portfolio/components/Skills";
import { ExperienceTimeline } from "./features/portfolio/components/ExperienceTimeline";
import CertificatesList from "./features/portfolio/components/CertificatesList";
import Footer from "./features/portfolio/components/Footer";
import { SectionNavigator } from "./components/SectionNavigator";

// Componentes de Vistas Especiales & Modales
import { ProjectDetailPage } from "./features/portfolio/pages/ProjectDetailPage";
import { AdminDashboard } from "./features/admin/AdminDashboard";
import { CVViewerModal } from "./features/portfolio/components/CVViewerModal";

// Hooks
import { useProfile } from "./features/profile/hooks/useProfile";
import { portfolioService } from "./features/portfolio/services/portfolioService";
import type { Project } from "./features/portfolio/types/portafolio-type";

function App() {
  const { profile, loading: loadingProfile } = useProfile();
  const [currentView, setCurrentView] = useState<"portfolio" | "admin" | "project-detail">(() => {
    if (window.location.hash === "#admin") return "admin";
    if (window.location.hash.startsWith("#project-")) return "project-detail";
    return "portfolio";
  });
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isCVModalOpen, setIsCVModalOpen] = useState(false);

  // Sincronizar hash de la URL y cargar proyecto si se recarga la página
  useEffect(() => {
    const syncFromHash = async () => {
      const hash = window.location.hash;
      if (hash === "#admin") {
        setCurrentView("admin");
      } else if (hash.startsWith("#project-")) {
        const id = parseInt(hash.replace("#project-", ""), 10);
        if (!isNaN(id)) {
          setCurrentView("project-detail");
          if (!selectedProject || selectedProject.id !== id) {
            try {
              const res = await apiClient.get<Project>(`/portfolio/projects/${id}`);
              if (res.data) {
                setSelectedProject(res.data);
              }
            } catch (err) {
              console.warn("No se pudo cargar el proyecto por ID, volviendo a lista", err);
              setCurrentView("portfolio");
            }
          }
        }
      } else {
        setCurrentView("portfolio");
      }
    };

    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [selectedProject]);

  useEffect(() => {
    if (currentView !== "portfolio") return;
    portfolioService.trackVisit("inicio");

    const sectionMap: Record<string, string> = {
      skills: "habilidades",
      experience: "experiencia",
      certificates: "certificados",
      projects: "proyectos",
      contact: "contacto",
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const mapped = sectionMap[entry.target.id];
            if (mapped) portfolioService.trackVisit(mapped);
          }
        }
      },
      { threshold: 0.25 }
    );

    const timer = window.setTimeout(() => {
      Object.keys(sectionMap).forEach((id) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
    }, 600);

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [currentView]);

  const handleNavigateAdmin = () => {
    window.location.hash = "#admin";
    setCurrentView("admin");
  };

  const handleNavigatePortfolio = () => {
    window.location.hash = "";
    setSelectedProject(null);
    setCurrentView("portfolio");
  };

  const handleSelectProject = (project: Project) => {
    portfolioService.trackVisit("proyectos");
    setSelectedProject(project);
    window.location.hash = `#project-${project.id}`;
    setCurrentView("project-detail");
  };

  const handleOpenCVModal = () => {
    portfolioService.trackVisit("cv");
    setIsCVModalOpen(true);
  };

  // WhatsApp dinámico
  const whatsappNumber = profile.whatsapp_number || "51900000000";
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=Hola%20${encodeURIComponent(
    profile.full_name
  )}%2C%20vi%20tu%20portafolio%20y%20me%20gustar%C3%ADa%20cotizar%20un%20servicio%20de%20TI%20o%20desarrollo.`;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 selection:bg-sky-500/30">
      {/* Sistema centralizado de notificaciones */}
      <Toaster position="top-right" richColors closeButton />

      {currentView === "admin" ? (
        <div id="admin-view-content" className="print:hidden">
          <AdminDashboard onBackToPortfolio={handleNavigatePortfolio} />
        </div>
      ) : currentView === "project-detail" && selectedProject ? (
        <div id="project-detail-content" className="print:hidden">
          <ProjectDetailPage
            project={selectedProject}
            profile={profile}
            onBack={handleNavigatePortfolio}
          />
        </div>
      ) : (
        <div id="main-portfolio-content" className="print:hidden">
          <Navbar
            profile={profile}
            onNavigateAdmin={handleNavigateAdmin}
            onOpenCV={handleOpenCVModal}
          />
          
          <main>
            <Hero
              profile={profile}
              isLoading={loadingProfile}
              onOpenCV={handleOpenCVModal}
            />
            <Skills />
            <ExperienceTimeline />
            <CertificatesList />
            <ProjectList onSelectProject={handleSelectProject} />
            <ContactForm profile={profile} />
          </main>
          
          <Footer profile={profile} onNavigateAdmin={handleNavigateAdmin} />

          {/* Navegador guiado sección por sección para reclutadores */}
          <SectionNavigator />

          {/* Botón Flotante de WhatsApp dinámico */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => portfolioService.trackVisit("whatsapp")}
            className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 bg-emerald-500 hover:bg-emerald-400 text-white p-3.5 sm:p-4 rounded-full shadow-2xl shadow-emerald-500/30 hover:scale-110 active:scale-95 transition-all flex items-center justify-center group"
            title="Escríbeme directamente por WhatsApp"
          >
            <MessageCircle size={26} className="fill-current" />
            <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs transition-all duration-500 ease-in-out text-xs font-bold pl-0 group-hover:pl-2">
              WhatsApp
            </span>
          </a>
        </div>
      )}

      {/* Modal Interactivo del CV con vista previa e impresión ATS */}
      <CVViewerModal
        isOpen={isCVModalOpen}
        profile={profile}
        onClose={() => setIsCVModalOpen(false)}
      />
    </div>
  );
}

export default App;