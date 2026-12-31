import type { CVThemeKey } from "../types/cv.types";

export interface CVThemePalette {
  key: CVThemeKey;
  label: string;
  description: string;
  primaryHex: string;
  accentHex: string;
  softBgHex: string;
  softBorderHex: string;
  highlightBgHex: string;
  highlightBorderHex: string;
  guideHex: string;
  primaryRgb: [number, number, number];
  accentRgb: [number, number, number];
  softBgRgb: [number, number, number];
  softBorderRgb: [number, number, number];
  highlightBgRgb: [number, number, number];
  highlightBorderRgb: [number, number, number];
  guideRgb: [number, number, number];
  watermarkRgb: [number, number, number];
}

export const CV_THEMES: Record<CVThemeKey, CVThemePalette> = {
  navy: {
    key: "navy",
    label: "Azul Corporativo",
    description: "Clásico ejecutivo y tecnológico",
    primaryHex: "#1E3A8A",
    accentHex: "#0284C7",
    softBgHex: "#EFF6FF",
    softBorderHex: "#BFDBFE",
    highlightBgHex: "#DBEAFE",
    highlightBorderHex: "#93C5FD",
    guideHex: "#BAE6FD",
    primaryRgb: [30, 58, 138],
    accentRgb: [2, 132, 199],
    softBgRgb: [239, 246, 255],
    softBorderRgb: [191, 219, 254],
    highlightBgRgb: [219, 234, 254],
    highlightBorderRgb: [147, 197, 253],
    guideRgb: [186, 230, 253],
    watermarkRgb: [226, 238, 252],
  },
  emerald: {
    key: "emerald",
    label: "Verde Redes & TI",
    description: "Infraestructura, soporte y ciberseguridad",
    primaryHex: "#065F46",
    accentHex: "#059669",
    softBgHex: "#ECFDF5",
    softBorderHex: "#A7F3D0",
    highlightBgHex: "#D1FAE5",
    highlightBorderHex: "#6EE7B7",
    guideHex: "#A7F3D0",
    primaryRgb: [6, 95, 70],
    accentRgb: [5, 150, 105],
    softBgRgb: [236, 253, 245],
    softBorderRgb: [167, 243, 208],
    highlightBgRgb: [209, 250, 229],
    highlightBorderRgb: [110, 231, 183],
    guideRgb: [167, 243, 208],
    watermarkRgb: [220, 247, 236],
  },
  indigo: {
    key: "indigo",
    label: "Índigo Ingeniería",
    description: "Desarrollo de software y arquitectura",
    primaryHex: "#312E81",
    accentHex: "#4F46E5",
    softBgHex: "#EEF2FF",
    softBorderHex: "#C7D2FE",
    highlightBgHex: "#E0E7FF",
    highlightBorderHex: "#A5B4FC",
    guideHex: "#C7D2FE",
    primaryRgb: [49, 46, 129],
    accentRgb: [79, 70, 229],
    softBgRgb: [238, 242, 255],
    softBorderRgb: [199, 210, 254],
    highlightBgRgb: [224, 231, 255],
    highlightBorderRgb: [165, 180, 252],
    guideRgb: [199, 210, 254],
    watermarkRgb: [230, 234, 252],
  },
  slate: {
    key: "slate",
    label: "Grafito Sobrio",
    description: "Minimalista neutro de alta seriedad",
    primaryHex: "#0F172A",
    accentHex: "#334155",
    softBgHex: "#F8FAFC",
    softBorderHex: "#CBD5E1",
    highlightBgHex: "#F1F5F9",
    highlightBorderHex: "#94A3B8",
    guideHex: "#CBD5E1",
    primaryRgb: [15, 23, 42],
    accentRgb: [51, 65, 85],
    softBgRgb: [248, 250, 252],
    softBorderRgb: [203, 213, 225],
    highlightBgRgb: [241, 245, 249],
    highlightBorderRgb: [148, 163, 184],
    guideRgb: [203, 213, 225],
    watermarkRgb: [236, 240, 245],
  },
};

export function getCVTheme(key?: string): CVThemePalette {
  if (key && key in CV_THEMES) {
    return CV_THEMES[key as CVThemeKey];
  }
  return CV_THEMES.navy;
}
