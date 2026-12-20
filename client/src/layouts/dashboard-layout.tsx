// The frame around every /user/... page: sidebar, header, and the page itself.
// It also loads the logged-in user and sends visitors without a valid login away.
import { Suspense, useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { AppSidebar } from "../components/app-sidebar";
import { DashboardSkeletonLoader } from "../components/skeleton-loader/skeleton-loaders";
import OutletHeader from "../components/ui/outlet-header";
import { SidebarInset, SidebarProvider } from "../components/ui/sidebar";
import { DashboardProvider } from "../features/dashboard/contexts/dashboard-context";
import type { DashboardOutletContext, User } from "../types/domain";
import { getUserData } from "../utils/api";

// Used until the real user has been loaded from the API
const emptyUser: User = {
  id: 0,
  username: "",
  email: "",
  first_name: null,
  last_name: null,
  currency: "GBP",
  income: "0",
  slug: "",
};

export default function DashboardLayout() {
  const [isLoading, setIsLoading] = useState(true);
  const [userData, setUserData] = useState(emptyUser);
  const navigate = useNavigate();

  async function getUser() {
    try {
      const data = await getUserData();
      setUserData(data.user);
    } catch (error) {
      console.log(error);

      // 401 = not logged in, or the login has expired.
      // Reloading makes AuthContext check the login again.
      if (error.response?.status === 401) {
        navigate("/auth/login");
        window.location.reload();
        return;
      }
      toast.error("Could not load your profile");
    }
    setIsLoading(false);
  }

  useEffect(() => {
    getUser();
    // We only want this to run once, so we leave getUser out of the [] list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const outletContext: DashboardOutletContext = {
    isLoading,
    userData,
    getUser,
  };

  return (
    <DashboardProvider>
      <SidebarProvider>
        <AppSidebar userData={userData} />
        <SidebarInset>
          <OutletHeader userData={userData} />
          <div className="flex flex-1 flex-col gap-4 p-4">
            {/* Suspense shows the skeleton while a page's code downloads */}
            <Suspense fallback={<DashboardSkeletonLoader />}>
              {/* Outlet is where the current page goes. "context" is the data
                  we hand to it. */}
              <Outlet context={outletContext} />
            </Suspense>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </DashboardProvider>
  );
}
