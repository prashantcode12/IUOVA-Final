import { useApp, AppMode } from "@/context/AppContext";
import { supabase } from "@/lib/supabaseClient";

const modes: { key: AppMode; label: string }[] = [
  { key: "client", label: "Client Portal" },
  { key: "admin", label: "Admin Panel" },
  { key: "vendor", label: "Vendor Portal" },
];

// Portals that require role-specific login
const authPortals: AppMode[] = ["client", "vendor"];

const ModeSwitcher = () => {
  const { mode, setMode, userRole, logout, user } = useApp();

  const handleModeSwitch = async (newMode: AppMode) => {
    if (newMode === mode) return;

    // If switching between auth-gated portals (client ↔ vendor), sign out first
    // so that each portal gets a clean, role-specific login
    const leavingAuthPortal = authPortals.includes(mode);
    const enteringAuthPortal = authPortals.includes(newMode);
    const mismatch = userRole && userRole !== newMode;

    if (leavingAuthPortal && enteringAuthPortal && mismatch) {
      await supabase.auth.signOut();
    }

    setMode(newMode);
  };

  const getActiveClasses = (m: AppMode) => {
    if (mode !== m) return "bg-transparent text-[#5A7BAA] border-[#2A3F60]";
    if (m === "client") return "bg-primary text-primary-foreground border-primary";
    if (m === "admin") return "bg-iuova-gold text-iuova-navy border-iuova-gold";
    return "bg-iuova-green text-primary-foreground border-iuova-green";
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-[9999] bg-iuova-navy h-12 flex items-center justify-center gap-3">
      <span className="text-[#5A7BAA] text-[10px] font-display font-semibold tracking-[.1em] uppercase">
        View as
      </span>
      {modes.map(({ key, label }) => (
        <button
          key={key}
          onClick={() => handleModeSwitch(key)}
          className={`px-5 py-1.5 rounded-full border-[1.5px] font-display text-[11.5px] font-bold tracking-[.08em] uppercase transition-all cursor-pointer ${getActiveClasses(key)}`}
        >
          {label}
        </button>
      ))}
      
      {user && (
        <button
          onClick={logout}
          className="ml-auto mr-4 px-3 py-1 rounded border border-red-500/50 text-red-400 text-[10px] font-bold uppercase hover:bg-red-500/10 transition-all cursor-pointer"
        >
          Logout
        </button>
      )}
    </div>
  );
};

export default ModeSwitcher;
