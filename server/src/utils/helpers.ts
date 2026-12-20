import slugify from "slugify";
import { pool } from "../db/connection.js";
import type {
  BillForm,
  BudgetForm,
  FormErrors,
  ProfileForm,
  SubscriptionForm,
  ValidationResult,
} from "../types/domain.js";

// Turns a name into text that is safe to use in a web address, with 2 random
// characters at the end so that two items with the same name get different slugs.
// For example "Council Tax" becomes "council-tax-k3"
export function generateSlug(text: string): string {
  // TypeScript only finds the slugify function under .default. It is the same function.
  return (
    slugify.default(text, {
      lower: true,
      strict: true,
      remove: /[*+~.()'"!:@]/g,
    }) +
    "-" +
    Math.random().toString(36).substring(2, 4)
  );
}

// Is this username or email already taken?
export async function checkExistingUser(
  username: string,
  email: string,
): Promise<boolean> {
  try {
    const query = `
        SELECT EXISTS(
          SELECT 1 FROM users 
          WHERE username = $1 OR email = $2
        ) AS "exists";
      `;
    const result = await pool.query(query, [username, email]);
    return result.rows[0].exists;
  } catch (error) {
    console.error("Error checking existing user:", error);
    throw error;
  }
}

// Is this date before today? Only used when adding something new. Editing has to
// allow past dates, otherwise an overdue bill could never be marked as paid.
export function isInThePast(dateText: string): boolean {
  // An empty date is a different problem, which the validate functions report
  if (!dateText) {
    return false;
  }

  const today = new Date();
  // Set the clock to midnight, so that something due today is still allowed
  today.setHours(0, 0, 0, 0);
  return new Date(dateText) < today;
}

// Checks an amount of money. Gives back the message to show, or empty text if it is fine.
// We can't use "if (!amount)" here, because JavaScript treats 0 as empty too, and 0 is
// a real amount (a free trial, for example).
function checkMoney(amount: number | string, label: string): string {
  if (amount === undefined || amount === null || amount === "") {
    return `${label} is required`;
  }
  if (!Number.isFinite(Number(amount))) {
    return `${label} must be a number`;
  }
  if (Number(amount) < 0) {
    return `${label} must be positive`;
  }
  return "";
}

// The validate functions check a form and collect every problem they find, so the
// client can show all the messages at once instead of one at a time
export function validateBillsForm(data: BillForm): ValidationResult {
  let formIsValid = true;
  const errors: FormErrors = {};

  if (!data.name) {
    formIsValid = false;
    errors["name"] = "Bill name is required";
  }
  if (!data.category_id) {
    formIsValid = false;
    errors["category_id"] = "Category is required";
  }
  const amountProblem = checkMoney(data.amount, "Amount");
  if (amountProblem) {
    formIsValid = false;
    errors["amount"] = amountProblem;
  }
  if (!data.due_date) {
    formIsValid = false;
    errors["due_date"] = "Due Date is required";
  } else {
    const date = new Date(data.due_date);
    // Text that is not a date becomes an "Invalid Date", and its time is not a number
    if (isNaN(date.getTime())) {
      formIsValid = false;
      errors["due_date"] = "Please enter a valid date";
    }
  }

  return { formIsValid, data, errors };
}

export function validateUserForm(data: ProfileForm): ValidationResult {
  let formIsValid = true;
  const errors: FormErrors = {};

  if (!data.first_name) {
    formIsValid = false;
    errors["first_name"] = "First name is required";
  }
  if (!data.last_name) {
    formIsValid = false;
    errors["last_name"] = "Last name is required";
  }
  if (!data.username) {
    formIsValid = false;
    errors["username"] = "Username is required";
  }
  if (!data.email) {
    formIsValid = false;
    errors["email"] = "Email address is required";
  }
  if (!data.currency) {
    formIsValid = false;
    errors["currency"] = "Currency is required";
  }
  const incomeProblem = checkMoney(data.income, "Income");
  if (incomeProblem) {
    formIsValid = false;
    errors["income"] = incomeProblem;
  }

  return { formIsValid, data, errors };
}

export function validateSubscriptionsForm(
  data: SubscriptionForm,
): ValidationResult {
  let formIsValid = true;
  const errors: FormErrors = {};

  if (!data.name) {
    formIsValid = false;
    errors["name"] = "Subscription name is required";
  }
  if (!data.category_id) {
    formIsValid = false;
    errors["category_id"] = "Category is required";
  }
  const costProblem = checkMoney(data.cost, "Cost");
  if (costProblem) {
    formIsValid = false;
    errors["cost"] = costProblem;
  }
  if (!data.billing_cycle) {
    formIsValid = false;
    errors["billing_cycle"] = "Billing cycle is required";
  }
  if (!data.renewal_date) {
    formIsValid = false;
    errors["renewal_date"] = "Renewal Date is required";
  } else {
    const date = new Date(data.renewal_date);
    if (isNaN(date.getTime())) {
      formIsValid = false;
      errors["renewal_date"] = "Please enter a valid date";
    }
  }

  return { formIsValid, data, errors };
}

export function validateBudgetsForm(data: BudgetForm): ValidationResult {
  let formIsValid = true;
  const errors: FormErrors = {};

  if (!data.name) {
    formIsValid = false;
    errors["name"] = "Budget name is required";
  }
  if (!data.category_id) {
    formIsValid = false;
    errors["category_id"] = "Category is required";
  }
  const amountProblem = checkMoney(data.amount, "Amount");
  if (amountProblem) {
    formIsValid = false;
    errors["amount"] = amountProblem;
  }

  return { formIsValid, data, errors };
}
