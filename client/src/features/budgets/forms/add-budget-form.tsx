import { yupResolver } from "@hookform/resolvers/yup";
import { Plus } from "lucide-react";
import { useContext, useState } from "react";
import { useForm } from "react-hook-form";
import { useOutletContext } from "react-router-dom";
import { toast } from "sonner";
import * as yup from "yup";

import NumberInput from "../../../components/number-input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../components/ui/dialog";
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
import type { DashboardOutletContext } from "../../../types/domain";
import { addUserBudget } from "../../../utils/api";
import { DashboardContext } from "../../dashboard/contexts/dashboard-context";

// The values the form holds while the user is typing
type BudgetFormValues = {
  name: string;
  category_id: string; // dropdown values are always text
  amount: number;
};

// The rules each field must pass before the form can be submitted
const budgetFormSchema = yup.object({
  name: yup.string().required("Budget name is required"),
  category_id: yup.string().required("Category is required"),
  amount: yup
    .number()
    .typeError("Amount must be a number")
    .required("Amount is required")
    .min(0, "Amount must be positive"),
});

// The "Create Budget" button, plus the popup with the form inside it
export default function AddBudgetForm() {
  const [isOpen, setIsOpen] = useState(false);
  const { userData } = useOutletContext<DashboardOutletContext>();
  const { categories, getBudgets } = useContext(DashboardContext);

  // react-hook-form keeps track of the values and errors for us:
  //   register - connects a normal <input> to the form
  //   setValue - changes a value ourselves (for custom inputs)
  //   reset    - puts every field back to its default value
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    reset,
  } = useForm<BudgetFormValues>({
    defaultValues: {
      name: "",
      category_id: "",
      amount: 0,
    },
    mode: "onBlur", // check a field when the user leaves it
    resolver: yupResolver(budgetFormSchema),
  });

  // Only runs when every field passes the rules above
  async function saveForm(formValues: BudgetFormValues) {
    // The API wants the category as a number
    const budgetData = {
      name: formValues.name,
      category_id: Number(formValues.category_id),
      amount: formValues.amount,
    };

    try {
      const data = await addUserBudget(budgetData);
      toast.success(data.message);
      getBudgets(); // refresh the list on the page
      closePopup();
    } catch (error) {
      console.log(error);
      toast.error("Error adding budget");
    }
  }

  function closePopup() {
    setIsOpen(false);
    reset();
  }

  // Runs when the popup opens, or closes by clicking outside it or pressing Esc
  function handleOpenChange(open: boolean) {
    if (open) {
      setIsOpen(true);
    } else {
      closePopup();
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="inline-flex cursor-pointer items-center rounded-md bg-emerald-700 px-3 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          <Plus className="h-4 w-4 mr-1" /> Create Budget
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Budget</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(saveForm)} className="space-y-4 pt-4">
          <div className="grid items-center gap-2">
            <Label htmlFor="name">Budget name</Label>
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
          <div className="grid gap-2">
            <Label htmlFor="category_id">Category</Label>
            <Select
              defaultValue=""
              onValueChange={(value) =>
                setValue("category_id", value, { shouldValidate: true })
              }
            >
              <SelectTrigger id="category_id" className="w-full">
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
          <div className="grid items-center gap-2">
            <NumberInput
              label="Monthly Allocation"
              defaultValue={0}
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
          <div className="flex justify-end space-x-2 pt-4">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={closePopup}
              className="rounded-md border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-emerald-700 px-4 py-2 text-white hover:bg-emerald-800"
            >
              {isSubmitting ? "Creating budget..." : "Create Budget"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
