import React, { useState, useEffect } from "react";
import { Mail, Trash2, RefreshCw, Calendar, User } from "lucide-react";
import { toast } from "sonner";
import type { ContactMessage } from "../../portfolio/types/portafolio-type";
import { adminService } from "../services/adminService";

interface MessagesManagerProps {
  adminKey: string;
}

export const MessagesManager: React.FC<MessagesManagerProps> = ({ adminKey }) => {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const loadMessages = async () => {
    if (!adminKey) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const data = await adminService.getMessages(adminKey);
      setMessages(Array.isArray(data) ? data : []);
    } catch {
      toast.error("No se pudieron cargar los mensajes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, [adminKey]);

  const handleDelete = async (id: number) => {
    if (!adminKey) return;
    try {
      await adminService.deleteMessage(id, adminKey);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      toast.success("Mensaje eliminado.");
    } catch {
      toast.error("No se pudo eliminar el mensaje.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Mail size={20} className="text-sky-400" /> Bandeja de Mensajes
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Consultas enviadas por visitantes desde el formulario de contacto.
          </p>
        </div>

        <button
          onClick={loadMessages}
          className="p-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl border border-slate-800 cursor-pointer"
          title="Actualizar mensajes"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      {!adminKey ? (
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8 text-center text-xs text-slate-400">
          Inicia sesión como administrador para ver los mensajes recibidos.
        </div>
      ) : loading ? (
        <div className="text-xs text-slate-400 py-8 text-center">Cargando mensajes...</div>
      ) : messages.length === 0 ? (
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8 text-center text-xs text-slate-400">
          No tienes mensajes nuevos en la bandeja.
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row justify-between gap-4"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <User size={14} className="text-sky-400" /> {msg.full_name}
                  </span>
                  <a
                    href={`mailto:${msg.email}`}
                    className="text-sky-400 hover:underline font-mono"
                  >
                    {msg.email}
                  </a>
                  {msg.created_at && (
                    <span className="text-slate-500 flex items-center gap-1">
                      <Calendar size={12} /> {new Date(msg.created_at).toLocaleString("es-PE")}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                  {msg.message_content}
                </p>
              </div>

              <button
                onClick={() => handleDelete(msg.id)}
                className="p-2 text-slate-500 hover:text-red-400 hover:bg-slate-800 rounded-xl transition-colors self-start cursor-pointer"
                title="Eliminar mensaje"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
