import { useState } from "react";
import { usePortfolio } from "../hooks/usePortfolio";
import type { Certificate } from "../types/portafolio-type";
import { Award, ExternalLink, Calendar, Building2, ShieldCheck, Filter, ZoomIn, X } from "lucide-react";

const CertificatesList = () => {
  const { certificates, loading } = usePortfolio();
  const [activeFilter, setActiveFilter] = useState<string>("TODOS");
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);

  if (loading) return null;

  // Extraer categorías únicas para los botones de filtro
  const categories = ["TODOS", ...Array.from(new Set(certificates.map(c => c.category.toUpperCase())))];

  // Filtrar certificados según la selección
  const filteredCertificates = activeFilter === "TODOS"
    ? certificates
    : certificates.filter(c => c.category.toUpperCase() === activeFilter);

  return (
    <section id="certificates" className="py-24 px-4 bg-slate-950 border-t border-slate-900/50">
      <div className="max-w-7xl mx-auto">
        
        {/* Encabezado de la Sección */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-16">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-2">
              Certificaciones & Logros
            </h2>
            <p className="text-slate-400 text-sm">Acreditaciones oficiales que respaldan mi experiencia técnica.</p>
          </div>
          
          {/* Filtros dinámicos */}
          <div className="flex flex-wrap gap-2 items-center">
            <Filter size={16} className="text-slate-500 mr-2 hidden sm:block" />
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveFilter(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                  activeFilter === cat
                    ? "bg-sky-500/10 border-sky-500 text-sky-400"
                    : "bg-slate-900/40 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grilla de Certificados */}
        {filteredCertificates.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCertificates.map((cert) => (
              <div 
                key={cert.id}
                className="group relative bg-slate-900/20 border border-slate-900 rounded-2xl p-6 hover:border-sky-500/30 transition-all duration-300 flex flex-col justify-between"
              >
                {/* Glow decorativo de fondo */}
                <div className="absolute inset-0 bg-linear-to-b from-sky-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl pointer-events-none" />

                <div>
                  {/* Vista previa visual del certificado si tiene imagen */}
                  {cert.image_url ? (
                    <button
                      type="button"
                      onClick={() => setSelectedCert(cert)}
                      className="relative w-full h-44 mb-5 rounded-xl overflow-hidden border border-slate-800 bg-slate-950 group/img cursor-pointer block"
                      title="Ampliar imagen del certificado"
                    >
                      <img
                        src={cert.image_url}
                        alt={cert.title}
                        className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-slate-950/50 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-700 text-xs font-bold text-white flex items-center gap-1.5">
                          <ZoomIn size={14} className="text-sky-400" /> Ampliar diploma
                        </span>
                      </div>
                      <span className="absolute top-2.5 right-2.5 text-[9px] font-black tracking-widest uppercase bg-slate-950/90 text-sky-400 px-2.5 py-1 rounded-md border border-slate-800">
                        {cert.category}
                      </span>
                    </button>
                  ) : (
                    /* Icono de Acreditación y Categoría */
                    <div className="flex justify-between items-start mb-6">
                      <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-sky-500 group-hover:scale-110 transition-transform">
                        <Award size={22} />
                      </div>
                      <span className="text-[9px] font-black tracking-widest uppercase bg-slate-950 text-slate-400 px-2.5 py-1 rounded-md border border-slate-800">
                        {cert.category}
                      </span>
                    </div>
                  )}

                  {/* Información del Certificado */}
                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-sky-400 transition-colors line-clamp-2">
                    {cert.title}
                  </h3>

                  <div className="space-y-2 mb-6">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Building2 size={14} className="text-slate-500" />
                      <span>{cert.issuer}</span>
                    </div>
                    {cert.issue_date && (
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Calendar size={14} />
                        <span>Emitido: {new Date(cert.issue_date).toLocaleDateString('es-PE', { year: 'numeric', month: 'long' })}</span>
                      </div>
                    )}
                    {cert.credential_id && (
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <ShieldCheck size={14} className="text-emerald-500/70" />
                        <span className="font-mono">ID: {cert.credential_id}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Acciones del Certificado */}
                {cert.certificate_url && (
                  <div className="mt-auto pt-4 border-t border-slate-900/60">
                    <a
                      href={cert.certificate_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-sky-400 transition-colors"
                    >
                      Ver credencial original <ExternalLink size={12} />
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 border border-dashed border-slate-900 rounded-2xl text-slate-500 italic">
            No se encontraron certificados en esta categoría.
          </div>
        )}

        {/* Lightbox para ver la imagen del certificado en grande */}
        {selectedCert && selectedCert.image_url && (
          <div
            onClick={() => setSelectedCert(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl"
            >
              <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between gap-4 bg-slate-950">
                <div>
                  <h3 className="text-sm font-bold text-white">{selectedCert.title}</h3>
                  <p className="text-xs text-slate-400">{selectedCert.issuer}</p>
                </div>
                <button
                  onClick={() => setSelectedCert(null)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="bg-black flex items-center justify-center max-h-[78vh] overflow-auto p-2">
                <img
                  src={selectedCert.image_url}
                  alt={selectedCert.title}
                  className="max-w-full max-h-[74vh] object-contain rounded-lg"
                />
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};

export default CertificatesList;