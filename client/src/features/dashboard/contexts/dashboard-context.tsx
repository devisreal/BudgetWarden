// Loads the user's bills, subscriptions, budgets and categories once, then
// shares them with every dashboard page.
//
// React "context" lets any component inside <DashboardProvider> read this data
// directly, instead of passing it down through props again and again.
import { type ReactNode, createContext, useEffect, useState } from "react";
import { toast } from "sonner";

import { getDaysUntil, isThisMonth } from "../../../lib/dates";
import type {
  Bill,
  Budget,
  Category,
  CategorySpendSummary,
  Subscription,
} from "../../../types/domain";
import {
  getCategories,
  getUserBills,
  getUserBudgets,
  getUserSubscriptions,
} from "../../../utils/api";
import { getMonthlySpending } from "../data/spending";

// Everything a component gets from useContext(DashboardContext)
type DashboardContextValue = {
  categories: Category[];
  categorySpend: CategorySpendSummary;
  isSpendLoading: boolean;

  bills: Bill[];
  upcomingBills: Bill[];
  totalBillsThisMonth: string;
  isBillsLoading: boolean;
  getBills: () => Promise<void>;

  subscriptions: Subscription[];
  totalSubscriptions: string;
  isSubscriptionsLoading: boolean;
  getSubscriptions: () => Promise<void>;

  budgets: Budget[];
  isBudgetsLoading: boolean;
  getBudgets: () => Promise<void>;
};

// createContext needs a starting value. The real one is given by
// DashboardProvider below, so we start with an empty object and use "as" to
// tell TypeScript which type it is going to be.
const DashboardContext = createContext({} as DashboardContextValue);

type DashboardProviderProps = {
  children: ReactNode; // ReactNode = anything React can show on the page
};

function DashboardProvider({ children }: DashboardProviderProps) {
  // <Category[]> tells TypeScript what the empty list will hold later
  const [categories, setCategories] = useState<Category[]>([]);
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(true);

  const [bills, setBills] = useState<Bill[]>([]);
  const [isBillsLoading, setIsBillsLoading] = useState(true);

  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [isSubscriptionsLoading, setIsSubscriptionsLoading] = useState(true);

  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [isBudgetsLoading, setIsBudgetsLoading] = useState(true);

  // ---------- Loading data from the API ----------
  // The bills, subscriptions and budgets functions are also shared, so a form
  // can call them to refresh the list after adding, editing or deleting.

  async function loadCategories() {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (error) {
      console.log(error);
      toast.error("Could not load categories");
    }
    setIsCategoriesLoading(false);
  }

  async function getBills() {
    try {
      const data = await getUserBills();
      setBills(data);
    } catch (error) {
      console.log(error);
      toast.error("Could not load your bills");
    }
    setIsBillsLoading(false);
  }

  async function getSubscriptions() {
    try {
      const data = await getUserSubscriptions();
      setSubscriptions(data);
    } catch (error) {
      console.log(error);
      toast.error("Could not load your subscriptions");
    }
    setIsSubscriptionsLoading(false);
  }

  async function getBudgets() {
    try {
      const data = await getUserBudgets();
      setBudgets(data);
    } catch (error) {
      console.log(error);
      toast.error("Could not load your budgets");
    }
    setIsBudgetsLoading(false);
  }

  // The empty [] means: run this once, when the dashboard first opens
  useEffect(() => {
    loadCategories();
    getBills();
    getSubscriptions();
    getBudgets();
  }, []);

  // ---------- Preparing the data for the pages ----------

  // The API only sends a category_id, so we look up the name to show
  function getCategoryName(categoryId: number) {
    const category = categories.find((item) => item.id === categoryId);
    return category ? category.name : "Uncategorized";
  }

  // "...bill" copies every field of the bill, then we add category_name to it
  const billsWithCategory = bills.map((bill) => {
    return { ...bill, category_name: getCategoryName(bill.category_id) };
  });

  const budgetsWithCategory = budgets.map((budget) => {
    return { ...budget, category_name: getCategoryName(budget.category_id) };
  });

  const subscriptionsWithCategory = subscriptions.map((subscription) => {
    return {
      ...subscription,
      category_name: getCategoryName(subscription.category_id),
    };
  });
  // Sort by name, A to Z
  subscriptionsWithCategory.sort((a, b) => a.name.localeCompare(b.name));

  // Unpaid bills that are due in the next 7 days
  const upcomingBills = billsWithCategory.filter((bill) => {
    const daysLeft = getDaysUntil(bill.due_date);
    return !bill.is_paid && daysLeft >= 0 && daysLeft <= 7;
  });

  // Worked out from the lists above, so it updates by itself when a bill or
  // subscription changes. It needs all three lists, so it waits for them to load.
  const categorySpend = getMonthlySpending(
    billsWithCategory,
    subscriptionsWithCategory,
  );
  const isSpendLoading =
    isCategoriesLoading || isBillsLoading || isSubscriptionsLoading;

  // Every bill due this month, paid or not
  let totalBillsThisMonth = 0;
  bills.forEach((bill) => {
    if (isThisMonth(bill.due_date)) {
      totalBillsThisMonth += Number(bill.amount);
    }
  });

  let totalSubscriptions = 0;
  subscriptions.forEach((subscription) => {
    totalSubscriptions += Number(subscription.cost);
  });

  return (
    <DashboardContext.Provider
      value={{
        categories,
        categorySpend,
        isSpendLoading,

        bills: billsWithCategory,
        upcomingBills,
        totalBillsThisMonth: totalBillsThisMonth.toFixed(2), // always 2 decimals, e.g. "12.50"
        isBillsLoading,
        getBills,

        subscriptions: subscriptionsWithCategory,
        totalSubscriptions: totalSubscriptions.toFixed(2),
        isSubscriptionsLoading,
        getSubscriptions,

        budgets: budgetsWithCategory,
        isBudgetsLoading,
        getBudgets,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export { DashboardContext, DashboardProvider };
