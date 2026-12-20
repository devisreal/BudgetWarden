// Works out how much the user has spent this month.
//
// "Spent" means:
//   - bills marked as paid that are due this month (we don't know the day a bill
//     was really paid, so we use the due date)
//   - active subscriptions, as a monthly amount
import { isThisMonth } from "../../../lib/dates";
import type {
  Bill,
  Budget,
  BudgetSummary,
  CategorySpend,
  CategorySpendSummary,
  Subscription,
} from "../../../types/domain";

// How many times a year each billing cycle is paid
const paymentsPerYear: { [billingCycle: string]: number } = {
  weekly: 52,
  biweekly: 26,
  bimonthly: 24, // twice a month
  monthly: 12,
  quarterly: 4,
  semiannual: 2,
  annual: 1,
};

// Computers can't store every decimal exactly: 0.1 + 0.2 gives 0.30000000000000004.
// Rounding to 2 decimals keeps our totals tidy.
function roundMoney(amount: number) {
  return Math.round(amount * 100) / 100;
}

// What a subscription costs per month. For example £120 a year is £10 a month.
export function getMonthlyCost(subscription: Subscription) {
  // If we don't know the billing cycle, treat it as monthly
  const payments = paymentsPerYear[subscription.billing_cycle] || 12;
  return roundMoney((Number(subscription.cost) * payments) / 12);
}

// How much was spent this month, in total and in each category
export function getMonthlySpending(
  bills: Bill[],
  subscriptions: Subscription[],
): CategorySpendSummary {
  const categories: CategorySpend[] = [];

  // Adds an amount to its category, or starts a new category if it's the first one
  function addToCategory(name: string, amount: number) {
    const category = categories.find((item) => item.name === name);
    if (category) {
      category.amount = roundMoney(category.amount + amount);
    } else {
      categories.push({ name, amount, percentage: 0 });
    }
  }

  bills.forEach((bill) => {
    if (bill.is_paid && isThisMonth(bill.due_date)) {
      addToCategory(bill.category_name || "Uncategorized", Number(bill.amount));
    }
  });

  subscriptions.forEach((subscription) => {
    if (subscription.is_active) {
      addToCategory(
        subscription.category_name || "Uncategorized",
        getMonthlyCost(subscription),
      );
    }
  });

  let grandTotal = 0;
  categories.forEach((category) => {
    grandTotal = roundMoney(grandTotal + category.amount);
  });

  // The percentages need the total, so they are worked out last
  categories.forEach((category) => {
    category.percentage =
      grandTotal > 0 ? Math.round((category.amount / grandTotal) * 100) : 0;
  });

  // Biggest first
  categories.sort((a, b) => b.amount - a.amount);

  return { grandTotal, categories };
}

// Compares the user's budgets with what they spent this month. Spending in a
// category without a budget is left out, because there is nothing to compare it with.
export function getBudgetSummary(
  budgets: Budget[],
  spending: CategorySpendSummary,
): BudgetSummary {
  // Two budgets can have the same category, so add those together first
  const budgetPerCategory: { [categoryName: string]: number } = {};
  budgets.forEach((budget) => {
    const name = budget.category_name || "Uncategorized";
    const amountSoFar = budgetPerCategory[name] || 0;
    budgetPerCategory[name] = roundMoney(amountSoFar + Number(budget.amount));
  });

  const categoryNames = Object.keys(budgetPerCategory);
  let totalBudget = 0;
  let totalSpent = 0;
  let totalOver = 0;
  const overBudgetCategories: string[] = [];

  categoryNames.forEach((name) => {
    const budgeted = budgetPerCategory[name];
    const category = spending.categories.find((item) => item.name === name);
    const spent = category ? category.amount : 0;

    totalBudget = roundMoney(totalBudget + budgeted);
    totalSpent = roundMoney(totalSpent + spent);

    if (spent > budgeted) {
      totalOver = roundMoney(totalOver + spent - budgeted);
      overBudgetCategories.push(name);
    }
  });

  return {
    totalBudget,
    totalSpent,
    totalOver,
    remaining: roundMoney(totalBudget - totalSpent),
    percentageSpent:
      totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0,
    categoryCount: categoryNames.length,
    overBudgetCategories,
  };
}
