import { apiRequest } from "./client";

export type UserRole = "MEMBER" | "ADMIN" | "COUNTRY_ADMIN";

export type CompanyInfo = {
  id: string;
  name: string;
  sector?: string | null;
  country: string;
  website?: string | null;
  description?: string | null;
  membershipTier: string;
  verified: boolean;
};

export type AuthUser = {
  id: string;
  email: string;
  role: UserRole;
  status?: string;
  company?: CompanyInfo | null;
};

export function register(email: string, password: string, companyName?: string) {
  return apiRequest<{ ok: boolean; user: AuthUser }>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password, companyName }),
  });
}

export function login(email: string, password: string) {
  return apiRequest<{ ok: boolean; user: AuthUser }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function adminLogin(email: string, password: string) {
  return apiRequest<{ ok: boolean; user: AuthUser }>("/auth/admin/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function logout() {
  return apiRequest<{ ok: boolean }>("/auth/logout", { method: "POST" });
}

export function getMe() {
  return apiRequest<{ ok: boolean; user: AuthUser }>("/auth/me");
}

export function changePassword(currentPassword: string, newPassword: string) {
  return apiRequest<{ ok: boolean; message: string }>("/auth/password", {
    method: "PATCH",
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export function verifyPasswordSetupToken(token: string) {
  return apiRequest<{ ok: boolean; email: string; companyName: string }>(
    `/auth/set-password/verify?token=${encodeURIComponent(token)}`
  );
}

export function completePasswordSetup(token: string, password: string) {
  return apiRequest<{
    ok: boolean;
    email: string;
    loginPath: string;
    loginEmailSent: boolean;
    emailMode: string;
    message: string;
  }>("/auth/set-password", {
    method: "POST",
    body: JSON.stringify({ token, password }),
  });
}
