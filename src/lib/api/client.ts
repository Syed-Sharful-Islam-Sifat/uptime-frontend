import axios from "axios";

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL + "/api/v1",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.response.use(
  (res) => res,
  (error) => {
    const url: string = error.config?.url ?? "";
    if (
      typeof window !== "undefined" &&
      error.response?.status === 401 &&
      !url.startsWith("/auth/")
    ) {
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);
