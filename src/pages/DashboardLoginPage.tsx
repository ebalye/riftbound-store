import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/lib/supabase/client";

export function DashboardLoginPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    params.get("error") === "unauthorized"
      ? "Unauthorized account. Please sign in with your seller admin email."
      : null,
  );

  const handleEmailLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error: authErr } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (authErr) {
      setError(authErr.message);
      setLoading(false);
      return;
    }
    navigate("/dashboard");
  };

  const handleGoogleLogin = async () => {
    if (loading) return;
    setLoading(true);
    setError(null);
    const { error: oauthErr } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (oauthErr) {
      setError(oauthErr.message);
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B0D14] px-4 text-slate-100">
      <div className="w-full max-w-sm space-y-5 rounded-xl border border-[#1E2235] bg-[#131624] p-6">
        <div>
          <h1 className="text-xl font-bold text-white">Seller Dashboard</h1>
          <p className="text-xs text-slate-400">
            Sign in with your authorized seller account.
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleEmailLogin} className="space-y-3">
          <input
            type="email"
            required
            placeholder="Admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          <button
            type="submit"
            disabled={loading}
            className="font-mono w-full rounded-lg bg-[#00E5FF] py-2.5 text-sm font-bold text-[#0B0D14] hover:brightness-110 disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign in with Email"}
          </button>
        </form>

        <div className="relative flex items-center justify-center">
          <span className="border-t border-slate-800 w-full" />
          <span className="bg-slate-900 px-2 text-xs text-slate-500">or</span>
          <span className="border-t border-slate-800 w-full" />
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleLogin}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
        >
          Continue with Google
        </button>

        <p className="text-center text-xs text-slate-400">
          New here?{" "}
          <Link to="/signup" className="text-amber-300 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
