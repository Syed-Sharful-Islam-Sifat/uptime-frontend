import { apiClient } from "./client";
import type { ApiResponse, RegisterResponse, LoginResponse, MessageResponse } from "@/types/api";
import type { RegisterInput, LoginInput, ResendVerificationInput } from "@/lib/schemas/auth.schema";

export const authApi = {
  register: async (data: RegisterInput): Promise<RegisterResponse> => {
    const res = await apiClient.post<ApiResponse<RegisterResponse>>("/auth/register", data);
    return res.data.result!;
  },

  login: async (data: LoginInput): Promise<LoginResponse> => {
    const res = await apiClient.post<ApiResponse<LoginResponse>>("/auth/login", data);
    return res.data.result!;
  },

  verifyEmail: async (token: string): Promise<MessageResponse> => {
    const res = await apiClient.get<ApiResponse<MessageResponse>>("/auth/verify-email", {
      params: { token },
    });
    return res.data.result!;
  },

  resendVerification: async (data: ResendVerificationInput): Promise<MessageResponse> => {
    const res = await apiClient.post<ApiResponse<MessageResponse>>(
      "/auth/resend-verification",
      data,
    );
    return res.data.result!;
  },
};
