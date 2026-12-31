import React, { useState, useEffect } from "react";
import { Wrench, Plus, Edit, Trash2, X, Loader2, ArrowUp, ArrowDown } from "lucide-react";
import { toast } from "sonner";
import type { Service } from "../../portfolio/types/portafolio-type";
import { portfolioService } from "../../portfolio/services/portfolioService";
import { adminService } from "../services/adminService";

interface ServiceManagerProps {
  adminKey: string;
}

const ICON_OPTIONS = ["Network", "Cpu", "Monitor", "Server", "ShieldCheck", "Code2", "Database", "Wrench"];

const INITIAL_SERVICE = {
  name: "",
  description: "",
  icon_name: "Cpu",
};

export const ServiceManager: React.FC<ServiceManagerProps> = ({ adminKey }) => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState(INITIAL_SERVICE);

  const loadServices = async () => {
    try {
      setLoading(true);
      const data = await portfolioService.getServices();
      setServices(Array.isArray(data) ? data : []);
    } catch {
      toast.error("No se pudieron cargar los servicios.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setFormData(INITIAL_SERVICE);
    setIsFormOpen(true);
  };

  const openEdit = (service: Service) => {
    setEditingId(service.id);
    setFormData({
      name: service.name || "",
      description: service.description || "",
      icon_name: service.icon_name || "Cpu",
    });
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminKey) {
      toast.error("Inicia sesión como administrador para guardar.");
      return;
    }

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      icon_name: formData.icon_name,
    };

    try {
      setSaving(true);
      if (editingId) {
        const updated = await adminService.updateService(editingId, payload, adminKey);
        setServices((prev) => prev.map((s) => (s.id === editingId ? updated : s)));
        toast.success("Servicio actualizado.");
      } else {
        const created = await adminService.createService(payload, adminKey);
        setServices((prev) => [...prev, created]);
        toast.success("Servicio creado.");
      }
      setIsFormOpen(false);
    } catch {
      toast.error("No se pudo guardar el servicio.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!adminKey) {
      toast.error("Inicia sesión como administrador para eliminar.");
      return;
    }
    try {
      await adminService.deleteService(id, adminKey);
      setServices((prev) => prev.filter((s) => s.id !== id));
      toast.success("Servicio eliminado.");
    } catch {
      toast.error("Error al eliminar el servicio.");
    }
  };

  const handleReorder = async (index: number, direction: -1 | 1) => {
    if (!adminKey) return;
    const target = index + direction;
    if (target < 0 || target >= services.length) return;
    const next = [...services];
    [next[index], next[target]] = [next[target], next[index]];
    setServices(next);
    try {
      const reordered = await adminService.reorderServices(
        next.map((s) => s.id),
        adminKey
      );
      setServices(reordered);
      toast.success("Orden actualizado.");
    } catch {
      toast.error("No se pudo guardar el orden.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Wrench size={20} className="text-sky-400" /> Especialidades & Servicios
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Administra los servicios que ofreces en la portada pública de tu portafolio.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all self-start sm:self-auto"
        >
          <Plus size={16} /> Nuevo Servicio
        </button>
      </div>

      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white">
              {editingId ? "Editar Servicio" : "Agregar Nuevo Servicio"}
            </h3>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="text-slate-400 hover:text-white p-1"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase">Nombre del Servicio *</label>
              <input
                type="text"
                required
                placeholder="Ej. Infraestructura de Redes & MikroTik"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase">Ícono</label>
              <select
                value={formData.icon_name}
                onChange={(e) => setFormData({ ...formData, icon_name: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
              >
                {ICON_OPTIONS.map((icon) => (
                  <option key={icon} value={icon}>
                    {icon}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase">Descripción *</label>
            <textarea
              rows={3}
              required
              placeholder="Describe brevemente el alcance del servicio..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none resize-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:text-white cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
            >
              {saving && <Loader2 size={14} className="animate-spin" />}
              {editingId ? "Guardar Cambios" : "Crear Servicio"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="text-xs text-slate-400 py-8 text-center">Cargando servicios...</div>
      ) : services.length === 0 ? (
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8 text-center text-xs text-slate-400">
          No hay servicios registrados.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((service, index) => (
            <div
              key={service.id}
              className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-800 text-sky-400">
                  {service.icon_name || "Cpu"}
                </span>
                <h3 className="text-sm font-bold text-white">{service.name}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{service.description}</p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => handleReorder(index, -1)}
                    className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 rounded-lg hover:bg-slate-800 cursor-pointer"
                    title="Mover antes"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    disabled={index === services.length - 1}
                    onClick={() => handleReorder(index, 1)}
                    className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30 rounded-lg hover:bg-slate-800 cursor-pointer"
                    title="Mover después"
                  >
                    <ArrowDown size={14} />
                  </button>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEdit(service)}
                    className="p-1.5 text-slate-400 hover:text-sky-400 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Editar"
                  >
                    <Edit size={15} />
                  </button>
                  <button
                    onClick={() => handleDelete(service.id)}
                    className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Eliminar"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
