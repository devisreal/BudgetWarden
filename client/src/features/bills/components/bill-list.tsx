import EmptyState from "../../../components/empty-state/empty-state";
import { BillsSkeletonLoader } from "../../../components/skeleton-loader/skeleton-loaders";
import { Card } from "../../../components/ui/card";
import type { Bill } from "../../../types/domain";
import BillCard from "./bill-card";

type BillListProps = {
  title: string;
  bills: Bill[];
  isLoading: boolean;
  emptyTitle: string;
  emptyMessage: string;
  showCategory?: boolean;
};

// One white box on the Bills page: a title with a list of bills under it.
// The page uses it three times (due soon, all bills, completed bills).
export default function BillList({
  title,
  bills,
  isLoading,
  emptyTitle,
  emptyMessage,
  showCategory = true,
}: BillListProps) {
  return (
    <Card className="relative mt-6 rounded-lg shadow w-full p-4">
      <h3 className="text-2xl font-bold text-gray-900 sm:truncate sm:text-2xl sm:tracking-tight">
        {title}
      </h3>

      {/* Loading? Show the grey boxes. Nothing to show? Say so. Otherwise show the list. */}
      {isLoading ? (
        <BillsSkeletonLoader />
      ) : bills.length === 0 ? (
        <EmptyState title={emptyTitle} message={emptyMessage} />
      ) : (
        <ul className="flex flex-col mt-4 gap-4">
          {bills.map((bill) => (
            <BillCard key={bill.id} bill={bill} showCategory={showCategory} />
          ))}
        </ul>
      )}
    </Card>
  );
}
