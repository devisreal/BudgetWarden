export type User = {
  id: number;
  username: string;
  email: string;
  first_name?: string;
  last_name?: string;
  currency?: string; // 3 letter code, e.g. "GBP"
  income?: number | string;
  slug: string;
};

export type Category = {
  id: number;
  name: string;
  slug?: string;
};

export type Bill = {
  id: number;
  user_id: number;
  category_id: number;
  category_name?: string;
  name: string;
  amount: number | string;
  due_date: string;
  is_paid: boolean;
  slug: string;
};

export type Subscription = {
  id: number;
  user_id: number;
  category_id: number;
  category_name?: string;
  name: string;
  cost: number | string;
  billing_cycle: string;
  renewal_date: string;
  is_active: boolean;
  slug: string;
};

export type Budget = {
  id: number;
  user_id: number;
  category_id: number;
  category_name?: string;
  name: string;
  amount: number | string;
  slug: string;
  created_at: string;
};

export type CategorySpend = {
  name: string;
  amount: number;
  percentage: number;
};

export type CategorySpendSummary = {
  grandTotal: number;
  categories: CategorySpend[];
};

export type Currency = {
  value: string;
  display: string;
  symbol: string;
};

export type BillingCycle = {
  value: string;
  displayName: string;
};

export type DashboardOutletContext = {
  isLoading: boolean;
  userData: User;
  getUser: () => Promise<void>;
};
