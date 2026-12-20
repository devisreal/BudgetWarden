import { Pencil } from "lucide-react";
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
import type { Subscription } from "../../../types/domain";
import EditSubscriptionForm from "../forms/edit-subscription-form";

type EditSubscriptionDrawerProps = {
  subscription: Subscription;
};

// The pencil button, plus the panel that slides in from the right
export default function EditSubscriptionDrawer({
  subscription,
}: EditSubscriptionDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Drawer direction="right" open={isOpen} onOpenChange={setIsOpen}>
      {/* asChild = use our own button instead of the default one */}
      <DrawerTrigger asChild>
        <button
          type="button"
          className="cursor-pointer rounded-md border border-input bg-background px-3 py-2 hover:bg-accent hover:text-accent-foreground"
        >
          <Pencil />
        </button>
      </DrawerTrigger>
      {/* overflow-y-auto lets the form scroll when the screen is short */}
      <DrawerContent className="overflow-y-auto">
        <DrawerHeader>
          <DrawerTitle className="text-2xl">
            Edit Subscription: {subscription.name}
          </DrawerTitle>
          <DrawerDescription className="text-md">
            Make a change to this subscription
          </DrawerDescription>
        </DrawerHeader>
        <EditSubscriptionForm
          subscription={subscription}
          closeDrawer={() => setIsOpen(false)}
        />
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
