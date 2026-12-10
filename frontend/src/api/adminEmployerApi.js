import { api } from "./http";

export const adminEmployerApi = {
  getDirectory: (params) => api.get("/admin/employers/directory", { params }),

  getPendingVerifications: () =>
    api.get("/admin/employers/verifications/pending"),

  getPendingVerificationCount: () =>
    api.get("/admin/employers/verifications/pending/count"),

  getActiveEngagements: () => api.get("/admin/employers/verifications/active"),

  getActiveEngagementCount: () =>
    api.get("/admin/employers/verifications/active/count"),

  getSuspendedEngagements: () =>
    api.get("/admin/employers/verifications/suspended"),

  getSuspendedEngagementCount: () =>
    api.get("/admin/employers/verifications/suspended/count"),

  getVerificationDetails: (engagementId) =>
    api.get(`/admin/employers/verifications/${engagementId}`),

  approveVerification: (engagementId, payload) =>
    api.put(`/admin/employers/verifications/${engagementId}/approve`, payload),

  suspendEngagement: (engagementId, payload) =>
    api.put(`/admin/employers/verifications/${engagementId}/suspend`, payload),

  reinstateEngagement: (engagementId) =>
    api.put(`/admin/employers/verifications/${engagementId}/reinstate`),
};
