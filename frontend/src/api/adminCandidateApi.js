import { api } from "./http";

export const adminCandidateApi = {
  getProfile: (candidateId) =>
    api.get(`/admin/candidates/${candidateId}/profile`),

  getResume: (candidateId) =>
    api.get(`/admin/candidates/${candidateId}/resume`, {
      responseType: "blob",
    }),

  getAll: () => api.get("/admin/candidates"),

  getDirectory: (params) => api.get("/admin/candidates/directory", { params }),

  searchTalent: (params) => api.get("/admin/talent-search", { params }),

  getById: (candidateId) => api.get(`/admin/candidates/${candidateId}`),

  unpublish: (candidateId, payload) =>
    api.put(`/admin/candidates/${candidateId}/unpublish`, payload),

  getPendingVerifications: () => api.get("/admin/employment-verifications"),

  getEmploymentVerification: (candidateId) =>
    api.get(`/admin/employment-verifications/${candidateId}`),

  getEmploymentVerificationDocument: (candidateId, documentType) =>
    api.get(
      `/admin/employment-verifications/${candidateId}/documents/${documentType}`,
      { responseType: "blob" },
    ),

  markEmploymentVerified: (candidateId) =>
    api.put(`/admin/employment-verifications/${candidateId}/verify`),
};
