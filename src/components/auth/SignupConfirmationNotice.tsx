import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";

export function SignupConfirmationNotice({ email }: { email: string }) {
  return (
    <div className="space-y-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-200">
      <div className="flex items-center gap-2 font-semibold">
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        Check your email
      </div>
      <p>
        We sent a confirmation link to <strong>{email}</strong>. Click it to
        activate your account.
      </p>
      <Link
        to="/dashboard/login"
        className="inline-block font-semibold text-amber-300 underline"
      >
        Go to Sign in
      </Link>
    </div>
  );
}
