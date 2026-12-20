import { Plus } from "lucide-react";
import { useState } from "react";

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "../../../components/ui/drawer";
import AddSubscriptionForm from "../forms/add-subscription-form";

// The "Add Subscription" button, plus the panel that slides in from the right
export default function AddSubscriptionDrawer() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Drawer direction="right" open={isOpen} onOpenChange={setIsOpen}>
      {/* asChild = use our own button instead of the default one */}
      <DrawerTrigger asChild>
        <button
          type="button"
          className="inline-flex cursor-pointer items-center rounded-md bg-emerald-700 px-3 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          <Plus className="size-5" />
          Add Subscription
        </button>
      </DrawerTrigger>
      {/* overflow-y-auto lets the form scroll when the screen is short */}
      <DrawerContent className="overflow-y-auto">
        <DrawerHeader>
          <DrawerTitle className="text-2xl">Add New Subscription</DrawerTitle>
          <DrawerDescription className="text-md">
            Add a new subscription
          </DrawerDescription>
        </DrawerHeader>
        <AddSubscriptionForm closeDrawer={() => setIsOpen(false)} />
        <DrawerFooter>
          <DrawerClose asChild>
            <button
              type="button"
              className="w-full rounded-md border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
            >
              Cancel
            </button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
