import { api } from "./http";

export const adminCandidateApi = {
  getProfile: (candidateId) =>
    api.get(`/admin/candidates/${candidateId}/profile`),

  getAll: () => api.get("/admin/candidates"),

  getById: (candidateId) => api.get(`/admin/candidates/${candidateId}`),

  unpublish: (candidateId, payload) =>
    api.put(`/admin/candidates/${candidateId}/unpublish`, payload),
};
