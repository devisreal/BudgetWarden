import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useOutletContext } from "react-router-dom";
import { toast } from "sonner";
import * as yup from "yup";

import NumberInput from "../../../components/number-input";
import { DashboardSkeletonLoader } from "../../../components/skeleton-loader/skeleton-loaders";
import { Button } from "../../../components/ui/button";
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
import { editUserProfile } from "../../../utils/api";
import { currencies } from "../../dashboard/data/options";

// The values the form holds while the user is typing
type ProfileFormValues = {
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  currency: string;
  income: number;
};

// The rules each field must pass before the form can be submitted
const profileFormSchema = yup.object({
  first_name: yup.string().required("First name is required"),
  last_name: yup.string().required("Last name is required"),
  username: yup.string().required("Username is required"),
  email: yup
    .string()
    .email("Enter a valid email")
    .required("This field is required"),
  currency: yup.string().required("Currency is required"),
  income: yup
    .number()
    .typeError("Income must be a number")
    .required("Income is required")
    .min(0, "Income must be positive"),
});

export default function EditProfilePage() {
  const { isLoading, userData, getUser } =
    useOutletContext<DashboardOutletContext>();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    reset,
  } = useForm<ProfileFormValues>({
    defaultValues: {
      first_name: "",
      last_name: "",
      username: "",
      email: "",
      currency: "GBP",
      income: 0,
    },
    mode: "onBlur", // check a field when the user leaves it
    resolver: yupResolver(profileFormSchema),
  });

  // The user is loaded from the API after this page first appears, so we fill
  // in the form once their details have arrived
  useEffect(() => {
    if (!isLoading) {
      reset({
        first_name: userData.first_name || "",
        last_name: userData.last_name || "",
        username: userData.username,
        email: userData.email,
        currency: userData.currency || "GBP",
        income: Number(userData.income || 0),
      });
    }
  }, [isLoading, userData, reset]);

  if (isLoading) {
    return <DashboardSkeletonLoader />;
  }

  // Only runs when every field passes the rules above
  async function saveForm(formValues: ProfileFormValues) {
    try {
      const data = await editUserProfile(formValues);
      toast.success(data.message);
      getUser(); // refresh the name and currency shown around the app
      navigate("/user/profile");
    } catch (error) {
      console.log(error);
      toast.error("Error updating user");
    }
  }

  return (
    <div className="sm:min-w-2xl w-full mr-auto px-4 py-6">
      <h2 className="text-3xl font-bold text-gray-900 sm:truncate sm:text-4xl sm:tracking-tight">
        Edit your profile
      </h2>
      <div className="pt-6 pb-6">
        <form className="space-y-4" onSubmit={handleSubmit(saveForm)}>
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="flex-1 space-y-2">
              <Label htmlFor="first_name">First name</Label>
              <Input
                id="first_name"
                {...register("first_name")}
                placeholder="First Name"
                type="text"
              />
              {errors.first_name && (
                <small className="text-red-500 mt-1 font-medium text-xs">
                  {errors.first_name.message}
                </small>
              )}
            </div>
            <div className="flex-1 space-y-2">
              <Label htmlFor="last_name">Last name</Label>
              <Input
                id="last_name"
                {...register("last_name")}
                placeholder="Last Name"
                type="text"
              />
              {errors.last_name && (
                <small className="text-red-500 mt-1 font-medium text-xs">
                  {errors.last_name.message}
                </small>
              )}
            </div>
          </div>

          <div className="flex-1 space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              {...register("username")}
              placeholder="Username"
              type="text"
            />
            {errors.username && (
              <small className="text-red-500 mt-1 font-medium text-xs">
                {errors.username.message}
              </small>
            )}
          </div>

          <div className="flex-1 space-y-2">
            <Label htmlFor="email">Email address</Label>
            <Input
              id="email"
              {...register("email")}
              placeholder="Email Address"
              type="email"
            />
            {errors.email && (
              <small className="text-red-500 mt-1 font-medium text-xs">
                {errors.email.message}
              </small>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
            <div className="grid max-w-sm items-center gap-2">
              <Label htmlFor="currency">Currency</Label>
              <Select
                defaultValue={userData.currency || "GBP"}
                onValueChange={(value) =>
                  setValue("currency", value, { shouldValidate: true })
                }
              >
                <SelectTrigger id="currency" className="w-full">
                  <SelectValue placeholder="Select a currency " />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Currency</SelectLabel>
                    {currencies.map((currency) => {
                      return (
                        <SelectItem key={currency.value} value={currency.value}>
                          <span className="font-bold">{currency.symbol}</span>{" "}
                          {currency.display}
                        </SelectItem>
                      );
                    })}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {errors.currency && (
                <small className="text-red-500 mt-1 font-medium text-xs">
                  {errors.currency.message}
                </small>
              )}
            </div>

            <div className="flex-1 space-y-2">
              <NumberInput
                label="Income"
                defaultValue={Number(userData.income || 0)}
                onChange={(value) =>
                  setValue("income", value, { shouldValidate: true })
                }
                name="income"
                currency={userData.currency}
              />

              {errors.income && (
                <small className="text-red-500 mt-1 font-medium text-xs">
                  {errors.income.message}
                </small>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" className=" bg-emerald-700">
              {isSubmitting ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
