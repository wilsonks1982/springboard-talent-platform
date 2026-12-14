import { api } from "./http";

const BASE_URL = "/employers/me/engagements";

export const employerJobApi = {
  async create(engagementId, data) {
    const response = await api.post(`${BASE_URL}/${engagementId}/jobs`, data);
    return response.data;
  },

  async getByEngagement(engagementId) {
    const response = await api.get(`${BASE_URL}/${engagementId}/jobs`);
    return response.data || [];
  },

  async update(engagementId, jobId, data) {
    const response = await api.put(
      `${BASE_URL}/${engagementId}/jobs/${jobId}`,
      data,
    );
    return response.data;
  },
};
