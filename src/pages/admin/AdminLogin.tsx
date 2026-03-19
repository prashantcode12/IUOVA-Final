import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { toast } from "sonner";

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    // Verify role is actually admin
    const { data: userData } = await supabase
      .from("users")
      .select("role")
      .eq("id", data.user.id)
      .single();

    if (userData?.role !== "admin") {
      await supabase.auth.signOut();
      setError("Unauthorized. This portal is for Administrators only.");
      setLoading(false);
      return;
    }

    toast.success("Welcome, Administrator!");
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-iuova-navy flex items-center justify-center p-6 pt-20">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="bg-iuova-gold p-8 text-center">
          <div className="text-3xl mb-2">🔐</div>
          <h1 className="text-2xl font-bold text-iuova-navy">Admin Control Center</h1>
          <p className="text-iuova-navy/70 text-sm mt-1">Platform Operations & Oversight</p>
        </div>
        
        <form onSubmit={handleLogin} className="p-8 space-y-5">
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100 italic">
              {error}
            </div>
          )}
          
          <div className="space-y-1.5">
            <label className="text-[12px] font-bold text-muted-foreground uppercase tracking-wider">Admin ID / Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border focus:ring-2 focus:ring-iuova-gold focus:border-iuova-gold transition-all outline-none"
              placeholder="admin@iuova.com"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[12px] font-bold text-muted-foreground uppercase tracking-wider">Security Key</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border focus:ring-2 focus:ring-iuova-gold focus:border-iuova-gold transition-all outline-none"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-iuova-navy text-white py-4 rounded-xl font-bold hover:brightness-110 transition-all shadow-lg active:scale-[0.98] disabled:opacity-50"
          >
            {loading ? "Authenticating..." : "Authorize Access"}
          </button>
          
          <div className="text-center pt-2">
            <p className="text-[11px] text-muted-foreground italic uppercase tracking-tighter">
              Secured Administrative Gateway
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
