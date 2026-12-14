import { api } from "./http";

const BASE_URL = "/employers/me/engagements";

export const employerCandidatePoolApi = {
  async search(engagementId, params = {}) {
    const response = await api.get(
      `${BASE_URL}/${engagementId}/candidate-pool`,
      { params },
    );
    return response.data;
  },
};
