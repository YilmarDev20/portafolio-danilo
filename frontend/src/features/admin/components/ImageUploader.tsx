import React, { useRef, useState } from "react";
import { Upload, Loader2, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { adminService } from "../services/adminService";

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  adminKey: string;
  folder: "projects" | "certificates" | "avatars" | "general";
  placeholder?: string;
  previewClassName?: string;
  showPreview?: boolean;
}

/**
 * Optimiza y redimensiona la imagen en el navegador a formato WebP antes de subirla
 * para ahorrar espacio en Supabase Storage y acelerar la carga del portafolio.
 */
async function optimizeImageToWebP(file: File, maxDimension: number): Promise<File> {
  if (file.type === "image/gif" || !file.type.startsWith("image/")) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new window.Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;
      if (width > maxDimension || height > maxDimension) {
        if (width >= height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^.]+$/, "");
          resolve(new File([blob], `${baseName}.webp`, { type: "image/webp" }));
        },
        "image/webp",
        0.82
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

/**
 * Componente reutilizable que combina entrada por URL pública y subida directa de imagen al servidor.
 */
export const ImageUploader: React.FC<ImageUploaderProps> = ({
  value,
  onChange,
  adminKey,
  folder,
  placeholder = "https://... o sube una imagen desde tu PC",
  previewClassName = "w-24 h-16",
  showPreview = true,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!adminKey) {
      toast.error("Inicia sesión como administrador para subir imágenes.");
      return;
    }

    try {
      setUploading(true);
      const maxDim = folder === "avatars" ? 600 : 1400;
      const optimizedFile = await optimizeImageToWebP(file, maxDim);
      const uploadedUrl = await adminService.uploadImage(optimizedFile, folder, adminKey);
      onChange(uploadedUrl);
      const finalKb = Math.max(1, Math.round(optimizedFile.size / 1024));
      toast.success(`Imagen optimizada y subida (${finalKb} KB).`);
    } catch (err: any) {
      const detail = err?.response?.data?.detail || "Error al subir la imagen.";
      toast.error(detail);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center w-full">
      <div className="flex-1 flex gap-2 items-center">
        <input
          type="url"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-600 focus:border-sky-500 outline-none transition-all"
        />

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="px-3.5 py-2.5 bg-slate-800 hover:bg-sky-600 disabled:opacity-50 text-slate-200 hover:text-white rounded-xl border border-slate-700 hover:border-sky-500 text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 cursor-pointer active:scale-95"
          title="Subir imagen desde tu computadora"
        >
          {uploading ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              <span className="hidden sm:inline">Subiendo...</span>
            </>
          ) : (
            <>
              <Upload size={14} />
              <span className="hidden sm:inline">Subir</span>
            </>
          )}
        </button>
      </div>

      {showPreview && value && (
        <div
          className={`${previewClassName} rounded-xl overflow-hidden border border-slate-700 shrink-0 relative bg-slate-950 flex items-center justify-center`}
        >
          <img
            src={value}
            alt="Vista previa"
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
          <ImageIcon size={14} className="text-slate-700 absolute -z-10" />
        </div>
      )}
    </div>
  );
};
