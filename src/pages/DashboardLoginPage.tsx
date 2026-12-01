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
    <div className="flex min-h-screen items-center justify-center bg-[#09090B] px-4 text-zinc-100">
      <div className="w-full max-w-sm space-y-5 rounded-2xl border border-zinc-800 bg-[#111113] p-6">
        <div>
          <h1 className="font-display text-xl font-bold text-white">Seller Dashboard</h1>
          <p className="text-xs text-zinc-400">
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
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-white focus:outline-none"
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full cursor-pointer rounded-full bg-white py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign in with Email"}
          </button>
        </form>

        <div className="relative flex items-center justify-center">
          <span className="w-full border-t border-zinc-800" />
          <span className="bg-[#111113] px-2 text-xs text-zinc-500">or</span>
          <span className="w-full border-t border-zinc-800" />
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleLogin}
          className="w-full cursor-pointer rounded-full border border-zinc-700 bg-zinc-950 py-2.5 text-sm font-semibold text-white transition hover:border-white disabled:opacity-50"
        >
          Continue with Google
        </button>

        <p className="text-center text-xs text-zinc-400">
          New here?{" "}
          <Link to="/signup" className="text-white hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
