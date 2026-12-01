import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import { SignupConfirmationNotice } from "@/components/auth/SignupConfirmationNotice";

export function SignupPage() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationSent, setConfirmationSent] = useState(false);

  const handleSignup = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName.trim() },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    setLoading(false);
    if (signUpError) {
      setError(signUpError.message);
      return;
    }
    if (data.session) {
      navigate("/");
      return;
    }
    setConfirmationSent(true);
  };

  const handleGoogleSignup = async () => {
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
          <h1 className="text-xl font-bold text-white">Create Account</h1>
          <p className="text-xs text-slate-400">
            Sign up for Riftbound Vault.
          </p>
        </div>

        {confirmationSent ? (
          <SignupConfirmationNotice email={email} />
        ) : (
          <>
            {error && (
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSignup} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="email"
                required
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Password (min. 6 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
              <button
                type="submit"
                disabled={loading}
                className="font-mono flex w-full items-center justify-center gap-2 rounded-lg bg-[#00E5FF] py-2.5 text-sm font-bold text-[#0B0D14] hover:brightness-110 disabled:opacity-50"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {loading ? "Creating account..." : "Sign up"}
              </button>
            </form>

            <div className="relative flex items-center justify-center">
              <span className="w-full border-t border-slate-800" />
              <span className="bg-slate-900 px-2 text-xs text-slate-500">
                or
              </span>
              <span className="w-full border-t border-slate-800" />
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleSignup}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              Continue with Google
            </button>
          </>
        )}

        <p className="text-center text-xs text-slate-400">
          Already have an account?{" "}
          <Link to="/dashboard/login" className="text-amber-300 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
