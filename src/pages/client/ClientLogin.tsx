import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

type Tab = "login" | "register";

const ClientLogin = () => {
  const [tab, setTab] = useState<Tab>("login");

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register state
  const [fullName, setFullName] = useState("");
  const [company, setCompany] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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
      await supabase.from("users").upsert(
        {
          id: authData.user.id,
          email: authData.user.email,
          full_name: authData.user.user_metadata?.full_name || loginEmail.split("@")[0],
          role: "client",
        },
        { onConflict: "id", ignoreDuplicates: true }
      );

      // Verify role
      const { data: userData } = await supabase.from("users").select("role").eq("id", authData.user.id).single();
      if (userData?.role !== "client") {
        await supabase.auth.signOut();
        setError("Unauthorized. This portal is for Clients only.");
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
    if (regPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      setLoading(false);
      return;
    }

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: regEmail,
      password: regPassword,
      options: {
        data: { full_name: fullName, company_name: company },
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    if (authData.user) {
      await supabase.from("users").upsert(
        {
          id: authData.user.id,
          email: regEmail,
          full_name: fullName || regEmail.split("@")[0],
          role: "client",
        },
        { onConflict: "id", ignoreDuplicates: true }
      );
      setSuccess("Account created! Please check your email to confirm, then log in.");
      setTab("login");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50/40 p-4">
      <div className="w-full max-w-md">
        {/* Logo + Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary shadow-lg mb-4">
            <span className="text-2xl">💼</span>
          </div>
          <h1 className="text-2xl font-extrabold font-display text-foreground tracking-tight">
            IUOVA Client Portal
          </h1>
          <p className="text-sm text-muted-foreground mt-1.5">
            Source high-quality manufacturing partners
          </p>
        </div>

        {/* Card */}
        <div className="bg-card rounded-2xl border border-border shadow-xl overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-border">
            <button
              onClick={() => { setTab("login"); setError(""); setSuccess(""); }}
              className={`flex-1 py-3.5 text-[13.5px] font-semibold transition-colors cursor-pointer ${
                tab === "login"
                  ? "text-primary border-b-2 border-primary bg-primary/5"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setTab("register"); setError(""); setSuccess(""); }}
              className={`flex-1 py-3.5 text-[13.5px] font-semibold transition-colors cursor-pointer ${
                tab === "register"
                  ? "text-primary border-b-2 border-primary bg-primary/5"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Create Account
            </button>
          </div>

          <div className="p-7">
            {/* Error / Success */}
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-[13px] font-medium border border-destructive/20">
                {error}
              </div>
            )}
            {success && (
              <div className="mb-4 p-3 rounded-lg bg-[#E8FBF5] text-iuova-green text-[13px] font-medium border border-iuova-green/20">
                ✅ {success}
              </div>
            )}

            {/* LOGIN FORM */}
            {tab === "login" && (
              <form onSubmit={handleLogin} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[12.5px] font-semibold text-foreground" htmlFor="login-email">
                    Email Address
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    placeholder="name@company.com"
                    className="px-3.5 py-2.5 bg-background border border-input rounded-lg text-[13.5px] focus:outline-none focus:ring-2 focus:ring-primary/25 transition"
                    value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[12.5px] font-semibold text-foreground" htmlFor="login-password">
                    Password
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    placeholder="Enter your password"
                    className="px-3.5 py-2.5 bg-background border border-input rounded-lg text-[13.5px] focus:outline-none focus:ring-2 focus:ring-primary/25 transition"
                    value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)}
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="mt-1 w-full py-2.5 bg-primary text-primary-foreground font-bold rounded-lg text-[13.5px] hover:bg-primary/90 disabled:opacity-50 transition-colors shadow-sm"
                >
                  {loading ? "Signing in…" : "Sign In →"}
                </button>
                <p className="text-center text-[12px] text-muted-foreground mt-1">
                  Don't have an account?{" "}
                  <button
                    type="button"
                    onClick={() => setTab("register")}
                    className="text-primary font-semibold hover:underline cursor-pointer bg-transparent border-none"
                  >
                    Create one
                  </button>
                </p>
              </form>
            )}

            {/* REGISTER FORM */}
            {tab === "register" && (
              <form onSubmit={handleRegister} className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[12.5px] font-semibold text-foreground" htmlFor="reg-name">
                      Full Name *
                    </label>
                    <input
                      id="reg-name"
                      type="text"
                      placeholder="Rajan Sharma"
                      className="px-3.5 py-2.5 bg-background border border-input rounded-lg text-[13.5px] focus:outline-none focus:ring-2 focus:ring-primary/25 transition"
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[12.5px] font-semibold text-foreground" htmlFor="reg-company">
                      Company Name
                    </label>
                    <input
                      id="reg-company"
                      type="text"
                      placeholder="Havells India"
                      className="px-3.5 py-2.5 bg-background border border-input rounded-lg text-[13.5px] focus:outline-none focus:ring-2 focus:ring-primary/25 transition"
                      value={company}
                      onChange={e => setCompany(e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[12.5px] font-semibold text-foreground" htmlFor="reg-email">
                    Email Address *
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    placeholder="name@company.com"
                    className="px-3.5 py-2.5 bg-background border border-input rounded-lg text-[13.5px] focus:outline-none focus:ring-2 focus:ring-primary/25 transition"
                    value={regEmail}
                    onChange={e => setRegEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[12.5px] font-semibold text-foreground" htmlFor="reg-pass">
                      Password *
                    </label>
                    <input
                      id="reg-pass"
                      type="password"
                      placeholder="Min 6 chars"
                      className="px-3.5 py-2.5 bg-background border border-input rounded-lg text-[13.5px] focus:outline-none focus:ring-2 focus:ring-primary/25 transition"
                      value={regPassword}
                      onChange={e => setRegPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[12.5px] font-semibold text-foreground" htmlFor="reg-confirm">
                      Confirm Password *
                    </label>
                    <input
                      id="reg-confirm"
                      type="password"
                      placeholder="Repeat password"
                      className="px-3.5 py-2.5 bg-background border border-input rounded-lg text-[13.5px] focus:outline-none focus:ring-2 focus:ring-primary/25 transition"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="mt-1 w-full py-2.5 bg-primary text-primary-foreground font-bold rounded-lg text-[13.5px] hover:bg-primary/90 disabled:opacity-50 transition-colors shadow-sm"
                >
                  {loading ? "Creating account…" : "Create Account →"}
                </button>
                <p className="text-center text-[12px] text-muted-foreground mt-1">
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => setTab("login")}
                    className="text-primary font-semibold hover:underline cursor-pointer bg-transparent border-none"
                  >
                    Sign in
                  </button>
                </p>
              </form>
            )}
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-[11.5px] text-muted-foreground mt-5">
          By signing up, you agree to IUOVA's Terms of Service &amp; Privacy Policy.
        </p>
      </div>
    </div>
  );
};

export default ClientLogin;
