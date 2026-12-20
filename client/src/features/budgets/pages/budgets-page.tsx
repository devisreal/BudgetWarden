import { format } from "date-fns";
import { Banknote, PieChart, ShoppingBag } from "lucide-react";
import { useContext } from "react";
import { useOutletContext } from "react-router-dom";

import { DashboardSkeletonLoader } from "../../../components/skeleton-loader/skeleton-loaders";
import { Card, CardContent } from "../../../components/ui/card";
import { Progress } from "../../../components/ui/progress";
import { formatMoney } from "../../../lib/utils";
import type { DashboardOutletContext } from "../../../types/domain";
import { DashboardContext } from "../../dashboard/contexts/dashboard-context";
import { getUserCurrency } from "../../dashboard/data/options";
import { getBudgetSummary } from "../../dashboard/data/spending";
import BudgetCard from "../components/budget-card";
import AddBudgetForm from "../forms/add-budget-form";

export default function BudgetsPage() {
  const { userData } = useOutletContext<DashboardOutletContext>();
  const { budgets, isBudgetsLoading, categorySpend, isSpendLoading } =
    useContext(DashboardContext);
  const userCurrency = getUserCurrency(userData.currency);

  if (isBudgetsLoading || isSpendLoading) {
    return <DashboardSkeletonLoader />;
  }

  const summary = getBudgetSummary(budgets, categorySpend);
  const isOverBudget = summary.overBudgetCategories.length > 0;

  return (
    <main className="sm:px-4 py-6">
      <section className="lg:flex lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <h2 className="text-3xl font-bold text-gray-900 sm:truncate sm:text-4xl sm:tracking-tight">
            Budgets
          </h2>
          <p className="mt-1 text-md sm:text-base text-gray-500">
            Manage your monthly spending targets
          </p>
        </div>
        <div className="mt-5 flex lg:mt-0 lg:ml-4">
          <div className="sm:ml-3">
            <AddBudgetForm />
          </div>
        </div>
      </section>

      {/* Budget Summary Cards, for the current month */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 mt-6">
        <Card>
          <CardContent className="p-6 py-0">
            <div className="flex items-center justify-between">
              <div className="bg-emerald-100 p-3 rounded-full">
                <Banknote className="h-6 w-6 text-emerald-600" />
              </div>
              <span className="text-sm text-gray-500">Total Budget</span>
            </div>
            <div className="mt-4">
              <div className="text-3xl font-bold">
                {userCurrency.symbol}
                {formatMoney(summary.totalBudget)}
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-gray-500">
                  {format(new Date(), "MMMM yyyy")}
                </span>
                <span className="text-xs text-gray-500">
                  {summary.categoryCount}{" "}
                  {summary.categoryCount === 1 ? "category" : "categories"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 py-0">
            <div className="flex items-center justify-between">
              <div className="bg-emerald-100 p-3 rounded-full">
                <ShoppingBag className="h-6 w-6 text-emerald-600" />
              </div>
              <span className="text-sm text-gray-500">Spent From Budgets</span>
            </div>
            <div className="mt-4">
              <div className="text-3xl font-bold">
                {userCurrency.symbol}
                {formatMoney(summary.totalSpent)}
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-gray-500">
                  {summary.percentageSpent}% of budget
                </span>
                {summary.remaining >= 0 ? (
                  <span className="text-xs text-emerald-600">
                    {userCurrency.symbol}
                    {formatMoney(summary.remaining)} remaining
                  </span>
                ) : (
                  <span className="text-xs text-red-600">
                    {userCurrency.symbol}
                    {/* Take the minus sign away, because we say "over" instead */}
                    {formatMoney(Math.abs(summary.remaining))} over
                  </span>
                )}
              </div>
              {/* The bar is full at 100, even if more than that was spent */}
              <Progress
                value={Math.min(summary.percentageSpent, 100)}
                className="h-1.5 mt-2 bg-emerald-100"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 py-0">
            <div className="flex items-center justify-between">
              <div className="bg-red-100 p-3 rounded-full">
                <PieChart className="h-6 w-6 text-red-600" />
              </div>
              <span className="text-sm text-gray-500">Over Budget</span>
            </div>
            <div className="mt-4">
              <div className="text-3xl font-bold">
                {summary.overBudgetCategories.length}
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-gray-500">
                  {summary.overBudgetCategories.length === 1
                    ? "category"
                    : "categories"}
                </span>
                {isOverBudget && (
                  <span className="text-xs text-red-600">
                    {userCurrency.symbol}
                    {formatMoney(summary.totalOver)} over
                  </span>
                )}
              </div>
              {isOverBudget ? (
                <div className="mt-2 p-1 bg-red-50 rounded text-xs text-red-700">
                  {summary.overBudgetCategories.join(", ")}
                </div>
              ) : (
                <div className="mt-2 p-1 bg-emerald-50 rounded text-xs text-emerald-700">
                  Nothing is over budget
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {budgets.map((budget) => (
          <BudgetCard key={budget.id} budget={budget} />
        ))}
      </div>
    </main>
  );
}
