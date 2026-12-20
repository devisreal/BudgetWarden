import { yupResolver } from "@hookform/resolvers/yup";
import { format } from "date-fns";
import { useContext } from "react";
import { useForm } from "react-hook-form";
import { useOutletContext } from "react-router-dom";
import { toast } from "sonner";
import * as yup from "yup";

import NumberInput from "../../../components/number-input";
import { Calendar } from "../../../components/ui/calendar";
import { Checkbox } from "../../../components/ui/checkbox";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { getStartOfToday } from "../../../lib/dates";
import type { Bill, DashboardOutletContext } from "../../../types/domain";
import { editBill } from "../../../utils/api";
import { DashboardContext } from "../../dashboard/contexts/dashboard-context";

type EditBillFormProps = {
  bill: Bill;
  closeDrawer: () => void;
};

// The values the form holds while the user is typing
type BillFormValues = {
  name: string;
  category_id: string; // dropdown values are always text
  amount: number;
  due_date: Date;
  is_paid: boolean;
};

// The rules each field must pass before the form can be submitted
const billFormSchema = yup.object({
  name: yup.string().required("Bill name is required"),
  category_id: yup.string().required("Category is required"),
  amount: yup
    .number()
    .typeError("Amount must be a number")
    .required("Amount is required")
    .min(0, "Amount must be positive"),
  due_date: yup
    .date()
    .typeError("Please enter a valid date")
    .required("Due date is required")
    .min(getStartOfToday(), "Due date cannot be in the past"),
  is_paid: yup.boolean().required(),
});

export default function EditBillForm({ bill, closeDrawer }: EditBillFormProps) {
  const { userData } = useOutletContext<DashboardOutletContext>();
  const { categories, getBills } = useContext(DashboardContext);

  // react-hook-form keeps track of the values and errors for us:
  //   register - connects a normal <input> to the form
  //   setValue - changes a value ourselves
  //   watch    - reads the current value, and updates the page when it changes
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue,
  } = useForm<BillFormValues>({
    defaultValues: {
      name: bill.name,
      category_id: String(bill.category_id),
      amount: Number(bill.amount),
      due_date: new Date(bill.due_date),
      is_paid: bill.is_paid,
    },
    mode: "onBlur", // check a field when the user leaves it
    resolver: yupResolver(billFormSchema),
  });

  // Only runs when every field passes the rules above
  async function saveForm(formValues: BillFormValues) {
    // The API wants the category as a number and the date as text
    const billData = {
      name: formValues.name,
      category_id: Number(formValues.category_id),
      amount: formValues.amount,
      due_date: format(formValues.due_date, "yyyy/MM/dd"),
      is_paid: formValues.is_paid,
    };

    try {
      const data = await editBill(billData, bill.slug);
      toast.success(data.message);
      getBills(); // refresh the list on the page
      closeDrawer();
    } catch (error) {
      console.log(error);
      toast.error("Error updating bill");
    }
  }

  return (
    <form onSubmit={handleSubmit(saveForm)} className="p-4 space-y-4">
      <div className="grid w-full max-w-sm items-center gap-2">
        <Label htmlFor="name">Bill name</Label>
        <Input
          {...register("name")}
          type="text"
          id="name"
          placeholder="Name"
          className="text-sm md:text-md"
        />
        {errors.name && (
          <small className="text-red-500 mt-1 font-medium text-xs">
            {errors.name.message}
          </small>
        )}
      </div>

      {/* Select, NumberInput, Calendar and Checkbox are custom components, so
          "register" does not work on them. We call setValue ourselves. */}
      <div className="grid w-full max-w-sm items-center gap-2">
        <Label htmlFor="category">Category</Label>
        <Select
          defaultValue={String(bill.category_id)}
          onValueChange={(value) =>
            setValue("category_id", value, { shouldValidate: true })
          }
        >
          <SelectTrigger id="category" className="w-full">
            <SelectValue placeholder="Select a category " />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Categories</SelectLabel>
              {categories.map((category) => {
                return (
                  <SelectItem key={category.id} value={String(category.id)}>
                    {category.name}
                  </SelectItem>
                );
              })}
            </SelectGroup>
          </SelectContent>
        </Select>
        {errors.category_id && (
          <small className="text-red-500 mt-1 font-medium text-xs">
            {errors.category_id.message}
          </small>
        )}
      </div>

      <div className="grid w-full max-w-sm items-center gap-2">
        <NumberInput
          label="Amount"
          defaultValue={Number(bill.amount)}
          onChange={(value) =>
            setValue("amount", value, { shouldValidate: true })
          }
          name="amount"
          currency={userData.currency}
        />
        {errors.amount && (
          <small className="text-red-500 mt-1 font-medium text-xs">
            {errors.amount.message}
          </small>
        )}
      </div>

      <div className="grid w-full max-w-sm items-center gap-2">
        <Label htmlFor="due_date">Due Date</Label>
        <Calendar
          id="due_date"
          mode="single"
          selected={watch("due_date")}
          className="rounded-md border shadow w-full mx-auto"
          onSelect={(day) => {
            // "day" is empty when the selected day is clicked again
            if (day) {
              setValue("due_date", day, { shouldValidate: true });
            }
          }}
        />
        {errors.due_date && (
          <small className="text-red-500 mt-1 font-medium text-xs">
            {errors.due_date.message}
          </small>
        )}
      </div>

      <div className="flex items-center space-x-2">
        <Checkbox
          id="is_paid"
          checked={watch("is_paid")}
          onCheckedChange={(checked) => setValue("is_paid", checked === true)}
        />

        <label
          htmlFor="is_paid"
          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
        >
          Bill is paid?
        </label>

        {errors.is_paid && (
          <small className="text-red-500 mt-1 font-medium text-xs">
            {errors.is_paid.message}
          </small>
        )}
      </div>

      <button
        disabled={isSubmitting}
        type="submit"
        className="w-full mt-4 rounded-md bg-emerald-700 px-4 py-2 text-white"
      >
        {isSubmitting ? "Submitting..." : "Submit"}
      </button>
    </form>
  );
}
