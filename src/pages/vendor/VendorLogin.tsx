import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { toast } from "sonner";

type Tab = "login" | "register";

const VendorLogin = () => {
  const [activeTab, setActiveTab] = useState<Tab>("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register state
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [category, setCategory] = useState("Injection Molding");
  const [location, setLocation] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password: loginPassword,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    if (authData.user) {
      // Role check
      const { data: userData } = await supabase.from('users').select('role').eq('id', authData.user.id).single();
      if (userData?.role !== 'vendor') {
        await supabase.auth.signOut();
        setError("Unauthorized. This portal is for Vendors only.");
        setLoading(false);
        return;
      }
    }

    setLoading(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    if (regPassword !== confirmPassword) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: regEmail,
      password: regPassword,
      options: {
        data: { 
          full_name: contactName, 
          company_name: companyName,
          role: 'vendor'
        },
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    if (authData.user) {
      // 1. Create User Entry
      await supabase.from('users').upsert({
        id: authData.user.id,
        email: regEmail,
        full_name: contactName || regEmail.split('@')[0],
        role: 'vendor',
      }, { onConflict: 'id' });

      // 2. Create Vendor Profile (Unverified by default)
      await supabase.from('vendors').insert({
        id: authData.user.id,
        name: companyName,
        category: category,
        location: location,
        email: regEmail,
        verified: false, // Must be verified by Admin
        rating: 4.5, // Default starting rating
      });

      setSuccess("Vendor registration successful! Your profile is now under review by our Admin team.");
      setActiveTab("login");
      toast.success("Registration successful! Pending Admin review.");
    }

    setLoading(false);
  };

  const categories = [
    "Injection Molding",
    "Pressure Die Casting",
    "Sheet Metal Fabrication",
    "CNC Machining",
    "PCB Assembly",
    "Wire Harness",
    "Tooling & Molds"
  ];

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#F8FAFC] p-4 pt-20">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-iuova-navy p-8 text-center text-white">
          <div className="text-4xl mb-3">🏭</div>
          <h1 className="text-2xl font-bold tracking-tight">Vendor Portal</h1>
          <p className="text-white/70 text-sm mt-1">Join IUOVA's Smart Manufacturing Network</p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-100">
          <button
            onClick={() => setActiveTab("login")}
            className={`flex-1 py-4 text-sm font-bold uppercase tracking-wider transition-all ${activeTab === "login" ? "text-primary border-b-2 border-primary bg-slate-50" : "text-slate-400 hover:text-slate-600"}`}
          >
            Login
          </button>
          <button
            onClick={() => setActiveTab("register")}
            className={`flex-1 py-4 text-sm font-bold uppercase tracking-wider transition-all ${activeTab === "register" ? "text-primary border-b-2 border-primary bg-slate-50" : "text-slate-400 hover:text-slate-600"}`}
          >
            Register
          </button>
        </div>
        
        <div className="p-8">
          {error && (
            <div className="p-3 mb-6 rounded-xl bg-red-50 text-red-600 text-[13px] font-medium border border-red-100 italic">
              ⚠ {error}
            </div>
          )}

          {success && (
            <div className="p-3 mb-6 rounded-xl bg-green-50 text-green-600 text-[13px] font-medium border border-green-100 italic">
              ✅ {success}
            </div>
          )}

          {activeTab === "login" ? (
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest pl-1">Business Email</label>
                <input
                  type="email"
                  placeholder="name@company.com"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                />
              </div>
              
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest pl-1">Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
              </div>
              
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-iuova-navy text-white font-bold rounded-xl text-sm hover:brightness-110 active:scale-[0.98] disabled:opacity-50 transition-all shadow-lg shadow-iuova-navy/20 mt-2"
              >
                {loading ? "Authenticating..." : "Sign In to Portal"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest pl-1">Company Name</label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest pl-1">Contact Person</label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest pl-1">Core Category</label>
                <select
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest pl-1">Location (City, State)</label>
                <input
                  type="text"
                  placeholder="Pune, Maharashtra"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest pl-1">Email</label>
                <input
                  type="email"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest pl-1">Password</label>
                  <input
                    type="password"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest pl-1">Confirm</label>
                  <input
                    type="password"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-iuova-navy text-white font-bold rounded-xl text-sm hover:brightness-110 active:scale-[0.98] disabled:opacity-50 transition-all shadow-lg mt-4"
              >
                {loading ? "Processing..." : "Create Vendor Account"}
              </button>
            </form>
          )}

          <div className="text-center mt-6">
            <p className="text-[11px] text-slate-400 font-medium uppercase tracking-widest">
              Secured by Supabase Auth
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorLogin;
