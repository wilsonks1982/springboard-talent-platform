import { api } from "./http";

export const candidateVisibilityApi = {
  getMyVisibility: () => api.get("/candidates/me/visibility"),

  updateMyVisibility: (payload) =>
    api.put("/candidates/me/visibility", payload),
};
