import { api } from "./http";

const BASE_URL = "/taxonomy";

export const taxonomyApi = {
  async getFunctions() {
    const response = await api.get(`${BASE_URL}/functions`);
    return response.data || [];
  },

  async getIndustries() {
    const response = await api.get(`${BASE_URL}/industries`);
    return response.data || [];
  },

  async getSkills() {
    const response = await api.get(`${BASE_URL}/skills`);
    return response.data || [];
  },
};
