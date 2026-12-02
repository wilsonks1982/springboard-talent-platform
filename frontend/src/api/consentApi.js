import { api } from "./http";

export const consentApi = {
  accept: (payload) => api.post("/consents", payload),

  current: () => api.get("/consents/current"),

  getAgreement: (type) => api.get(`/consents/agreements/${type}`),
};
