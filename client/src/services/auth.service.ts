import { api } from "@/lib/api";
import type { AuthPayload, User } from "@/types/auth";

const json = (data: unknown) => ({ method: "POST", body: JSON.stringify(data) });

export const authService = {
  register: (data: { fullName: string; email: string; password: string }) =>
    api<User>("/auth/register", json(data)),

  login: (data: { email: string; password: string }) => api<AuthPayload>("/auth/login", json(data)),

  logout: () => api<null>("/auth/logout", { method: "POST" }),

  me: () => api<{ user: User }>("/auth/me"),

  forgotPassword: (email: string) => api<null>("/auth/forgot-password", json({ email })),

  verifyResetOtp: (email: string, otp: string) => api<null>("/auth/verify-reset-otp", json({ email, otp })),

  resetPassword: (email: string, otp: string, newPassword: string) =>
    api<null>("/auth/reset-password", json({ email, otp, newPassword })),

  updateProfile: (fullName: string) =>
    api<{ user: User }>("/auth/profile", { method: "PATCH", body: JSON.stringify({ fullName }) }),

  changePassword: (currentPassword: string, newPassword: string) =>
    api<null>("/auth/change-password", { method: "PATCH", body: JSON.stringify({ currentPassword, newPassword }) }),
};
