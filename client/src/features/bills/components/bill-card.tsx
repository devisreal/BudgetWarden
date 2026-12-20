import { format } from "date-fns";
import {
  CheckIcon,
  CircleDashed,
  ReceiptText,
  Trash2,
  XIcon,
} from "lucide-react";
import { useContext } from "react";
import { useOutletContext } from "react-router-dom";
import { toast } from "sonner";

import { Badge } from "../../../components/ui/badge";
import { getDaysUntil } from "../../../lib/dates";
import { numberWithCommas } from "../../../lib/utils";
import type { Bill, DashboardOutletContext } from "../../../types/domain";
import { deleteBill } from "../../../utils/api";
import { DashboardContext } from "../../dashboard/contexts/dashboard-context";
import { getUserCurrency } from "../../dashboard/data/options";
import EditBillDrawer from "../drawers/edit-bill-drawer";

type BillCardProps = {
  bill: Bill;
  // Optional. If the parent leaves them out, they default to true (see below)
  showStatus?: boolean;
  showDelete?: boolean;
  showCategory?: boolean;
};

export default function BillCard({
  bill,
  showStatus = true,
  showDelete = true,
  showCategory = true,
}: BillCardProps) {
  const { userData } = useOutletContext<DashboardOutletContext>();
  const { getBills } = useContext(DashboardContext);

  const userCurrency = getUserCurrency(userData.currency);
  const daysLeft = getDaysUntil(bill.due_date);

  async function handleDelete() {
    try {
      await deleteBill(bill.slug);
      toast.success("Deleted bill");
      getBills(); // refresh the list
    } catch (error) {
      console.log(error);
      toast.error("Error deleting bill");
    }
  }

  // Ask first. The bill is only deleted if they press "Delete" in the message.
  function askBeforeDelete() {
    toast.warning("Are you sure you want to delete ?", {
      action: { label: "Delete", onClick: handleDelete },
    });
  }

  return (
    <li className="flex flex-col items-start border md:flex-row md:border-0 p-2 md:p-0  md:items-center md:justify-between gap-4 rounded-lg bg-white ">
      <div className="flex flex-col gap-2 lg:flex-row items-center lg:w-2/3 justify-between">
        <div className="flex items-center gap-4 ">
          <span className="rounded-lg bg-emerald-50 p-3 text-emerald-600">
            <ReceiptText strokeWidth={1.5} />
          </span>

          <div>
            <p className="text-base font-semibold text-gray-900">{bill.name}</p>

            <div className="flex gap-4 items-center">
              <p className="text-sm text-gray-500">
                {format(bill.due_date, "MMM do, yyyy")}
              </p>
              {showCategory && (
                <Badge variant="outline" className="gap-1.5">
                  <span
                    className="size-1.5 rounded-full bg-emerald-500"
                    aria-hidden="true"
                  ></span>
                  {bill.category_name}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {showStatus && (
          <div className=" ">
            {bill.is_paid && (
              <span className="inline-flex  items-center rounded-md bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 ring-1 ring-green-600/20 ring-inset">
                <CheckIcon className="size-4 mr-1" />
                Paid
              </span>
            )}

            {!bill.is_paid && daysLeft < 0 && (
              <span className="inline-flex items-center rounded-md bg-red-50 px-2 py-1 text-xs font-medium text-red-700 ring-1 ring-red-600/10 ring-inset">
                <XIcon className="size-4 mr-1" />
                Past Due
              </span>
            )}
            {!bill.is_paid && daysLeft >= 0 && daysLeft <= 7 && (
              <span className="inline-flex items-center rounded-md bg-yellow-50 px-2 py-1 text-xs font-medium text-yellow-800 ring-1 ring-yellow-600/20 ring-inset">
                <CircleDashed className="size-4 mr-1" />
                {daysLeft === 0 ? "Due today" : `Due in ${daysLeft} days`}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center w-full justify-between md:w-auto md:justify-normal gap-4">
        <p className="font-medium text-lg">
          {userCurrency.symbol}
          {numberWithCommas(bill.amount)}
        </p>

        <div className="flex gap-2">
          <EditBillDrawer bill={bill} />

          {showDelete && (
            <button
              type="button"
              onClick={askBeforeDelete}
              className="rounded-md bg-red-600 px-3 py-2 text-white hover:bg-red-700"
            >
              <Trash2 />
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
