import { api } from "./http";

export const adminEmployerApi = {
  getDirectory: (params) => api.get("/admin/employers/directory", { params }),
};
