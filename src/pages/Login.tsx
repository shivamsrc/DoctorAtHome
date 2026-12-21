import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Clock,
  Star,
  BadgeCheck,
  User,
  Stethoscope,
  Eye,
  EyeOff,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import logo from "../assets/doctor-home-logo-cropped.png";
import heroPhoto from "@/assets/gallery3.png";

const SUPABASE_FUNCTIONS_URL =
  "https://aukzwkiowsfkvhehyfpu.supabase.co/functions/v1";

const SESSION_KEY = "dah_patient_session_token";
const ROLE_KEY = "dah_login_role";
const RESEND_SECONDS = 30;
const OTP_LOGIN_ENABLED = false;

const FONT_ID = "dah-auth-font";
const HEADING = "'Poppins', system-ui, sans-serif";
const BODY = "'Inter', system-ui, sans-serif";

type OtpPhase = "enter_mobile" | "enter_otp";
type EmailMode = "signin" | "signup" | "forgot" | "reset";

const postLoginPath = async (userId: string): Promise<string> => {
  try {
    const { data } = await (supabase as any)
      .from("doctors")
      .select("id")
      .eq("user_id", userId)
      .maybeSingle();

    return data ? "/doctor/dashboard" : "/my-appointments";
  } catch {
    return "/my-appointments";
  }
};

const Spinner = ({ dark = false }: { dark?: boolean }) => (
  <span
    className={`inline-block h-4 w-4 rounded-full border-2 animate-spin ${
      dark
        ? "border-slate-300 border-t-slate-600"
        : "border-white/40 border-t-white"
    }`}
    aria-hidden
  />
);

const GoogleIcon = () => (
  <svg
    className="h-[18px] w-[18px]"
    viewBox="0 0 48 48"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden
  >
    <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
    <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
    <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
    <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-.792,2.237-2.231,4.166-4.087,5.571l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
  </svg>
);

export default function Login() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const isDoctor = searchParams.get("role") === "doctor";

  // Password-reset email link opens this page with type=recovery in the URL hash
  const recovering = useRef(window.location.hash.includes("type=recovery"));

  const [phase, setPhase] = useState<OtpPhase>("enter_mobile");
  const [mobile, setMobile] = useState("");
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState<string | null>(null);

  const [emailMode, setEmailMode] = useState<EmailMode>(
    recovering.current ? "reset" : "signin"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailInfo, setEmailInfo] = useState<string | null>(null);

  useEffect(() => {
    if (document.getElementById(FONT_ID)) return;

    const link = document.createElement("link");
    link.id = FONT_ID;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Poppins:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap";

    document.head.appendChild(link);
  }, []);

  useEffect(() => {
    if (recovering.current) return;

    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();

      if (data.session) {
        // Role chosen before Google redirect is remembered in localStorage
        const wantsDoctor =
          isDoctor || localStorage.getItem(ROLE_KEY) === "doctor";
        localStorage.removeItem(ROLE_KEY);

        navigate(
          wantsDoctor
            ? "/doctor/dashboard"
            : await postLoginPath(data.session.user.id),
          { replace: true }
        );
      } else if (!isDoctor && localStorage.getItem(SESSION_KEY)) {
        navigate("/my-appointments", { replace: true });
      }
    };

    checkSession();
  }, [navigate, isDoctor]);

  useEffect(() => {
    if (resendIn <= 0) return;

    const timer = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  const clearMessages = () => {
    setEmailError(null);
    setEmailInfo(null);
    setGoogleError(null);
  };

  const changeRole = (role: "patient" | "doctor") => {
    if ((role === "doctor") === isDoctor) return;
    setSearchParams(role === "doctor" ? { role: "doctor" } : {}, {
      replace: true,
    });
    setEmailMode("signin");
    setShowPassword(false);
    clearMessages();
  };

  const handleGoogleSignIn = async () => {
    setGoogleError(null);
    setGoogleLoading(true);

    try {
      // Remember the chosen role, Google redirect loses it
      localStorage.setItem(ROLE_KEY, isDoctor ? "doctor" : "patient");

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: isDoctor
            ? `${window.location.origin}/login?role=doctor`
            : `${window.location.origin}/login`,
        },
      });

      if (error) throw error;
    } catch (err: any) {
      setGoogleError(
        err.message || "Could not start Google sign-in. Please try again."
      );
      setGoogleLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError(null);
    setEmailInfo(null);
    setEmailLoading(true);

    try {
      if (emailMode === "signin") {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        navigate(
          isDoctor ? "/doctor/dashboard" : await postLoginPath(data.user.id),
          { replace: true }
        );
      } else if (emailMode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/login`,
        });

        if (error) throw error;

        setEmailInfo("Reset link sent. Check your email.");
      } else if (emailMode === "signup") {
        if (password.length < 8) {
          throw new Error("Password must be at least 8 characters.");
        }

        // Email already registered? Then the right password just signs them in.
        const signIn = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (!signIn.error && signIn.data.session) {
          navigate("/doctor/dashboard", { replace: true });
          return;
        }

        if (signIn.error && /email not confirmed/i.test(signIn.error.message)) {
          throw new Error(
            "Please confirm your email first (check your inbox), then try again."
          );
        }

        localStorage.setItem(ROLE_KEY, "doctor");

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/login?role=doctor`,
          },
        });

        if (error) throw error;

        // Supabase returns a fake user (no identities) when the email already exists
        if (
          data.user &&
          data.user.identities &&
          data.user.identities.length === 0
        ) {
          throw new Error(
            "This email already has an account. Enter your correct password, or use Forgot password."
          );
        }

        if (data.session) navigate("/doctor/dashboard", { replace: true });
        else
          setEmailInfo(
            "Check your email and click the confirmation link, then sign in."
          );
      } else {
        // reset
        if (password.length < 8) {
          throw new Error("Password must be at least 8 characters.");
        }

        const { data, error } = await supabase.auth.updateUser({ password });
        if (error) throw error;

        recovering.current = false;
        window.history.replaceState(null, "", window.location.pathname);
        navigate(await postLoginPath(data.user.id), { replace: true });
      }
    } catch (err: any) {
      setEmailError(err.message || "Something went wrong. Please try again.");
    } finally {
      setEmailLoading(false);
    }
  };

  const requestOtp = async (digits: string) => {
    const res = await fetch(`${SUPABASE_FUNCTIONS_URL}/send-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mobile: digits }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to send OTP");
  };

  const handleSendOtp = async () => {
    setOtpError(null);
    const digits = mobile.replace(/\D/g, "");

    if (digits.length !== 10) {
      setOtpError("Enter a valid 10-digit mobile number");
      return;
    }

    setOtpLoading(true);

    try {
      await requestOtp(digits);
      setPhase("enter_otp");
      setResendIn(RESEND_SECONDS);
      setTimeout(() => otpRefs.current[0]?.focus(), 50);
    } catch (err: any) {
      setOtpError(err.message || "Something went wrong.");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendIn > 0 || otpLoading) return;

    setOtpError(null);
    setOtpLoading(true);

    try {
      await requestOtp(mobile.replace(/\D/g, ""));
      setOtpDigits(["", "", "", "", "", ""]);
      setResendIn(RESEND_SECONDS);
      setTimeout(() => otpRefs.current[0]?.focus(), 50);
    } catch (err: any) {
      setOtpError(err.message || "Could not resend the code.");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...otpDigits];
    next[index] = digit;
    setOtpDigits(next);

    if (digit && index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }

    if (e.key === "Enter") handleVerifyOtp();
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);

    if (pasted.length === 6) {
      e.preventDefault();
      setOtpDigits(pasted.split(""));
      otpRefs.current[5]?.focus();
    }
  };

  const handleVerifyOtp = async () => {
    setOtpError(null);
    const otp = otpDigits.join("");

    if (otp.length !== 6) {
      setOtpError("Enter the 6-digit code");
      return;
    }

    setOtpLoading(true);

    try {
      const res = await fetch(`${SUPABASE_FUNCTIONS_URL}/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mobile: mobile.replace(/\D/g, ""),
          otp,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid code");

      localStorage.setItem(SESSION_KEY, data.token);
      navigate("/my-appointments");
    } catch (err: any) {
      setOtpError(err.message || "Something went wrong.");
    } finally {
      setOtpLoading(false);
    }
  };

  const changeNumber = () => {
    setPhase("enter_mobile");
    setOtpDigits(["", "", "", "", "", ""]);
    setOtpError(null);
    setResendIn(0);
  };

  const inputClass =
    "h-11 sm:h-[50px] w-full rounded-lg border border-slate-200 bg-white px-4 text-[14px] text-[#142C4D] outline-none transition placeholder:text-slate-400 focus:border-[#168EAB] focus:ring-2 focus:ring-[#168EAB]/10";

  const primaryButton =
    "flex h-11 sm:h-[50px] w-full items-center justify-center gap-2 rounded-lg bg-[#123A64] px-4 text-[14px] font-semibold text-white transition hover:bg-[#0D2E52] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60";

  const showOtp =
    OTP_LOGIN_ENABLED && !isDoctor && emailMode === "signin";

  // Heading + subtitle
  let title = "Welcome back";
  let subtitle: React.ReactNode =
    "Sign in to manage your appointments and access trusted healthcare services.";

  if (emailMode === "reset") {
    title = "Set a new password";
    subtitle = "Choose a new password for your account.";
  } else if (emailMode === "forgot") {
    title = "Reset password";
    subtitle = "Enter your email address to receive a password reset link.";
  } else if (isDoctor && emailMode === "signup") {
    title = "Join as a doctor";
    subtitle =
      "Create your account, then complete your profile for verification.";
  } else if (isDoctor) {
    title = "Doctor sign in";
    subtitle = "Sign in to manage your appointments and your doctor profile.";
  } else if (OTP_LOGIN_ENABLED && phase === "enter_otp") {
    title = "Verify your number";
    subtitle = (
      <>
        Enter the code sent to <strong>+91 {mobile}</strong>.{" "}
        <button
          type="button"
          onClick={changeNumber}
          className="font-semibold text-[#123A64] underline"
        >
          Change
        </button>
      </>
    );
  }

  // On phones, the plain sign-in subtitle is hidden so everything fits one screen
  const subtitleCls =
    emailMode === "signin"
      ? "mt-3 hidden text-[14px] leading-6 text-slate-500 sm:block"
      : "mt-2 text-[13px] leading-5 text-slate-500 sm:mt-3 sm:text-[14px] sm:leading-6";

  const submitLabel =
    emailMode === "signin"
      ? "Sign in"
      : emailMode === "signup"
        ? "Create account"
        : emailMode === "forgot"
          ? "Send reset link"
          : "Save new password";

  const roleBtn = (active: boolean) =>
    `flex h-12 items-center justify-center gap-2 rounded-xl border-2 text-[14px] font-bold transition active:scale-[0.97] ${
      active
        ? "border-[#123A64] bg-[#123A64] text-white shadow-md"
        : "border-slate-200 bg-white text-[#123A64] shadow-sm hover:border-[#168EAB] hover:bg-slate-50"
    }`;

  return (
    <main
      className="min-h-[100svh] w-full bg-white lg:h-[100svh] lg:min-h-0 lg:overflow-hidden"
      style={{ fontFamily: BODY }}
    >
      <div className="grid min-h-[100svh] w-full lg:h-full lg:min-h-0 lg:grid-cols-2">

        {/* LEFT PANEL - DESKTOP */}
        <section className="relative hidden h-full overflow-hidden bg-[#102D50] lg:block">
          <img
            src={heroPhoto}
            alt="Doctor providing home healthcare"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />

          <div className="absolute inset-0 bg-gradient-to-b from-[#071E3B]/35 via-[#071E3B]/15 to-[#071E3B]/90" />

          <div className="relative z-10 flex h-full flex-col justify-between p-10 xl:p-14">
            <Link
              to="/"
              className="inline-flex w-fit items-center rounded-lg bg-white px-4 py-2.5"
            >
              <img
                src={logo}
                alt="DoctorAtHome"
                className="h-11 w-auto max-w-[200px] object-contain"
              />
            </Link>

            <div className="max-w-[520px] pb-5">
              <p className="mb-5 text-xs font-semibold uppercase tracking-[0.22em] text-white/80">
                Healthcare at your doorstep
              </p>

              <h1
                className="text-4xl font-bold leading-[1.2] tracking-tight text-white xl:text-5xl"
                style={{ fontFamily: HEADING }}
              >
                Better care.
                <br />
                Right at home.
              </h1>

              <p className="mt-5 max-w-[410px] text-[15px] leading-7 text-white/80">
                Access trusted healthcare services and manage your care journey
                from the comfort of your home.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-5 text-sm text-white/90">
                <span className="inline-flex items-center gap-2">
                  <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
                  4.9 Google rating
                </span>

                <span className="inline-flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  24×7 support
                </span>

                <span className="inline-flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4" />
                  Verified professionals
                </span>
              </div>
            </div>

            <p className="text-xs text-white/60">
              © {new Date().getFullYear()} DoctorAtHome. All rights reserved.
            </p>
          </div>
        </section>

        {/* RIGHT PANEL - LOGIN */}
        <section className="flex min-h-[100svh] items-center justify-center px-5 py-4 sm:px-10 sm:py-6 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:px-12 lg:py-8 xl:px-20">
          <div className="w-full max-w-[390px]">

            {/* TOP ROW: logo (mobile) + back link */}
            <div className="mb-4 flex items-center justify-between sm:mb-6">
              <Link to="/" aria-label="DoctorAtHome home" className="lg:hidden">
                <img
                  src={logo}
                  alt="DoctorAtHome"
                  className="h-9 w-auto max-w-[150px] object-contain object-left sm:h-12 sm:max-w-[190px]"
                />
              </Link>

              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-[12px] font-medium text-slate-500 transition hover:text-[#123A64] sm:gap-2 sm:text-[13px]"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to website
              </Link>
            </div>

            {/* PATIENT / DOCTOR BUTTONS */}
            {emailMode !== "reset" && (
              <div
                className="mb-4 grid grid-cols-2 gap-2 sm:mb-6"
                role="tablist"
                aria-label="Login as"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={!isDoctor}
                  onClick={() => changeRole("patient")}
                  className={roleBtn(!isDoctor)}
                >
                  <User className="h-4 w-4" />
                  Patient
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={isDoctor}
                  onClick={() => changeRole("doctor")}
                  className={roleBtn(isDoctor)}
                >
                  <Stethoscope className="h-4 w-4" />
                  Doctor
                </button>
              </div>
            )}

            <div className="mb-4 sm:mb-7">
              <h2
                className="text-[26px] font-bold tracking-[-0.04em] text-[#142F52] sm:text-[36px]"
                style={{ fontFamily: HEADING }}
              >
                {title}
              </h2>

              <p className={subtitleCls}>{subtitle}</p>
            </div>

            {/* GOOGLE LOGIN */}
            {(emailMode === "signin" || emailMode === "signup") && (
              <>
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={googleLoading}
                  className="flex h-11 w-full items-center justify-center gap-3 rounded-lg border border-slate-200 bg-white text-[14px] font-semibold text-[#263B54] transition hover:bg-slate-50 disabled:opacity-60 sm:h-[50px]"
                >
                  {googleLoading ? <Spinner dark /> : <GoogleIcon />}
                  Continue with Google
                </button>

                {googleError && (
                  <p className="mt-3 flex gap-2 text-sm text-red-600">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {googleError}
                  </p>
                )}

                <div className="my-4 flex items-center gap-4 sm:my-6">
                  <span className="h-px flex-1 bg-slate-200" />
                  <span className="text-[11px] font-medium text-slate-400">
                    OR CONTINUE WITH EMAIL
                  </span>
                  <span className="h-px flex-1 bg-slate-200" />
                </div>
              </>
            )}

            {/* EMAIL FORM */}
            <form onSubmit={handleEmailSubmit} className="space-y-3 sm:space-y-4">
              {emailMode !== "reset" && (
                <div>
                  <label
                    htmlFor="login-email"
                    className="mb-1.5 block text-[13px] font-semibold text-[#243B57] sm:mb-2"
                  >
                    Email address
                  </label>

                  <input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>
              )}

              {emailMode !== "forgot" && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between sm:mb-2">
                    <label
                      htmlFor="login-password"
                      className="block text-[13px] font-semibold text-[#243B57]"
                    >
                      {emailMode === "reset" ? "New password" : "Password"}
                    </label>

                    {emailMode === "signin" && (
                      <button
                        type="button"
                        onClick={() => {
                          setEmailMode("forgot");
                          clearMessages();
                        }}
                        className="text-[13px] font-semibold text-[#167F99] hover:underline"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>

                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete={
                        emailMode === "signin" ? "current-password" : "new-password"
                      }
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        emailMode === "signin"
                          ? "Enter your password"
                          : "At least 8 characters"
                      }
                      className={`${inputClass} pr-12`}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-0 top-0 flex h-full w-12 items-center justify-center text-slate-400 transition hover:text-[#123A64]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-[18px] w-[18px]" />
                      ) : (
                        <Eye className="h-[18px] w-[18px]" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {emailError && (
                <p className="flex gap-2 text-[13px] text-red-600">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {emailError}
                </p>
              )}

              {emailInfo && (
                <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                  {emailInfo}
                </p>
              )}

              <button
                type="submit"
                disabled={emailLoading}
                className={primaryButton}
              >
                {emailLoading ? (
                  <>
                    <Spinner />
                    Please wait...
                  </>
                ) : (
                  <>
                    {submitLabel}
                    {(emailMode === "signin" || emailMode === "signup") && (
                      <ArrowRight className="h-4 w-4" />
                    )}
                  </>
                )}
              </button>
            </form>

            {emailMode === "forgot" && (
              <div className="mt-4 text-right">
                <button
                  type="button"
                  onClick={() => {
                    setEmailMode("signin");
                    clearMessages();
                  }}
                  className="text-[13px] font-semibold text-[#167F99] hover:underline"
                >
                  Back to sign in
                </button>
              </div>
            )}

            {/* OTP */}
            {showOtp && (
              <div className="mt-6">
                <div className="mb-4 flex items-center gap-3">
                  <span className="h-px flex-1 bg-slate-200" />
                  <span className="text-xs text-slate-400">OR</span>
                  <span className="h-px flex-1 bg-slate-200" />
                </div>

                {phase === "enter_mobile" ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSendOtp();
                    }}
                  >
                    <label
                      htmlFor="mobile"
                      className="mb-2 block text-[13px] font-semibold text-[#243B57]"
                    >
                      Mobile number
                    </label>

                    <div className="flex items-center rounded-lg border border-slate-200">
                      <span className="border-r border-slate-200 px-4 text-sm text-slate-500">
                        +91
                      </span>
                      <input
                        id="mobile"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={mobile}
                        onChange={(e) =>
                          setMobile(e.target.value.replace(/\D/g, ""))
                        }
                        placeholder="98XXXXXXXX"
                        className="h-[50px] min-w-0 flex-1 rounded-lg px-4 text-sm outline-none"
                      />
                    </div>

                    {otpError && (
                      <p className="mt-2 text-sm text-red-600">{otpError}</p>
                    )}

                    <button
                      type="submit"
                      disabled={otpLoading}
                      className={`${primaryButton} mt-4`}
                    >
                      {otpLoading ? "Sending..." : "Send code"}
                    </button>
                  </form>
                ) : (
                  <div>
                    <div className="flex gap-2">
                      {otpDigits.map((digit, i) => (
                        <input
                          key={i}
                          ref={(el) => {
                            otpRefs.current[i] = el;
                          }}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          value={digit}
                          onChange={(e) => handleOtpChange(i, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(i, e)}
                          onPaste={handleOtpPaste}
                          className="h-12 min-w-0 flex-1 rounded-lg border border-slate-200 text-center text-lg font-bold outline-none focus:border-[#168EAB]"
                        />
                      ))}
                    </div>

                    {otpError && (
                      <p className="mt-2 text-sm text-red-600">{otpError}</p>
                    )}

                    <button
                      type="button"
                      onClick={handleVerifyOtp}
                      disabled={otpLoading}
                      className={`${primaryButton} mt-4`}
                    >
                      {otpLoading ? "Verifying..." : "Verify and continue"}
                    </button>

                    <p className="mt-3 text-center text-xs text-slate-500">
                      {resendIn > 0 ? (
                        `Resend in ${resendIn}s`
                      ) : (
                        <button
                          type="button"
                          onClick={handleResend}
                          disabled={otpLoading}
                          className="font-semibold text-[#167F99]"
                        >
                          Resend code
                        </button>
                      )}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* FOOTER */}
            <div className="mt-4 border-t border-slate-100 pt-3 sm:mt-7 sm:pt-5">
              {isDoctor && (emailMode === "signin" || emailMode === "signup") && (
                <p className="text-center text-[13px] text-slate-500">
                  {emailMode === "signin"
                    ? "New doctor? "
                    : "Already have an account? "}
                  <button
                    type="button"
                    onClick={() => {
                      setEmailMode(emailMode === "signin" ? "signup" : "signin");
                      clearMessages();
                    }}
                    className="font-semibold text-[#123A64] hover:underline"
                  >
                    {emailMode === "signin" ? "Create account" : "Sign in"}
                  </button>
                </p>
              )}

              <p className="mt-3 text-center text-[11px] leading-5 text-slate-400 sm:mt-4">
                By continuing, you agree to our{" "}
                <Link to="/terms-of-service" className="font-semibold text-slate-500 hover:underline">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link to="/privacy-policy" className="font-semibold text-slate-500 hover:underline">
                  Privacy Policy
                </Link>.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}