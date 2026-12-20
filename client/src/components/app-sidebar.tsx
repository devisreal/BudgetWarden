import {
  Banknote,
  ChevronUp,
  CircleUser,
  FileText,
  ListChecks,
  LogOut,
  RefreshCcw,
  UserIcon,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import type { User } from "../types/domain";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "./ui/sidebar";

// The links in the sidebar. To add a page, add another item here.
const items = [
  {
    title: "Dashboard",
    url: "/user/dashboard",
    icon: ListChecks,
  },
  {
    title: "Bills",
    url: "/user/bills",
    icon: FileText,
  },
  {
    title: "Budgets",
    url: "/user/budgets",
    icon: Banknote,
  },
  {
    title: "Subscriptions",
    url: "/user/subscriptions",
    icon: RefreshCcw,
  },
];

type AppSidebarProps = {
  userData: User;
};

export function AppSidebar({ userData }: AppSidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  // Logging out just means forgetting the token. Reloading clears any data
  // that is still in memory.
  function handleLogout() {
    localStorage.removeItem("authToken");
    navigate("/");
    window.location.reload();
  }

  return (
    <Sidebar variant="inset">
      <SidebarHeader className="p-4">
        <Link to="/user/dashboard" className="font-title font-bold text-2xl">
          Budget Warden
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Application</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const isActive = location.pathname === item.url;
                // Saved with a capital letter so we can use it as <Icon />
                const Icon = item.icon;

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      className="p-3 text-md py-5 transition duration-150"
                    >
                      <Link to={item.url}>
                        <div
                          className={`mr-3  p-1 rounded ${isActive ? "bg-emerald-100" : "bg-gray-100"}`}
                        >
                          <Icon
                            className={`size-5 ${isActive ? "text-emerald-500" : ""}`}
                          />
                        </div>
                        <span
                          className={`${isActive ? "text-emerald-700" : ""} font-medium`}
                        >
                          {item.title}
                        </span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton className="font-medium">
                  <UserIcon strokeWidth={2} />
                  {userData.first_name || userData.username}
                  <ChevronUp className="ml-auto" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" className="w-[16rem]">
                <DropdownMenuItem
                  className={`w-full ${location.pathname === "/user/profile" ? "bg-emerald-200" : ""}`}
                >
                  <CircleUser />
                  <Link className="w-full" to="/user/profile">
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <LogOut />
                  <span
                    className="w-full cursor-pointer"
                    onClick={handleLogout}
                  >
                    Sign out
                  </span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
