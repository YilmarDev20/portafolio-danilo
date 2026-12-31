import React, { useState, useEffect } from "react";
import { Award, Plus, Edit, Trash2, X, ExternalLink, Calendar, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Certificate } from "../../portfolio/types/portafolio-type";
import { portfolioService } from "../../portfolio/services/portfolioService";
import { adminService } from "../services/adminService";
import { ImageUploader } from "./ImageUploader";

interface CertificateManagerProps {
  adminKey: string;
}

const INITIAL_CERT = {
  title: "",
  issuer: "",
  issue_date: "",
  category: "TI",
  credential_id: "",
  certificate_url: "",
  image_url: "",
};

const CATEGORIES = ["TI", "Redes", "Desarrollo", "Cloud", "Seguridad", "Académico"];

export const CertificateManager: React.FC<CertificateManagerProps> = ({ adminKey }) => {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState(INITIAL_CERT);

  const loadCertificates = async () => {
    try {
      setLoading(true);
      const data = await portfolioService.getCertificates();
      setCertificates(Array.isArray(data) ? data : []);
    } catch {
      toast.error("No se pudieron cargar los certificados.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCertificates();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setFormData(INITIAL_CERT);
    setIsFormOpen(true);
  };

  const openEdit = (cert: Certificate) => {
    setEditingId(cert.id);
    setFormData({
      title: cert.title || "",
      issuer: cert.issuer || "",
      issue_date: cert.issue_date ? cert.issue_date.slice(0, 10) : "",
      category: cert.category || "TI",
      credential_id: cert.credential_id || "",
      certificate_url: cert.certificate_url || "",
      image_url: cert.image_url || "",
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
      title: formData.title.trim(),
      issuer: formData.issuer.trim(),
      issue_date: formData.issue_date || undefined,
      category: formData.category.trim() || "TI",
      credential_id: formData.credential_id.trim() || undefined,
      certificate_url: formData.certificate_url.trim() || undefined,
      image_url: formData.image_url.trim() || undefined,
    };

    try {
      setSaving(true);
      if (editingId) {
        const updated = await adminService.updateCertificate(editingId, payload, adminKey);
        setCertificates((prev) => prev.map((c) => (c.id === editingId ? updated : c)));
        toast.success("Certificado actualizado.");
      } else {
        const created = await adminService.createCertificate(payload, adminKey);
        setCertificates((prev) => [created, ...prev]);
        toast.success("Certificado agregado.");
      }
      setIsFormOpen(false);
    } catch {
      toast.error("No se pudo guardar el certificado.");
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
      await adminService.deleteCertificate(id, adminKey);
      setCertificates((prev) => prev.filter((c) => c.id !== id));
      toast.success("Certificado eliminado.");
    } catch {
      toast.error("Error al eliminar el certificado.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Award size={20} className="text-sky-400" /> Certificaciones & Diplomas
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Sube la imagen de cada certificado, indica la entidad emisora y su enlace de verificación.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all self-start sm:self-auto"
        >
          <Plus size={16} /> Nuevo Certificado
        </button>
      </div>

      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white">
              {editingId ? "Editar Certificado" : "Registrar Nuevo Certificado"}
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
              <label className="text-xs font-semibold text-slate-400 uppercase">Título *</label>
              <input
                type="text"
                required
                placeholder="Ej. MikroTik Certified Network Associate (MTCNA)"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase">Entidad Emisora *</label>
              <input
                type="text"
                required
                placeholder="Ej. MikroTik / Cisco / Platzi / UTP"
                value={formData.issuer}
                onChange={(e) => setFormData({ ...formData, issuer: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase">Categoría</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase">Fecha de Emisión</label>
              <input
                type="date"
                value={formData.issue_date}
                onChange={(e) => setFormData({ ...formData, issue_date: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase">ID de Credencial</label>
              <input
                type="text"
                placeholder="Ej. CERT-2026-9912"
                value={formData.credential_id}
                onChange={(e) => setFormData({ ...formData, credential_id: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase">Enlace de Verificación</label>
              <input
                type="url"
                placeholder="https://..."
                value={formData.certificate_url}
                onChange={(e) => setFormData({ ...formData, certificate_url: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase">
              Imagen del Certificado (Sube tu diploma o pega URL)
            </label>
            <ImageUploader
              value={formData.image_url}
              onChange={(url) => setFormData({ ...formData, image_url: url })}
              adminKey={adminKey}
              folder="certificates"
              placeholder="https://... o sube la imagen del certificado"
              previewClassName="w-28 h-20"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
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
              {editingId ? "Guardar Cambios" : "Crear Certificado"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="text-xs text-slate-400 py-8 text-center">Cargando certificados...</div>
      ) : certificates.length === 0 ? (
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8 text-center text-xs text-slate-400">
          No hay certificados registrados aún. Haz clic en "Nuevo Certificado" para agregar el primero.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between"
            >
              {cert.image_url && (
                <div className="h-36 w-full bg-slate-950 border-b border-slate-800 overflow-hidden">
                  <img
                    src={cert.image_url}
                    alt={cert.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="p-4 space-y-2 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20">
                    {cert.category}
                  </span>
                  {cert.issue_date && (
                    <span className="text-[11px] text-slate-500 flex items-center gap-1">
                      <Calendar size={12} /> {cert.issue_date.slice(0, 10)}
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-white line-clamp-2">{cert.title}</h3>
                <p className="text-xs text-slate-400">{cert.issuer}</p>

                {cert.certificate_url && (
                  <a
                    href={cert.certificate_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-sky-400 hover:underline pt-1"
                  >
                    <ExternalLink size={12} /> Ver credencial
                  </a>
                )}
              </div>

              <div className="px-4 py-3 border-t border-slate-800/80 flex justify-end gap-2 bg-slate-950/40">
                <button
                  onClick={() => openEdit(cert)}
                  className="p-1.5 text-slate-400 hover:text-sky-400 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                  title="Editar"
                >
                  <Edit size={15} />
                </button>
                <button
                  onClick={() => handleDelete(cert.id)}
                  className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                  title="Eliminar"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
