export interface ApiResponse<T> {
  type: "RESULT" | "ERROR";
  message: string;
  result: T | null;
  error: null;
}

export interface AuthUser {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  is_email_verified: boolean;
  plan: "free" | "paid";
  paid_until: string | null;
}

export interface RegisterResponse {
  user: AuthUser;
  message: string;
}

export interface LoginResponse {
  user: AuthUser;
  token: string;
}

export interface MessageResponse {
  message: string;
}

export interface Monitor {
  id: number;
  user_id: number;
  name: string;
  url: string;
  interval: number;
  status: "up" | "down" | "pending";
  telegram_chat_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface DeleteResponse {
  deleted: true;
}

export interface Ping {
  id: number;
  monitor_id: number;
  status: "up" | "down";
  latency: number | null;
  response_code: number | null;
  checked_at: string;
}

export interface PingHistoryResponse {
  pings: Ping[];
  uptime: number;
  nextCursor: number | null;
}

export type Plan = "free" | "paid";

export interface PaymentRequest {
  id: number;
  user_id: number;
  transaction_id: string;
  phone_number: string;
  amount: string;
  method: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  updated_at: string;
}

export interface PaymentRequestWithUser extends PaymentRequest {
  email: string;
  first_name: string;
  last_name: string;
}

export interface PaymentStatusResult {
  plan: Plan;
  paid_until: string | null;
  latest_request: {
    status: "pending" | "approved" | "rejected";
    created_at: string;
  } | null;
}

export interface TelegramStatus {
  connected: boolean;
  chat_id: string | null;
}
