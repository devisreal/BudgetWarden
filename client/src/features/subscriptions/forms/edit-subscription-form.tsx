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
import type {
  DashboardOutletContext,
  Subscription,
} from "../../../types/domain";
import { editUserSubscription } from "../../../utils/api";
import { DashboardContext } from "../../dashboard/contexts/dashboard-context";
import { billingCycles } from "../../dashboard/data/options";

type EditSubscriptionFormProps = {
  subscription: Subscription;
  closeDrawer: () => void;
};

// The values the form holds while the user is typing
type SubscriptionFormValues = {
  name: string;
  category_id: string; // dropdown values are always text
  billing_cycle: string;
  cost: number;
  renewal_date: Date;
  is_active: boolean;
};

// The rules each field must pass before the form can be submitted
const subscriptionFormSchema = yup.object({
  name: yup.string().required("Subscription name is required"),
  category_id: yup.string().required("Category is required"),
  billing_cycle: yup.string().required("Billing cycle is required"),
  cost: yup
    .number()
    .typeError("Cost must be a number")
    .required("Cost is required")
    .min(0, "Cost must be positive"),
  renewal_date: yup
    .date()
    .typeError("Please enter a valid date")
    .required("Renewal date is required")
    .min(getStartOfToday(), "Renewal date cannot be in the past"),
  is_active: yup.boolean().required(),
});

export default function EditSubscriptionForm({
  subscription,
  closeDrawer,
}: EditSubscriptionFormProps) {
  const { userData } = useOutletContext<DashboardOutletContext>();
  const { categories, getSubscriptions } = useContext(DashboardContext);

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
  } = useForm<SubscriptionFormValues>({
    defaultValues: {
      name: subscription.name,
      category_id: String(subscription.category_id),
      billing_cycle: subscription.billing_cycle,
      cost: Number(subscription.cost),
      renewal_date: new Date(subscription.renewal_date),
      is_active: subscription.is_active,
    },
    mode: "onBlur", // check a field when the user leaves it
    resolver: yupResolver(subscriptionFormSchema),
  });

  // Only runs when every field passes the rules above
  async function saveForm(formValues: SubscriptionFormValues) {
    // The API wants the category as a number and the date as text
    const subscriptionData = {
      name: formValues.name,
      category_id: Number(formValues.category_id),
      billing_cycle: formValues.billing_cycle,
      cost: formValues.cost,
      renewal_date: format(formValues.renewal_date, "yyyy/MM/dd"),
      is_active: formValues.is_active,
    };

    try {
      const data = await editUserSubscription(
        subscriptionData,
        subscription.slug,
      );
      toast.success(data.message);
      getSubscriptions(); // refresh the list on the page
      closeDrawer();
    } catch (error) {
      console.log(error);
      toast.error("Error updating subscription");
    }
  }

  return (
    <form onSubmit={handleSubmit(saveForm)} className="p-4 py-2 space-y-4">
      <div className="grid w-full max-w-sm items-center gap-2">
        <Label htmlFor="name">Subscription name</Label>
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
          defaultValue={String(subscription.category_id)}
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
        <Label htmlFor="billing_cycle">Billing Cycle</Label>
        <Select
          defaultValue={subscription.billing_cycle}
          onValueChange={(value) =>
            setValue("billing_cycle", value, { shouldValidate: true })
          }
        >
          <SelectTrigger id="billing_cycle" className="w-full">
            <SelectValue placeholder="Select a billing cycle " />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Cycles</SelectLabel>
              {billingCycles.map((cycle) => {
                return (
                  <SelectItem key={cycle.value} value={cycle.value}>
                    {cycle.displayName}
                  </SelectItem>
                );
              })}
            </SelectGroup>
          </SelectContent>
        </Select>
        {errors.billing_cycle && (
          <small className="text-red-500 mt-1 font-medium text-xs">
            {errors.billing_cycle.message}
          </small>
        )}
      </div>

      <div className="grid w-full max-w-sm items-center gap-2">
        <NumberInput
          label="Cost"
          defaultValue={Number(subscription.cost)}
          onChange={(value) =>
            setValue("cost", value, { shouldValidate: true })
          }
          name="cost"
          currency={userData.currency}
        />
        {errors.cost && (
          <small className="text-red-500 mt-1 font-medium text-xs">
            {errors.cost.message}
          </small>
        )}
      </div>

      <div className="grid w-full max-w-sm items-center gap-2">
        <Label htmlFor="renewal_date">Renewal Date</Label>
        <Calendar
          id="renewal_date"
          mode="single"
          selected={watch("renewal_date")}
          className="rounded-md border shadow w-full mx-auto"
          onSelect={(day) => {
            // "day" is empty when the selected day is clicked again
            if (day) {
              setValue("renewal_date", day, { shouldValidate: true });
            }
          }}
        />
        {errors.renewal_date && (
          <small className="text-red-500 mt-1 font-medium text-xs">
            {errors.renewal_date.message}
          </small>
        )}
      </div>

      <div className="flex items-center space-x-2">
        <Checkbox
          id="is_active"
          checked={watch("is_active")}
          onCheckedChange={(checked) => setValue("is_active", checked === true)}
        />

        <label
          htmlFor="is_active"
          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
        >
          Is this subscription active ?
        </label>

        {errors.is_active && (
          <small className="text-red-500 mt-1 font-medium text-xs">
            {errors.is_active.message}
          </small>
        )}
      </div>

      <button
        disabled={isSubmitting}
        type="submit"
        className="w-full mt-2 rounded-md bg-emerald-700 px-4 py-2 text-white"
      >
        {isSubmitting ? "Submitting..." : "Submit"}
      </button>
    </form>
  );
}
