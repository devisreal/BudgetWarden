import { Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import PageLoader from "./components/page-loader";
import { AuthProvider } from "./features/auth/contexts/auth-context";

// Code splitting
// A normal import puts every page into one big file that visitors must download
// before they see anything. lazy() puts each page in its own small file, which
// is only downloaded when someone visits that page.
// While that happens, <Suspense> (below) shows its "fallback" instead.
const HomePage = lazy(() => import("./pages/home-page"));
const NotFoundPage = lazy(() => import("./pages/not-found-page"));

const AuthLayout = lazy(() => import("./layouts/auth-layout"));
const LoginPage = lazy(() => import("./features/auth/pages/login-page"));
const RegisterPage = lazy(() => import("./features/auth/pages/register-page"));

const DashboardLayout = lazy(() => import("./layouts/dashboard-layout"));
const DashboardPage = lazy(
  () => import("./features/dashboard/pages/dashboard-page"),
);
const BillsPage = lazy(() => import("./features/bills/pages/bills-page"));
const BudgetsPage = lazy(() => import("./features/budgets/pages/budgets-page"));
const SubscriptionsPage = lazy(
  () => import("./features/subscriptions/pages/subscriptions-page"),
);
const ProfilePage = lazy(() => import("./features/profile/pages/profile-page"));
const EditProfilePage = lazy(
  () => import("./features/profile/pages/edit-profile-page"),
);

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<HomePage />} />

            {/* Pages inside a layout appear where the layout has <Outlet /> */}
            <Route path="/auth" element={<AuthLayout />}>
              <Route path="register" element={<RegisterPage />} />
              <Route path="login" element={<LoginPage />} />
              <Route path="*" element={<Navigate to="/not-found" replace />} />
            </Route>

            {/* These pages need the user to be logged in */}
            <Route path="/user" element={<DashboardLayout />}>
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="bills" element={<BillsPage />} />
              <Route path="budgets" element={<BudgetsPage />} />
              <Route path="subscriptions" element={<SubscriptionsPage />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="profile/edit" element={<EditProfilePage />} />
              <Route path="*" element={<Navigate to="/not-found" replace />} />
            </Route>

            {/* "*" matches any address we don't have a page for */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
