import { usePortfolio } from "../hooks/usePortfolio";
import { Monitor, Network, Cpu, AlertCircle, Loader2 } from "lucide-react";

// Mapeamos los strings que vienen de Supabase a los componentes de Lucide
const iconMap: Record<string, any> = {
  "Monitor": <Monitor size={40} className="text-sky-400" />,
  "Network": <Network size={40} className="text-sky-400" />,
  "Cpu": <Cpu size={40} className="text-sky-400" />,
};

const ServicesList = () => {
  const { services, loading, error } = usePortfolio();

  // 1. Estado de Carga Profesional
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-500">
        <Loader2 className="animate-spin mb-4" size={40} />
        <p className="font-medium">Sincronizando servicios con el servidor...</p>
      </div>
    );
  }

  // 2. Estado de Error (Si el backend falla o hay problemas de red)
  if (error) {
    return (
      <div className="flex flex-col items-center py-20 text-red-400 bg-red-400/5 rounded-2xl border border-red-400/20 mx-4">
        <AlertCircle size={48} className="mb-4" />
        <p className="font-bold">Error de Conexión</p>
        <p className="text-sm opacity-80">{error}</p>
      </div>
    );
  }

  return (
    <section id="services" className="py-24 px-4 bg-slate-950">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">Mis Especialidades</h2>
          <div className="h-1.5 w-24 bg-sky-500 mx-auto rounded-full shadow-lg shadow-sky-500/20"></div>
          <p className="mt-6 text-slate-400 max-w-2xl mx-auto">
            Soluciones técnicas integrales basadas en mi formación como Ingeniero de Sistemas 
            y experiencia en soporte TI.
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {/* VALIDACIÓN TÉCNICA: Solo mapeamos si 'services' es realmente una lista */}
          {Array.isArray(services) && services.length > 0 ? (
            services.map((service) => (
              <div 
                key={service.id} 
                className="p-8 bg-slate-900/40 rounded-3xl border border-slate-800 hover:border-sky-500/50 transition-all duration-300 group hover:-translate-y-3"
              >
                <div className="mb-6 inline-block p-4 bg-slate-950 rounded-2xl group-hover:scale-110 transition-transform duration-300 shadow-xl">
                  {iconMap[service.icon_name] || <Cpu size={40} className="text-sky-400" />}
                </div>
                <h3 className="text-xl font-bold mb-3 text-white">{service.name}</h3>
                <p className="text-slate-400 leading-relaxed text-sm md:text-base">
                  {service.description}
                </p>
              </div>
            ))
          ) : (
            // Estado vacío (si la tabla en Supabase no tiene datos)
            <div className="col-span-3 text-center py-10 text-slate-500 italic">
              No hay servicios registrados en la base de datos actualmente.
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ServicesList;