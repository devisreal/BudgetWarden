import { useContext } from "react";

import { DashboardContext } from "../../dashboard/contexts/dashboard-context";
import BillList from "../components/bill-list";
import AddBillDrawer from "../drawers/add-bill-drawer";

export default function BillsPage() {
  const { bills, upcomingBills, isBillsLoading } = useContext(DashboardContext);

  const paidBills = bills.filter((bill) => bill.is_paid);
  const unpaidBills = bills.filter((bill) => !bill.is_paid);

  return (
    <main className="sm:p-4 py-6">
      <section className="lg:flex lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <h2 className="text-3xl font-bold text-gray-900 sm:truncate sm:text-4xl sm:tracking-tight">
            Bills
          </h2>
        </div>
        <div className="mt-5 flex lg:mt-0 lg:ml-4">
          <div className="sm:ml-3">
            <AddBillDrawer />
          </div>
        </div>
      </section>

      <BillList
        title="Due Soon"
        bills={upcomingBills}
        isLoading={isBillsLoading}
        emptyTitle="No upcoming bills"
        emptyMessage="You have no upcoming bills"
        showCategory={false}
      />

      <BillList
        title="All Bills"
        bills={unpaidBills}
        isLoading={isBillsLoading}
        emptyTitle="No bills"
        emptyMessage="You have no bills"
      />

      <BillList
        title="Completed Bills"
        bills={paidBills}
        isLoading={isBillsLoading}
        emptyTitle="No completed bills"
        emptyMessage="You have not completed any bills"
      />
    </main>
  );
}
