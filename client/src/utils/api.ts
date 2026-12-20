// Every request to the backend lives in this file, so components never need to
// know about URLs or tokens.
//
// How to read a request:
//   axios.get<Bill[]>(url, config)
// The <Bill[]> part tells TypeScript "the response data is a list of bills".
import axios from "axios";

import type {
  Bill,
  Budget,
  Category,
  CategorySpendSummary,
  Subscription,
  User,
} from "../types/domain";

// ---------- What we SEND to the API ----------

type RegisterData = {
  username: string;
  email: string;
  password: string;
};

type LoginData = {
  email: string;
  password: string;
};

type ProfileData = {
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  currency: string;
  income: number;
};

type BillData = {
  name: string;
  category_id: number;
  amount: number;
  due_date: string;
  is_paid: boolean;
};

type SubscriptionData = {
  name: string;
  category_id: number;
  cost: number;
  billing_cycle: string;
  renewal_date: string;
  is_active: boolean;
};

type BudgetData = {
  name: string;
  category_id: number;
  amount: number;
};

// ---------- What the API sends BACK ----------

type AuthResponse = {
  message: string;
  authToken: string;
};

type ProfileResponse = {
  user: User;
};

type MessageResponse = {
  message: string;
};

type ValidateResponse = {
  isValid: boolean;
};

// ---------- Helpers ----------

// Comes from the .env file, e.g. http://localhost:8000/api
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

// Logged-in requests must send the token we saved when the user signed in.
// This is a function so that it reads the newest token every time.
function getAuthConfig() {
  const token = localStorage.getItem("authToken");
  return { headers: { authorization: `Bearer ${token}` } };
}

// ---------- Auth and profile ----------

export async function userRegister(formData: RegisterData) {
  const response = await axios.post<AuthResponse>(
    `${apiBaseUrl}/auth/register`,
    formData,
  );
  return response.data;
}

export async function userLogin(formData: LoginData) {
  const response = await axios.post<AuthResponse>(
    `${apiBaseUrl}/auth/login`,
    formData,
  );
  return response.data;
}

// Asks the API whether the saved token still works
export async function validateAuth() {
  const response = await axios.get<ValidateResponse>(
    `${apiBaseUrl}/auth/validate`,
    getAuthConfig(),
  );
  return response.data;
}

export async function getUserData() {
  const response = await axios.get<ProfileResponse>(
    `${apiBaseUrl}/auth/profile`,
    getAuthConfig(),
  );
  return response.data;
}

export async function editUserProfile(formData: ProfileData) {
  const response = await axios.put<MessageResponse>(
    `${apiBaseUrl}/auth/profile/edit`,
    formData,
    getAuthConfig(),
  );
  return response.data;
}

// ---------- Categories ----------

export async function getCategories() {
  const response = await axios.get<Category[]>(
    `${apiBaseUrl}/categories`,
    getAuthConfig(),
  );
  return response.data;
}

export async function getSpendByCategory() {
  const response = await axios.get<CategorySpendSummary>(
    `${apiBaseUrl}/categories/spend-by-category`,
    getAuthConfig(),
  );
  return response.data;
}

// ---------- Bills ----------

export async function getUserBills() {
  const response = await axios.get<Bill[]>(
    `${apiBaseUrl}/bills`,
    getAuthConfig(),
  );
  return response.data;
}

export async function addBill(formData: BillData) {
  const response = await axios.post<MessageResponse>(
    `${apiBaseUrl}/bills`,
    formData,
    getAuthConfig(),
  );
  return response.data;
}

export async function editBill(formData: BillData, slug: string) {
  const response = await axios.put<MessageResponse>(
    `${apiBaseUrl}/bills/${slug}`,
    formData,
    getAuthConfig(),
  );
  return response.data;
}

// The delete requests return nothing. If one fails, axios throws an error and
// the component's "catch" block deals with it.
export async function deleteBill(slug: string) {
  await axios.delete(`${apiBaseUrl}/bills/${slug}`, getAuthConfig());
}

// ---------- Subscriptions ----------

export async function getUserSubscriptions() {
  const response = await axios.get<Subscription[]>(
    `${apiBaseUrl}/subscriptions`,
    getAuthConfig(),
  );
  return response.data;
}

export async function addUserSubscription(formData: SubscriptionData) {
  const response = await axios.post<MessageResponse>(
    `${apiBaseUrl}/subscriptions`,
    formData,
    getAuthConfig(),
  );
  return response.data;
}

export async function editUserSubscription(
  formData: SubscriptionData,
  slug: string,
) {
  const response = await axios.put<MessageResponse>(
    `${apiBaseUrl}/subscriptions/${slug}`,
    formData,
    getAuthConfig(),
  );
  return response.data;
}

export async function deleteUserSubscription(slug: string) {
  await axios.delete(`${apiBaseUrl}/subscriptions/${slug}`, getAuthConfig());
}

// ---------- Budgets ----------

export async function getUserBudgets() {
  const response = await axios.get<Budget[]>(
    `${apiBaseUrl}/budgets`,
    getAuthConfig(),
  );
  return response.data;
}

export async function addUserBudget(formData: BudgetData) {
  const response = await axios.post<MessageResponse>(
    `${apiBaseUrl}/budgets`,
    formData,
    getAuthConfig(),
  );
  return response.data;
}

// Not used by any page yet, but the API supports it
export async function editUserBudget(formData: BudgetData, slug: string) {
  const response = await axios.put<MessageResponse>(
    `${apiBaseUrl}/budgets/${slug}`,
    formData,
    getAuthConfig(),
  );
  return response.data;
}

export async function deleteUserBudget(slug: string) {
  await axios.delete(`${apiBaseUrl}/budgets/${slug}`, getAuthConfig());
}
