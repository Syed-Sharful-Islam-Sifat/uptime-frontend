import axios from "axios";

export interface ApiError {
  status: number;
  message: string;
}

export const extractApiError = (error: unknown): ApiError => {
  if (axios.isAxiosError(error)) {
    return {
      status: error.response?.status ?? 0,
      message: error.response?.data?.message ?? "Something went wrong",
    };
  }
  return { status: 0, message: "Something went wrong" };
};
