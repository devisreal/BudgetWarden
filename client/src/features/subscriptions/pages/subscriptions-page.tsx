import { useContext } from "react";

import EmptyState from "../../../components/empty-state/empty-state";
import { Skeleton } from "../../../components/ui/skeleton";
import { DashboardContext } from "../../dashboard/contexts/dashboard-context";
import SubscriptionsTable from "../components/subscriptions-table";
import AddSubscriptionDrawer from "../drawers/add-subscription-drawer";

export default function SubscriptionsPage() {
  const { subscriptions, isSubscriptionsLoading } =
    useContext(DashboardContext);

  return (
    <div className="sm:px-4 py-6">
      <div className="sm:px-0 flex flex-col sm:flex-row sm:justify-between sm:items-center items-start gap-4">
        <div className="flex flex-col">
          <h2 className="text-3xl font-bold text-gray-900 sm:truncate sm:text-4xl sm:tracking-tight">
            Subscriptions
          </h2>
          <p className="mt-1 text-md sm:text-base text-gray-500">
            Your subscriptions
          </p>
        </div>

        <AddSubscriptionDrawer />
      </div>

      <div className="mt-4">
        {/* Loading? Show the grey boxes. Nothing to show? Say so. Otherwise show the list. */}
        {isSubscriptionsLoading ? (
          <Skeleton className="w-full bg-gray-100 rounded-xl p-3 space-y-3">
            <Skeleton className="h-8 w-full bg-gray-200 rounded-lg" />
            <Skeleton className="h-8 w-full bg-gray-200 rounded-lg" />
            <Skeleton className="h-8 w-full bg-gray-200 rounded-lg" />
            <Skeleton className="h-8 w-full bg-gray-200 rounded-lg" />
            <Skeleton className="h-8 w-full bg-gray-200 rounded-lg" />
          </Skeleton>
        ) : subscriptions.length === 0 ? (
          <EmptyState
            title="No subscriptions"
            message="You have no subscriptions"
          />
        ) : (
          <SubscriptionsTable />
        )}
      </div>
    </div>
  );
}
