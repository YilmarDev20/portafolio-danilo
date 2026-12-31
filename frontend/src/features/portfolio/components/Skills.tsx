import React from "react";
import { Code2, Cpu, Network } from "lucide-react";
import { useSkills } from "../hooks/useSkills";

const getCategoryIcon = (title: string) => {
  const lower = title.toLowerCase();
  if (lower.includes("desarrollo") || lower.includes("software") || lower.includes("fullstack")) {
    return <Code2 className="text-sky-500" size={24} />;
  }
  if (lower.includes("red") || lower.includes("infraestructura") || lower.includes("telecom")) {
    return <Network className="text-emerald-500" size={24} />;
  }
  return <Cpu className="text-purple-500" size={24} />;
};

const Skills: React.FC = () => {
  const { categories } = useSkills();

  return (
    <section id="skills" className="py-24 px-4 bg-slate-950">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-16">
          <div className="flex-1 h-px bg-linear-to-r from-transparent to-slate-800"></div>
          <h2 className="text-3xl md:text-4xl font-bold text-white">Stack Técnico</h2>
          <div className="flex-1 h-px bg-linear-to-r from-slate-800 to-transparent"></div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {categories.map((category) => (
            <div
              key={category.id || category.title}
              className="p-8 rounded-3xl bg-slate-900/20 border border-slate-800 hover:border-slate-700 transition-colors group"
            >
              <div className="mb-6 p-3 bg-slate-950 w-fit rounded-2xl border border-slate-800 group-hover:scale-110 transition-transform">
                {getCategoryIcon(category.title)}
              </div>
              <h3 className="text-xl font-bold mb-6 text-white">{category.title}</h3>
              <div className="flex flex-wrap gap-2">
                {category.skills.map((skill) => (
                  <span
                    key={skill}
                    className="text-xs font-medium bg-slate-950 text-slate-400 px-3 py-1.5 rounded-lg border border-slate-800"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Skills;