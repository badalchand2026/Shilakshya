import { api } from "@/lib/api";

// Public endpoint: GET /api/process-steps
export const getProcessSteps = <T = unknown>() => api<T>("/process-steps");
