import { api } from "./http";

export const authApi = {
  register: (payload) => api.post("/auth/register", payload),
  login: (payload) => api.post("/auth/login", payload),
  logout: () => api.post("/auth/logout"),
  me: () => api.get("/auth/me"),
  status: () => api.get("/auth/registration/status"),
  verifyEmail: (payload, accessToken) =>
    api.post("/auth/email/verify", payload, {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    }),

  resendEmail: (accessToken) =>
    api.post("/auth/email/resend", null, {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    }),
  sendOtp: () => api.post("/auth/phone/send-otp"),
  verifyOtp: (payload) => api.post("/auth/phone/verify-otp", payload),
  sendWhatsAppOtp: () => api.post("/auth/whatsapp/send-otp"),
  verifyWhatsAppOtp: (payload) =>
    api.post("/auth/whatsapp/verify-otp", payload),
  requestPasswordReset: (payload) => api.post("/auth/password/forgot", payload),
  resetPassword: (payload) => api.post("/auth/password/reset", payload),
};
