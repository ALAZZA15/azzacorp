import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/ezindustrion/components/ui/sonner";
import OwnerLayout from "@/ezindustrion/components/OwnerLayout";
import RequireRole from "@/ezindustrion/components/RequireRole";
import Home from "@/ezindustrion/pages/Home";
import Hub from "@/ezindustrion/pages/Hub";
import Login from "@/ezindustrion/pages/Login";
import Dashboard from "@/ezindustrion/pages/owner/Dashboard";
import Rooms from "@/ezindustrion/pages/owner/Rooms";
import Tenants from "@/ezindustrion/pages/owner/Tenants";
import ComingSoon from "@/ezindustrion/pages/owner/ComingSoon";
import TenantHome from "@/ezindustrion/pages/tenant/TenantHome";
import { t } from "@/ezindustrion/i18n";

// One <Route> per page in src/pages; BrowserRouter already wraps this in main.tsx.
export default function App() {
  return (
    <>
      <Routes>
        <Route path="/ezindustrion" element={<Hub />} />
        <Route path="/ezindustrion/boarding-house" element={<Home />} />
        <Route path="/ezindustrion/login" element={<Login />} />
        <Route
          path="/ezindustrion/owner"
          element={
            <RequireRole role="owner">
              <OwnerLayout />
            </RequireRole>
          }
        >
          <Route index element={<Navigate to="/ezindustrion/owner/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="rooms" element={<Rooms />} />
          <Route path="tenants" element={<Tenants />} />
          <Route path="bills" element={<ComingSoon title={t.nav.bills} />} />
          <Route path="bookings" element={<ComingSoon title={t.nav.bookings} />} />
          <Route path="complaints" element={<ComingSoon title={t.nav.complaints} />} />
          <Route path="finances" element={<ComingSoon title={t.nav.finances} />} />
          <Route path="contracts" element={<ComingSoon title={t.nav.contracts} />} />
        </Route>
        <Route
          path="/ezindustrion/tenant"
          element={
            <RequireRole role="tenant">
              <TenantHome />
            </RequireRole>
          }
        />
        <Route path="*" element={<Navigate to="/ezindustrion" replace />} />
      </Routes>
      <Toaster richColors />
    </>
  );
}