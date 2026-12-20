// The shapes of the data the server works with.
//
// The first group describes rows from the database. Two things to remember:
//   - money (amount, cost, income) arrives as text, e.g. "42.50". The database
//     driver does this so that no pennies are lost to rounding.
//   - dates arrive as Date objects. They become text when we send them as JSON.

export type User = {
  id: number;
  username: string;
  email: string;
  password: string; // the hashed password, never the real one
  first_name: string | null; // null until the user fills in their profile
  last_name: string | null;
  currency: string; // 3 letter code, e.g. "GBP"
  income: string;
  slug: string;
  created_at: Date;
  updated_at: Date;
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  created_at: Date;
};

export type Bill = {
  id: number;
  user_id: number;
  category_id: number;
  name: string;
  amount: string;
  due_date: Date;
  is_paid: boolean;
  slug: string;
  created_at: Date;
  updated_at: Date;
};

export type Budget = {
  id: number;
  user_id: number;
  category_id: number;
  name: string;
  amount: string;
  slug: string;
  created_at: Date;
  updated_at: Date;
};

export type Subscription = {
  id: number;
  user_id: number;
  category_id: number;
  name: string;
  cost: string;
  billing_cycle: string;
  renewal_date: Date;
  is_active: boolean;
  slug: string;
  created_at: Date;
  updated_at: Date;
};

// The next group describes the forms the client sends us. This is what a
// correctly filled in form looks like. People can send anything, so the
// validate functions in utils/helpers.ts check each form before we use it.
// The slug is not sent by the client, the server adds it.

export type RegisterForm = {
  username: string;
  email: string;
  password: string;
  slug?: string;
};

export type LoginForm = {
  email: string;
  password: string;
};

export type ProfileForm = {
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  currency: string;
  income: number | string;
  slug?: string;
};

export type BillForm = {
  name: string;
  category_id: number;
  amount: number | string;
  due_date: string;
  is_paid?: boolean;
  slug?: string;
};

export type BudgetForm = {
  name: string;
  category_id: number;
  amount: number | string;
  slug?: string;
};

export type SubscriptionForm = {
  name: string;
  category_id: number;
  cost: number | string;
  billing_cycle: string;
  renewal_date: string;
  is_active?: boolean;
  slug?: string;
};

// The problems found in a form: the name of the field, then what is wrong with it.
// For example { name: "Bill name is required" }
export type FormErrors = {
  [field: string]: string;
};

// What the validate functions give back
export type ValidationResult = {
  formIsValid: boolean;
  data: BillForm | BudgetForm | SubscriptionForm | ProfileForm;
  errors: FormErrors;
};

// What we store inside the login token, so we know who is making a request
export type TokenPayload = {
  id: number;
  sub: string; // the user's email ("sub" is short for "subject")
  slug: string;
};

// One row of the "spending by category" query
export type CategorySpendRow = {
  category: string;
  total_amount: string;
};

// How much was spent in one category. The percentage is its share of the total.
export type CategorySpend = {
  name: string;
  amount: number;
  percentage: number;
};
