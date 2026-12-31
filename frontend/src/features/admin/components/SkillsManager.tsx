import React, { useState } from "react";
import { Cpu, Plus, Trash2, CheckCircle2, Tag } from "lucide-react";
import type { SkillCategory } from "../../portfolio/types/skills.types";

interface SkillsManagerProps {
  categories: SkillCategory[];
  adminKey: string;
  isSaving: boolean;
  onSave: (categories: SkillCategory[], adminKey: string) => Promise<boolean>;
}

export const SkillsManager: React.FC<SkillsManagerProps> = ({
  categories: initialCategories,
  adminKey,
  isSaving,
  onSave,
}) => {
  const [categories, setCategories] = useState<SkillCategory[]>(initialCategories);
  const [newSkillInputs, setNewSkillInputs] = useState<{ [key: number]: string }>({});
  const [newCategoryTitle, setNewCategoryTitle] = useState("");
  const [isAddingCategory, setIsAddingCategory] = useState(false);

  // Sincronizar si cambia desde afuera
  React.useEffect(() => {
    setCategories(initialCategories);
  }, [initialCategories]);

  const handleAddSkillToCategory = (catIndex: number) => {
    const inputVal = (newSkillInputs[catIndex] || "").trim();
    if (!inputVal) return;

    const updated = [...categories];
    if (!updated[catIndex].skills.includes(inputVal)) {
      updated[catIndex].skills.push(inputVal);
      setCategories(updated);
    }
    setNewSkillInputs({ ...newSkillInputs, [catIndex]: "" });
  };

  const handleRemoveSkillFromCategory = (catIndex: number, skillToRemove: string) => {
    const updated = [...categories];
    updated[catIndex].skills = updated[catIndex].skills.filter((s) => s !== skillToRemove);
    setCategories(updated);
  };

  const handleRemoveCategory = (catIndex: number) => {
    setCategories(categories.filter((_, i) => i !== catIndex));
  };

  const handleAddNewCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryTitle.trim()) return;
    const nextId = Math.max(...categories.map((c) => c.id || 0), 0) + 1;
    setCategories([
      ...categories,
      {
        id: nextId,
        title: newCategoryTitle.trim(),
        skills: [],
      },
    ]);
    setNewCategoryTitle("");
    setIsAddingCategory(false);
  };

  const handleSaveAll = async () => {
    await onSave(categories, adminKey);
  };

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/40 p-6 rounded-3xl border border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Cpu size={22} className="text-sky-400" /> Stack Técnico & Habilidades
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Organiza tus competencias por categorías para que los reclutadores vean tu especialización exacta.
          </p>
        </div>

        <div className="flex gap-2.5 self-start sm:self-auto">
          <button
            onClick={() => setIsAddingCategory(!isAddingCategory)}
            className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Plus size={16} /> Nueva Categoría
          </button>

          <button
            onClick={handleSaveAll}
            disabled={isSaving}
            className="px-5 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-sky-900/30 transition-all cursor-pointer disabled:opacity-50"
          >
            {isSaving ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <CheckCircle2 size={16} /> Guardar Habilidades
              </>
            )}
          </button>
        </div>
      </div>

      {/* Formulario rápido para nueva categoría */}
      {isAddingCategory && (
        <form
          onSubmit={handleAddNewCategory}
          className="p-5 rounded-2xl bg-slate-900 border border-sky-500/30 flex gap-3 items-center animate-in fade-in duration-200"
        >
          <input
            type="text"
            required
            placeholder="Nombre de la nueva categoría (Ej. Ciberseguridad & Servidores)"
            value={newCategoryTitle}
            onChange={(e) => setNewCategoryTitle(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-sky-500 outline-none"
          />
          <button
            type="submit"
            className="px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-xl text-xs cursor-pointer"
          >
            Crear
          </button>
          <button
            type="button"
            onClick={() => setIsAddingCategory(false)}
            className="px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-xl text-xs cursor-pointer"
          >
            Cancelar
          </button>
        </form>
      )}

      {/* Grid de Categorías */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat, catIdx) => (
          <div
            key={cat.id || catIdx}
            className="p-6 rounded-3xl bg-slate-900/40 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <input
                  type="text"
                  value={cat.title}
                  onChange={(e) => {
                    const updated = [...categories];
                    updated[catIdx].title = e.target.value;
                    setCategories(updated);
                  }}
                  className="text-sm font-bold text-white bg-transparent border-b border-transparent focus:border-sky-500 outline-none w-full"
                />
                <button
                  onClick={() => handleRemoveCategory(catIdx)}
                  className="p-1.5 text-slate-500 hover:text-red-400 transition-colors ml-2"
                  title="Eliminar categoría"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              {/* Chips de Skills */}
              <div className="flex flex-wrap gap-1.5 min-h-[60px]">
                {cat.skills.map((skill) => (
                  <span
                    key={skill}
                    className="text-xs bg-slate-950 text-slate-300 border border-slate-800 hover:border-sky-500/40 px-2.5 py-1 rounded-lg flex items-center gap-1.5 transition-colors group"
                  >
                    <Tag size={10} className="text-sky-400" />
                    {skill}
                    <button
                      type="button"
                      onClick={() => handleRemoveSkillFromCategory(catIdx, skill)}
                      className="text-slate-500 hover:text-red-400 font-bold ml-1"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Input para añadir nueva skill */}
            <div className="pt-4 border-t border-slate-800/60 mt-4 flex gap-2">
              <input
                type="text"
                placeholder="Nueva tecnología..."
                value={newSkillInputs[catIdx] || ""}
                onChange={(e) =>
                  setNewSkillInputs({
                    ...newSkillInputs,
                    [catIdx]: e.target.value,
                  })
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddSkillToCategory(catIdx);
                  }
                }}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:border-sky-500 outline-none"
              />
              <button
                type="button"
                onClick={() => handleAddSkillToCategory(catIdx)}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-sky-400 hover:text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
