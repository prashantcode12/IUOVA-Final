import ModeSwitcher from "@/components/ModeSwitcher";
import AppSidebar from "@/components/AppSidebar";
import VendorModal from "@/components/VendorModal";
import PlaceholderPage from "@/components/PlaceholderPage";
import { useApp } from "@/context/AppContext";

// Client pages
import ClientHome from "@/pages/client/ClientHome";
import ClientVendors from "@/pages/client/ClientVendors";
import ClientRequests from "@/pages/client/ClientRequests";
import ClientNewRequest from "@/pages/client/ClientNewRequest";
import ClientShortlist from "@/pages/client/ClientShortlist";
import ClientContact from "@/pages/client/ClientContact";
import ClientLogin from "@/pages/client/ClientLogin";

// Admin pages
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminVendors from "@/pages/admin/AdminVendors";
import AdminRequests from "@/pages/admin/AdminRequests";
import AdminAnalytics from "@/pages/admin/AdminAnalytics";
import AdminReview from "@/pages/admin/AdminReview";
import AdminLogin from "@/pages/admin/AdminLogin";

// Vendor pages
import VendorHome from "@/pages/vendor/VendorHome";
import VendorRFQs from "@/pages/vendor/VendorRFQs";
import VendorProfile from "@/pages/vendor/VendorProfile";
import VendorQuotes from "@/pages/vendor/VendorQuotes";
import VendorOrders from "@/pages/vendor/VendorOrders";
import VendorCertifications from "@/pages/vendor/VendorCertifications";
import VendorLogin from "@/pages/vendor/VendorLogin";

// Shared pages
import Messages from "@/pages/shared/Messages";

const PageRouter = () => {
  const { mode, currentPage } = useApp();

  if (mode === "client") {
    switch (currentPage) {
      case "home": return <ClientHome />;
      case "vendors": return <ClientVendors />;
      case "requests": return <ClientRequests />;
      case "new-request": return <ClientNewRequest />;
      case "shortlist": return <ClientShortlist />;
      case "contact": return <ClientContact />;
      case "messages": return <Messages />;
    }
  }

  if (mode === "admin") {
    switch (currentPage) {
      case "dashboard": return <AdminDashboard />;
      case "vendors": return <AdminVendors />;
      case "requests": return <AdminRequests />;
      case "analytics": return <AdminAnalytics />;
      case "review": return <AdminReview />;
      case "onboard": return <PlaceholderPage title="Onboard Vendor" subtitle="Add new vendors to the platform" icon="➕" description="Multi-step vendor onboarding form coming soon." />;
      case "clients": return <PlaceholderPage title="Client Accounts" subtitle="Manage platform client relationships" icon="🤝" description="Full client management with CRM features coming soon." />;
      case "docs": return <PlaceholderPage title="Document Library" subtitle="All files uploaded across the platform" icon="📂" description="Document management and file library coming soon." />;
      case "activity": return <PlaceholderPage title="Activity Log" subtitle="Real-time platform activity" icon="🕐" description="Activity feed and audit log coming soon." />;
    }
  }

  if (mode === "vendor") {
    switch (currentPage) {
      case "home": return <VendorHome />;
      case "rfqs": return <VendorRFQs />;
      case "profile": return <VendorProfile />;
      case "quotes": return <VendorQuotes />;
      case "orders": return <VendorOrders />;
      case "certifications": return <VendorCertifications />;
      case "messages": return <Messages />;
    }
  }

  return <ClientHome />;
};

const Index = () => {
  const { user, userRole, authLoading, mode } = useApp();

  if (authLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Role-based portal gating:
  const isClientAuth = user && userRole === 'client';
  const isVendorAuth = user && userRole === 'vendor';
  const isAdminAuth = user && userRole === 'admin';

  console.log("Portal State:", { mode, user: !!user, userRole, isClientAuth, isVendorAuth, isAdminAuth });

  // Final Gating logic
  let loginView = null;
  if (mode === "client" && !isClientAuth) loginView = <ClientLogin />;
  else if (mode === "vendor" && !isVendorAuth) loginView = <VendorLogin />;
  else if (mode === "admin" && !isAdminAuth) loginView = <AdminLogin />;

  if (loginView) {
    return (
      <div className="min-h-screen bg-slate-50">
        <ModeSwitcher />
        <div className="pt-12">
          {loginView}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="flex">
        <AppSidebar />
        <main className="ml-[260px] flex-1 min-h-screen">
          <PageRouter />
        </main>
      </div>
      <VendorModal />
    </div>
  );
};

export default Index;
