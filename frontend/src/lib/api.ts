import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000",
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem("trainerp_access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export const authApi = {
  async login(email: string, password: string) {
    const { data } = await api.post<{ accessToken: string }>("/auth/login", { email, password });
    if (typeof window !== "undefined") {
      window.localStorage.setItem("trainerp_access_token", data.accessToken);
    }
    return data;
  },
};

export const dashboardApi = {
  summary: async () => (await api.get("/dashboard/summary")).data,
  revenuePerVendor: async () => (await api.get("/dashboard/revenue-per-vendor")).data,
  utilization: async () => (await api.get("/dashboard/utilization")).data,
};

export const trainingsApi = {
  list: async () => (await api.get("/trainings")).data,
  create: async (payload: unknown) => (await api.post("/trainings", payload)).data,
};