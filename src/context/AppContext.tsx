import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import { User } from "@supabase/supabase-js";

export type AppMode = "client" | "admin" | "vendor";
export type ClientPage = "home" | "vendors" | "requests" | "new-request" | "shortlist" | "contact" | "messages";
export type AdminPage = "dashboard" | "vendors" | "requests" | "onboard" | "review" | "analytics" | "clients" | "docs" | "activity";
export type VendorPage = "home" | "rfqs" | "quotes" | "orders" | "profile" | "certifications" | "messages";

interface AppContextType {
  mode: AppMode;
  setMode: (m: AppMode) => void;
  currentPage: string;
  setCurrentPage: (p: string) => void;
  // Supabase Auth User
  user: User | null;
  userRole: string | null;  // 'client' | 'vendor' | 'admin' | null
  authLoading: boolean;
  logout: () => Promise<void>;
  // Simple shortlist state (IDs are strings from UUIDs now)
  shortlisted: Set<string>;
  toggleShortlist: (id: string) => void;
  // Modal state
  vendorModal: any | null;
  setVendorModal: (v: any | null) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setModeState] = useState<AppMode>(() => {
    return (localStorage.getItem("iuova_mode") as AppMode) || "client";
  });
  const [currentPage, setCurrentPage] = useState("home");
  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [shortlisted, setShortlisted] = useState<Set<string>>(new Set());
  const [vendorModal, setVendorModal] = useState<any | null>(null);

  const fetchUserRole = async (userId: string, email: string) => {
    const { data } = await supabase
      .from('users')
      .select('role')
      .eq('email', email)
      .maybeSingle();
    setUserRole(data?.role ?? null);
    setAuthLoading(false); // Only set false AFTER role is known
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        // fetchUserRole will call setAuthLoading(false) when done
        fetchUserRole(session.user.id, session.user.email ?? '');
        // Fetch existing shortlists in background
        supabase
          .from('shortlists')
          .select('vendor_id')
          .eq('client_id', session.user.id)
          .then(({ data }) => {
            if (data) setShortlisted(new Set(data.map(s => s.vendor_id)));
          });
      } else {
        // No session — can show login right away
        setAuthLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
        if (session?.user) {
          fetchUserRole(session.user.id, session.user.email ?? '');
          // Fetch existing shortlists
          supabase
            .from('shortlists')
            .select('vendor_id')
            .eq('client_id', session.user.id)
            .then(({ data }) => {
              if (data) setShortlisted(new Set(data.map(s => s.vendor_id)));
            });
        } else {
          setShortlisted(new Set());
          setUserRole(null);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const setMode = useCallback((m: AppMode) => {
    localStorage.setItem("iuova_mode", m);
    setModeState(m);
    setCurrentPage(m === "admin" ? "dashboard" : "home");
  }, []);

  const toggleShortlist = useCallback(async (id: string) => {
    if (!user) return;

    setShortlisted(prev => {
      const next = new Set(prev);
      const exists = next.has(id);
      
      if (exists) {
        next.delete(id);
        // Sync with Supabase (Delete)
        supabase
          .from('shortlists')
          .delete()
          .eq('client_id', user.id)
          .eq('vendor_id', id)
          .then(({ error }) => {
            if (error) console.error("Error removing from shortlist:", error);
          });
      } else {
        next.add(id);
        // Sync with Supabase (Insert)
        supabase
          .from('shortlists')
          .insert({ client_id: user.id, vendor_id: id })
          .then(({ error }) => {
            if (error) console.error("Error adding to shortlist:", error);
          });
      }
      return next;
    });
  }, [user]);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setUserRole(null);
    setShortlisted(new Set());
  }, []);

  return (
    <AppContext.Provider value={{
      mode, setMode, currentPage, setCurrentPage,
      user, userRole, authLoading, logout,
      shortlisted, toggleShortlist,
      vendorModal, setVendorModal,
    }}>
      {children}
    </AppContext.Provider>
  );
};
