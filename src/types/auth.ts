export interface AuthUser {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  is_email_verified: boolean;
  plan: "free" | "paid";
  paid_until: string | null;
}
