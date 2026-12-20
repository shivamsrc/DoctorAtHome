import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import DoctorShell, { Field, inputCls, primaryBtn, primaryStyle } from "@/components/doctor/DoctorShell";

// This page is now only for doctors JOINING (/doctor/join) and for the
// password-reset link. Normal sign in for everyone happens on /login.
type Mode = "signup" | "reset";

const TITLES: Record<Mode, [string, string]> = {
  signup: ["Join as a doctor", "Create your account, then complete your profile for verification."],
  reset: ["Set a new password", "Choose a new password for your account."],
};

const GoogleIcon = () => (
  <svg className="h-[18px] w-[18px]" viewBox="0 0 48 48" aria-hidden>
    <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12 c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24 c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
    <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039 l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
    <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36 c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
    <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l0.003-0.002l6.19,5.238 C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
  </svg>
);

export default function DoctorLogin() {
  const navigate = useNavigate();
  // A password-reset email link opens this page with type=recovery in the URL hash
  const recovering = useRef(window.location.hash.includes("type=recovery"));

  const [mode] = useState<Mode>(recovering.current ? "reset" : "signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  // Already signed in -> straight to the dashboard (which routes by verification status)
  useEffect(() => {
    if (recovering.current) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate("/doctor/dashboard", { replace: true });
    });
  }, [navigate]);

  const redirectTo = `${window.location.origin}/doctor/dashboard`;

  const google = async () => {
    setError(null);
    setBusy(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (error) {
      setError(error.message);
      setBusy(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      if (password.length < 8) throw new Error("Password must be at least 8 characters.");
      if (mode === "signup") {
        // 1) Email already registered (e.g. an admin who also wants to be a doctor)?
        //    Then the right password signs them in and the dashboard sends them to the profile form.
        const signIn = await supabase.auth.signInWithPassword({ email, password });
        if (!signIn.error && signIn.data.session) {
          navigate("/doctor/dashboard", { replace: true });
          return;
        }
        if (signIn.error && /email not confirmed/i.test(signIn.error.message)) {
          throw new Error("Please confirm your email first (check your inbox), then try again.");
        }

        // 2) New email -> create the account
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: redirectTo },
        });
        if (error) throw error;

        // Supabase returns a fake user (no identities) when the email already exists
        if (data.user && data.user.identities && data.user.identities.length === 0) {
          throw new Error(
            "This email already has an account. Enter your correct password here, or use Sign in / Forgot password."
          );
        }

        if (data.session) navigate("/doctor/dashboard");
        else setInfo("Check your email and click the confirmation link, then sign in.");
      } else {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        navigate("/login");
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const linkCls = "font-semibold text-[#0d9488] hover:underline underline-offset-2";

  return (
    <DoctorShell>
      <Link
        to="/login"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-[#0A2558]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to sign in
      </Link>

      <h1
        className="mt-5 text-[1.6rem] font-extrabold text-[#0A2558] tracking-tight"
        style={{ fontFamily: "'Poppins', system-ui, sans-serif" }}
      >
        {TITLES[mode][0]}
      </h1>
      <p className="mt-1.5 text-[14.5px] text-slate-500 leading-relaxed">{TITLES[mode][1]}</p>

      {mode === "signup" && (
        <>
          <button
            type="button"
            onClick={google}
            disabled={busy}
            className="mt-6 w-full h-12 rounded-xl text-[15px] font-bold text-slate-700 inline-flex items-center justify-center gap-3 border border-slate-200 bg-white transition hover:bg-slate-50 disabled:opacity-70"
          >
            <GoogleIcon /> Continue with Google
          </button>
          <div className="flex items-center gap-3 my-5">
            <span className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-semibold text-slate-400">or use email</span>
            <span className="h-px flex-1 bg-slate-200" />
          </div>
        </>
      )}

      <form onSubmit={submit} className={`space-y-4 ${mode === "reset" ? "mt-6" : ""}`}>
        {mode === "signup" && (
          <Field label="Email">
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="doctor@example.com"
              className={inputCls}
            />
          </Field>
        )}
        <Field label={mode === "reset" ? "New password" : "Password"}>
          <input
            type="password"
            required
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            className={inputCls}
          />
        </Field>

        {error && (
          <p role="alert" className="flex items-start gap-2 text-[13px] text-red-600">
            <AlertCircle className="h-4 w-4 mt-px flex-shrink-0" /> {error}
          </p>
        )}
        {info && <p className="text-[13px] text-emerald-700">{info}</p>}

        <button type="submit" disabled={busy} className={primaryBtn} style={primaryStyle}>
          {busy ? "Please wait…" : mode === "signup" ? "Create account" : "Save new password"}
        </button>
      </form>

      <p className="mt-5 text-center text-[13.5px] text-slate-500">
        {mode === "signup" ? "Already have an account? " : ""}
        <Link to="/login" className={linkCls}>
          {mode === "signup" ? "Sign in" : "Back to sign in"}
        </Link>
      </p>
    </DoctorShell>
  );
}