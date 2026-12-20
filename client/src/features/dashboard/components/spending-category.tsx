import { useContext } from "react";
import { useOutletContext } from "react-router-dom";

import { Card } from "../../../components/ui/card";
import { Progress } from "../../../components/ui/progress";
import { formatMoney } from "../../../lib/utils";
import type { DashboardOutletContext } from "../../../types/domain";
import { DashboardContext } from "../contexts/dashboard-context";
import { getUserCurrency } from "../data/options";

// The "Spending by category" box on the dashboard (see data/spending.ts for what counts)
export default function SpendingByCategory() {
  const { userData } = useOutletContext<DashboardOutletContext>();
  const { categorySpend, isSpendLoading } = useContext(DashboardContext);
  const userCurrency = getUserCurrency(userData.currency);

  if (isSpendLoading) {
    return <p>Loading...</p>;
  }

  return (
    <Card className="w-full lg:w-4/6 p-4">
      <h3 className="text-2xl font-bold text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
        Spending by category
      </h3>

      <div className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-4xl font-bold text-gray-900">
            {userCurrency.symbol}
            {formatMoney(categorySpend.grandTotal)}
          </h2>
          <p className="text-sm text-gray-500">Spent this month</p>
        </div>

        <div className="space-y-4">
          {categorySpend.categories.map((item) => (
            <div key={item.name} className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">{item.name}</span>
                <span className="text-gray-800 font-medium">
                  {userCurrency.symbol}
                  {formatMoney(item.amount)}
                </span>
              </div>
              <Progress
                value={item.percentage}
                className="h-2 bg-emerald-100"
              />
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
