import { useApp } from "@/context/AppContext";
import { useAdmin } from "@/hooks/useAdmin";
import { useVendor } from "@/hooks/useVendor";
import { useClient } from "@/hooks/useClient";
import { useMemo } from "react";

interface NavItem {
  id: string;
  icon: string;
  label: string;
  badge?: number;
  badgeColor?: string;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

// CLIENT PORTAL NAV
const clientSections: NavSection[] = [
  {
    title: "Navigation",
    items: [
      { id: "home", icon: "🏠", label: "Home" },
      { id: "vendors", icon: "🏭", label: "Vendor Marketplace" },
      { id: "requests", icon: "📋", label: "My Requests", badgeColor: "bg-primary" },
      { id: "new-request", icon: "➕", label: "New Request" },
      { id: "shortlist", icon: "⭐", label: "Shortlisted" },
      { id: "contact", icon: "📞", label: "Contact IUOVA" },
    ],
  },
  {
    title: "Support",
    items: [
      { id: "messages", icon: "💬", label: "Messages" },
    ],
  },
];

// ADMIN PANEL NAV
const adminSections: NavSection[] = [
  {
    title: "Operations",
    items: [
      { id: "dashboard", icon: "📊", label: "Dashboard" },
      { id: "vendors", icon: "🏭", label: "All Vendors" },
      { id: "requests", icon: "📋", label: "Client Requests", badgeColor: "bg-iuova-orange" },
      { id: "onboard", icon: "➕", label: "Onboard Vendor" },
      { id: "review", icon: "✅", label: "Review Queue" },
      { id: "analytics", icon: "📈", label: "Analytics" },
      { id: "clients", icon: "🤝", label: "Client Accounts" },
      { id: "docs", icon: "📂", label: "Documents" },
      { id: "activity", icon: "🕐", label: "Activity Log" },
    ],
  },
];

// VENDOR PORTAL NAV — grouped like the example
const vendorSections: NavSection[] = [
  {
    title: "Overview",
    items: [
      { id: "home", icon: "📊", label: "Dashboard" },
      { id: "rfqs", icon: "📋", label: "Incoming RFQs", badgeColor: "bg-primary" },
      { id: "quotes", icon: "💰", label: "My Quotations", badgeColor: "bg-iuova-orange" },
      { id: "orders", icon: "📦", label: "Active Orders", badgeColor: "bg-iuova-green" },
    ],
  },
  {
    title: "My Profile",
    items: [
      { id: "profile", icon: "🏭", label: "Company Info" },
      { id: "certifications", icon: "🏆", label: "Certifications" },
    ],
  },
  {
    title: "Support",
    items: [
      { id: "messages", icon: "💬", label: "Messages", badgeColor: "bg-iuova-green" },
    ],
  },
];

const NavButton = ({
  item,
  currentPage,
  onClick,
}: {
  item: NavItem;
  currentPage: string;
  onClick: (id: string) => void;
}) => (
  <button
    key={item.id}
    onClick={() => onClick(item.id)}
    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-sm cursor-pointer transition-all text-[13.5px] mb-px text-left
      ${currentPage === item.id
        ? "bg-[#EEF2FF] text-primary font-medium"
        : "text-muted-foreground hover:bg-accent hover:text-foreground"
      }`}
  >
    <span className="w-5 text-center text-base">{item.icon}</span>
    <span className="flex-1">{item.label}</span>
    {item.badge && (
      <span className={`${item.badgeColor || "bg-primary"} text-primary-foreground text-[10px] font-semibold px-1.5 py-0.5 rounded-full min-w-[20px] text-center`}>
        {item.badge}
      </span>
    )}
  </button>
);

const AppSidebar = () => {
  const { mode, currentPage, setCurrentPage, logout, user, userRole } = useApp();
  
  // Real-time counts for badges
  const { allRFQs, allVendors } = useAdmin();
  const { clientRFQs } = useClient();
  const { rfqs, orders } = useVendor();

  const sections = useMemo(() => {
    let baseSections = mode === "client" ? JSON.parse(JSON.stringify(clientSections)) :
                       mode === "admin" ? JSON.parse(JSON.stringify(adminSections)) :
                       JSON.parse(JSON.stringify(vendorSections));

    // Inject real counts for Admin
    if (mode === "admin") {
      const pendingRFQs = allRFQs.filter(r => r.status === 'pending').length;
      const unverifiedVendors = allVendors.filter(v => !v.verified).length;
      
      baseSections[0].items.forEach((item: any) => {
        if (item.id === "requests") item.badge = pendingRFQs;
        if (item.id === "review") item.badge = unverifiedVendors;
      });
    }

    // Inject real counts for Client (optional but good)
    if (mode === "client") {
      const activeRequests = clientRFQs.filter(r => r.status === 'pending' || r.status === 'matched').length;
      baseSections[0].items.forEach((item: any) => {
        if (item.id === "requests") item.badge = activeRequests;
      });
    }

    // Inject real counts for Vendor
    if (mode === "vendor") {
      const incomingCount = rfqs.filter(r => !r.vendorOrder).length;
      const quotesCount = orders.filter(o => o.status === 'pending').length;
      const activeCount = orders.filter(o => ['awarded', 'in_progress', 'approved'].includes(o.status)).length;
      
      baseSections[0].items.forEach((item: any) => {
        if (item.id === "rfqs") item.badge = incomingCount;
        if (item.id === "quotes") item.badge = quotesCount;
        if (item.id === "orders") item.badge = activeCount;
      });
    }

    return baseSections;
  }, [mode, allRFQs, allVendors, clientRFQs, rfqs, orders]);

  const portalLabel =
    mode === "client" ? "Client Portal" :
    mode === "admin" ? "Admin Panel" :
    "Vendor Portal";

  const getDisplayUser = () => {
    if (!user) return { initials: "?", name: "Guest", role: "No access", color: "bg-slate-400" };
    
    const name = user.user_metadata?.full_name || user.email?.split('@')[0] || "User";
    const initials = name.substring(0, 2).toUpperCase();
    const roleLabel = userRole === 'admin' ? "Platform Admin" : userRole === 'vendor' ? "Verified Vendor" : "Client User";
    const color = mode === 'client' ? "bg-primary" : mode === 'admin' ? "bg-iuova-gold" : "bg-iuova-green";
    
    return { initials, name, role: roleLabel, color };
  };

  const displayUser = getDisplayUser();

  return (
    <nav className="w-[260px] min-h-screen bg-card border-r border-border fixed top-0 left-0 bottom-0 z-[100] flex flex-col overflow-y-auto">
      {/* Logo */}
      <div className="px-5 pt-5 pb-4 border-b border-border">
        <div className="font-display text-xl font-extrabold text-primary tracking-tight">IUOVA</div>
        <div className="text-[10px] font-normal tracking-[.1em] uppercase text-muted-foreground mt-0.5">
          {portalLabel}
        </div>
      </div>

      {/* Sectioned Navigation */}
      <div className="px-3 pt-3 pb-2 flex-1 flex flex-col gap-4">
        {sections.map((section) => (
          <div key={section.title}>
            <div className="text-[10px] font-semibold tracking-[.1em] uppercase text-muted-foreground px-2.5 mb-1">
              {section.title}
            </div>
            {section.items.map((item) => (
              <NavButton
                key={item.id}
                item={item}
                currentPage={currentPage}
                onClick={setCurrentPage}
              />
            ))}
          </div>
        ))}
      </div>

      {/* User Footer */}
      <div className="mt-auto px-4 py-3.5 border-t border-border flex items-center gap-2.5 bg-accent/20">
        <div className={`w-[34px] h-[34px] rounded-full ${displayUser.color} flex items-center justify-center text-[11px] font-bold text-primary-foreground flex-shrink-0`}>
          {displayUser.initials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[13px] font-medium text-foreground truncate">{displayUser.name}</div>
          <div className="text-[11px] text-muted-foreground mt-px truncate">{displayUser.role}</div>
        </div>
        <button
          onClick={() => logout()}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-destructive/5 text-destructive font-bold text-[11px] uppercase tracking-wider hover:bg-destructive hover:text-white transition-all cursor-pointer border border-destructive/20"
          title="Sign Out and Switch Roles"
        >
          <span>🚪</span>
          Logout
        </button>
      </div>
    </nav>
  );
};

export default AppSidebar;
