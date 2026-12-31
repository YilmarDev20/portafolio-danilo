import { useState } from "react";
import {
  Terminal, Code, Mail, Home, Award, Cpu,
  Menu, X, ShieldCheck, FileText, History
} from "lucide-react";

import type { Profile } from "../features/profile/types/profile.types";

interface NavbarProps {
  profile?: Profile;
  onNavigateAdmin?: () => void;
  onOpenCV?: () => void;
}

const Navbar = ({ profile, onNavigateAdmin, onOpenCV }: NavbarProps) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { name: "Inicio", icon: <Home size={16} />, href: "#home" },
    { name: "Habilidades", icon: <Cpu size={16} />, href: "#skills" },
    { name: "Experiencia", icon: <History size={16} />, href: "#experience" },
    { name: "Certificados", icon: <Award size={16} />, href: "#certificates" },
    { name: "Proyectos", icon: <Code size={16} />, href: "#projects" },
    { name: "Contacto", icon: <Mail size={16} />, href: "#contact" },
  ];

  const fullName = profile?.full_name || "Danilo Mendoza";
  const nameParts = fullName.split(" ");
  const firstName = nameParts[0] || "Danilo";
  const lastName = nameParts.slice(1).join(" ") || "Yilmar";

  return (
    <nav className="fixed top-0 w-full z-50 bg-slate-950/85 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        
        {/* Brand Logo */}
        <a href="#home" className="flex items-center gap-2.5 font-bold text-lg sm:text-xl text-sky-400 group">
          <div className="p-1.5 bg-sky-500/10 border border-sky-500/20 rounded-xl group-hover:scale-110 transition-transform">
            <Terminal size={20} />
          </div>
          <span>
            {firstName}<span className="text-white">{lastName ? ` ${lastName}` : ""}</span>
          </span>
        </a>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-5 lg:gap-7">
          {navItems.map((item) => (
            <a
              key={item.name}
              href={item.href}
              className="flex items-center gap-1.5 text-slate-400 hover:text-sky-400 transition-colors text-xs font-semibold uppercase tracking-wider"
            >
              {item.icon}
              {item.name}
            </a>
          ))}

          {/* Botón Ver CV Destacado para Reclutadores */}
          {onOpenCV && (
            <button
              onClick={onOpenCV}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-sky-600/20 hover:bg-sky-600 text-sky-300 hover:text-white rounded-xl text-xs font-bold border border-sky-500/30 transition-all shadow-sm"
              title="Ver Curriculum Vitae Online"
            >
              <FileText size={14} />
              <span>Ver CV</span>
            </button>
          )}

          {/* Admin shortcut button */}
          {onNavigateAdmin && (
            <button
              onClick={onNavigateAdmin}
              title="Panel de Administración"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-sky-500/10 hover:text-sky-400 text-slate-400 rounded-xl text-xs font-semibold border border-slate-800 hover:border-sky-500/30 transition-all"
            >
              <ShieldCheck size={14} className="text-sky-400" />
              <span>Admin</span>
            </button>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex items-center gap-2 md:hidden">
          {onOpenCV && (
            <button
              onClick={onOpenCV}
              className="px-3 py-1.5 bg-sky-600 text-white rounded-xl text-xs font-bold flex items-center gap-1"
            >
              <FileText size={14} /> CV
            </button>
          )}
          {onNavigateAdmin && (
            <button
              onClick={onNavigateAdmin}
              title="Acceso Admin"
              className="p-2 text-slate-400 hover:text-sky-400 bg-slate-900 rounded-xl border border-slate-800"
            >
              <ShieldCheck size={18} />
            </button>
          )}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Abrir menú"
            className="p-2 text-slate-400 hover:text-white bg-slate-900 rounded-xl border border-slate-800 transition-colors"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-950/95 border-b border-slate-800 px-4 py-6 animate-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col space-y-2.5">
            {navItems.map((item) => (
              <a
                key={item.name}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 text-slate-300 hover:text-sky-400 hover:bg-slate-900/60 px-4 py-2.5 rounded-xl transition-colors font-medium text-sm"
              >
                <span className="text-sky-400">{item.icon}</span>
                {item.name}
              </a>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;