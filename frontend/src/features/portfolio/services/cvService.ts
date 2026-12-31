import apiClient from "../../../api/apiClient";
import type { CVDigital } from "../types/cv.types";

export const cvService = {
  getDigitalCV: async (): Promise<CVDigital> => {
    const res = await apiClient.get<CVDigital>("/portfolio/cv/digital");
    return res.data;
  },

  updateDigitalCV: async (
    data: CVDigital,
    adminKey: string
  ): Promise<CVDigital> => {
    const res = await apiClient.put<CVDigital>("/portfolio/cv/digital", data, {
      headers: { "x-admin-key": adminKey },
    });
    return res.data;
  },

  uploadCVFile: async (
    file: File,
    adminKey: string
  ): Promise<{ message: string; relative_url: string; full_url: string }> => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await apiClient.post("/portfolio/cv/upload", formData, {
      headers: {
        "x-admin-key": adminKey,
        "Content-Type": "multipart/form-data",
      },
    });
    return res.data;
  },
};
