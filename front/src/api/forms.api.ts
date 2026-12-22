import { apiRequest } from "./client";

export type FormCategory = "membership" | "service" | "contact" | "country-partner" | "newsletter" | "general";

export type FormSubmissionResponse = {
  ok: boolean;
  id?: string;
  message: string;
};

export function submitForm(
  category: FormCategory,
  payload: Record<string, string>,
  files?: File[],
  fileRoles?: string[]
) {
  if (files && files.length > 0) {
    const fd = new FormData();
    fd.append("category", category);
    fd.append("payload", JSON.stringify(payload));
    files.forEach((f, idx) => {
      fd.append("files", f);
      if (fileRoles && fileRoles[idx]) {
        fd.append("fileRoles", fileRoles[idx]);
      }
    });
    return apiRequest<FormSubmissionResponse>("/forms/submit", { method: "POST", body: fd, timeoutMs: 60000 });
  }
  return apiRequest<FormSubmissionResponse>("/forms/submit", {
    method: "POST",
    body: JSON.stringify({ category, payload }),
  });
}

export function submitNewsletter(email: string, interests?: string) {
  return apiRequest<FormSubmissionResponse>("/forms/newsletter", {
    method: "POST",
    body: JSON.stringify({ email, interests }),
  });
}
