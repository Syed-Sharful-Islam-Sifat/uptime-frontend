export type Plan = "free" | "paid";

export interface UserPlanStatus {
  plan: Plan;
  paid_until: string | null;
}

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

export interface PlanConfig {
  name: string;
  price_bdt: number;
  monitors: number;
  check_interval_minutes: number;
  duration_days?: number;
}

export interface PlansResult {
  plans: {
    free: PlanConfig;
    paid: PlanConfig;
  };
}

export interface PaymentStatusResult {
  plan: Plan;
  paid_until: string | null;
  latest_request: {
    status: "pending" | "approved" | "rejected";
    created_at: string;
  } | null;
}
