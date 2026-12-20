import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  Phone,
  Home,
  ChevronDown,
  ChevronRight,
  Stethoscope,
  UserRound,
  Dumbbell,
  Microscope,
  LogOut,
  ShieldCheck,
  ClipboardList,
  User,
  ArrowUpRight,
  CalendarPlus,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import logo from "../assets/doctor-home-logo-cropped.png";

const SESSION_KEY = "dah_patient_session_token";
const PHONE_TEL = "tel:+919203634407";
const PHONE_DISPLAY = "+91 92036 34407";

type NavUser = {
  id?: string;
  email?: string;
  name?: string;
  avatar?: string;
  otp?: boolean;
};

const mainLinks = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services", menu: true },
  { to: "/doctors", label: "Doctors" },
  { to: "/about", label: "About Us" },
  { to: "/contact", label: "Contact" },
];

const serviceMenu = [
  {
    to: "/services",
    label: "Doctor Home Visit",
    desc: "Medical consultation at home",
    icon: Stethoscope,
    color: "#2563EB",
    bg: "#EFF6FF",
  },
  {
    to: "/services",
    label: "Elder Care",
    desc: "Personalised care for seniors",
    icon: UserRound,
    color: "#7C3AED",
    bg: "#F5F3FF",
  },
  {
    to: "/services",
    label: "Physiotherapy",
    desc: "Recovery and rehabilitation",
    icon: Dumbbell,
    color: "#EA580C",
    bg: "#FFF7ED",
  },
  {
    to: "/services",
    label: "Lab Tests at Home",
    desc: "Diagnostic collection at home",
    icon: Microscope,
    color: "#0D9488",
    bg: "#F0FDFA",
  },
];

const checkIsAdmin = async (userId: string): Promise<boolean> => {
  try {
    const { data, error } = await (supabase as any)
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();

    return !error && !!data;
  } catch {
    return false;
  }
};

const checkIsDoctor = async (userId: string): Promise<boolean> => {
  try {
    const { data, error } = await (supabase as any)
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "doctor")
      .maybeSingle();

    return !error && !!data;
  } catch {
    return false;
  }
};

const isActivePath = (pathname: string, to: string) =>
  to === "/"
    ? pathname === "/"
    : pathname === to || pathname.startsWith(`${to}/`);

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6] focus-visible:ring-offset-2";

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<NavUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isDoctor, setIsDoctor] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const servicesRef = useRef<HTMLDivElement | null>(null);
  const accountRef = useRef<HTMLDivElement | null>(null);
  const mobileAccountRef = useRef<HTMLDivElement | null>(null);

  const roleCache = useRef<{
    id: string;
    admin: boolean;
    doctor: boolean;
  } | null>(null);

  const location = useLocation();
  const navigate = useNavigate();

  // Scroll shadow
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Mobile bottom navigation space
  useEffect(() => {
    const media = window.matchMedia("(max-width: 1023px)");

    const updatePadding = () => {
      document.body.style.paddingBottom = media.matches
        ? "calc(76px + env(safe-area-inset-bottom))"
        : "";
    };

    updatePadding();
    media.addEventListener("change", updatePadding);

    return () => {
      media.removeEventListener("change", updatePadding);
      document.body.style.paddingBottom = "";
    };
  }, []);

  // Authentication and roles
  const applySession = useCallback(async (session: Session | null) => {
    const otpToken = localStorage.getItem(SESSION_KEY);

    if (session?.user) {
      const u = session.user;

      setUser({
        id: u.id,
        email: u.email ?? undefined,
        name:
          (u.user_metadata?.full_name as string) ||
          (u.user_metadata?.name as string) ||
          undefined,
        avatar:
          (u.user_metadata?.avatar_url as string) ||
          (u.user_metadata?.picture as string) ||
          undefined,
      });
      setAvatarFailed(false);

      if (roleCache.current?.id === u.id) {
        setIsAdmin(roleCache.current.admin);
        setIsDoctor(roleCache.current.doctor);
      } else {
        const [admin, doctor] = await Promise.all([
          checkIsAdmin(u.id),
          checkIsDoctor(u.id),
        ]);

        roleCache.current = {
          id: u.id,
          admin,
          doctor,
        };

        setIsAdmin(admin);
        setIsDoctor(doctor);
      }
    } else if (otpToken) {
      setUser({ otp: true });
      setIsAdmin(false);
      setIsDoctor(false);
    } else {
      setUser(null);
      setIsAdmin(false);
      setIsDoctor(false);
      roleCache.current = null;
    }

    setAuthReady(true);
  }, []);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setTimeout(() => applySession(session), 0);
    });

    return () => subscription.unsubscribe();
  }, [applySession]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      applySession(session);
    });

    setMobileOpen(false);
    setServicesOpen(false);
    setAccountOpen(false);
  }, [location.pathname, applySession]);

  // Close menus on Escape and outside click
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setServicesOpen(false);
        setAccountOpen(false);
      }
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as Node;

      if (servicesRef.current && !servicesRef.current.contains(target)) {
        setServicesOpen(false);
      }

      const insideDesktopAccount =
        !!accountRef.current && accountRef.current.contains(target);
      const insideMobileAccount =
        !!mobileAccountRef.current &&
        mobileAccountRef.current.contains(target);

      if (!insideDesktopAccount && !insideMobileAccount) {
        setAccountOpen(false);
      }
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  // Logout
  const logout = async () => {
    await supabase.auth.signOut();

    localStorage.removeItem(SESSION_KEY);
    roleCache.current = null;

    setUser(null);
    setIsAdmin(false);
    setIsDoctor(false);
    setAccountOpen(false);
    setMobileOpen(false);

    navigate("/");
  };

  const initial = (user?.name || user?.email || "")
    .charAt(0)
    .toUpperCase();

  const accountLabel = user?.name || user?.email || "Patient account";

  const showAvatar = !!user?.avatar && !avatarFailed;

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full bg-white border-b border-slate-200/80 transition-all duration-300 ${
          scrolled
            ? "shadow-[0_5px_24px_rgba(10,37,88,0.08)]"
            : ""
        }`}
      >
        {/* DESKTOP NAVBAR */}
        <div className="hidden lg:block max-w-[1440px] mx-auto px-6 lg:px-10 xl:px-14">
          <div className="h-[78px] flex items-center justify-between gap-5">
            <Link
              to="/"
              aria-label="Doctor At Home home"
              className={`flex-shrink-0 ${focusRing} rounded-lg`}
            >
              <img
                src={logo}
                alt="Doctor At Home Bhopal"
                className="h-[62px] w-auto object-contain"
              />
            </Link>

            <nav className="flex items-center justify-center gap-2">
              {mainLinks.map((link) => {
                const active = isActivePath(
                  location.pathname,
                  link.to
                );

                const linkClass = `relative group flex items-center gap-1.5 px-3 xl:px-4 py-3 text-[13px] xl:text-sm font-medium tracking-[-0.01em] whitespace-nowrap transition-colors duration-200 ${
                  active
                    ? "text-[#0A2558]"
                    : "text-slate-600 hover:text-[#0A2558]"
                } ${focusRing} rounded-lg`;

                if (!link.menu) {
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      className={linkClass}
                      aria-current={active ? "page" : undefined}
                    >
                      {link.label}
                      <span
                        className={`absolute bottom-1 left-4 right-4 h-[2px] rounded-full bg-[#14B8A6] transition-transform duration-200 ${
                          active
                            ? "scale-x-100"
                            : "scale-x-0 group-hover:scale-x-100"
                        }`}
                      />
                    </Link>
                  );
                }

                return (
                  <div
                    key={link.to}
                    ref={servicesRef}
                    className="relative"
                    onMouseEnter={() => setServicesOpen(true)}
                    onMouseLeave={() => setServicesOpen(false)}
                    onFocus={() => setServicesOpen(true)}
                    onBlur={(e) => {
                      if (
                        !e.currentTarget.contains(
                          e.relatedTarget as Node
                        )
                      ) {
                        setServicesOpen(false);
                      }
                    }}
                  >
                    <Link
                      to={link.to}
                      className={linkClass}
                      aria-haspopup="true"
                      aria-expanded={servicesOpen}
                      aria-current={active ? "page" : undefined}
                    >
                      Services
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          servicesOpen ? "rotate-180" : ""
                        }`}
                      />
                      <span
                        className={`absolute bottom-1 left-4 right-4 h-[2px] rounded-full bg-[#14B8A6] transition-transform duration-200 ${
                          active
                            ? "scale-x-100"
                            : "scale-x-0 group-hover:scale-x-100"
                        }`}
                      />
                    </Link>

                    <AnimatePresence>
                      {servicesOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          transition={{ duration: 0.18 }}
                          className="absolute top-full left-0 pt-4 w-[365px] z-50"
                        >
                          <div className="bg-white rounded-2xl border border-slate-200/80 p-3 shadow-[0_20px_60px_rgba(10,37,88,0.13)]">
                            <div className="px-3 pt-2 pb-3">
                              <p className="text-[10px] uppercase tracking-[0.16em] font-bold text-slate-400">
                                Healthcare at your doorstep
                              </p>
                              <p className="text-sm font-bold text-[#0A2558] mt-1">
                                Explore our services
                              </p>
                            </div>

                            {serviceMenu.map((service) => (
                              <Link
                                key={service.label}
                                to={service.to}
                                onClick={() => setServicesOpen(false)}
                                className={`flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors ${focusRing}`}
                              >
                                <span
                                  className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                                  style={{ background: service.bg }}
                                >
                                  <service.icon
                                    className="w-5 h-5"
                                    style={{ color: service.color }}
                                  />
                                </span>

                                <span className="flex-1 min-w-0">
                                  <span className="block text-[13px] font-bold text-[#0A2558]">
                                    {service.label}
                                  </span>
                                  <span className="block text-xs text-slate-500 mt-1">
                                    {service.desc}
                                  </span>
                                </span>

                                <ChevronRight className="w-4 h-4 text-slate-300" />
                              </Link>
                            ))}

                            <Link
                              to="/services"
                              onClick={() => setServicesOpen(false)}
                              className="mt-2 flex items-center justify-between px-4 py-3 rounded-xl bg-[#F0FAF9] text-[#0A807B] text-[13px] font-bold hover:bg-[#E5F6F4] transition-colors"
                            >
                              View all services
                              <ArrowUpRight className="w-4 h-4" />
                            </Link>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </nav>

            {/* Desktop Actions */}
            <div className="flex items-center gap-5 flex-shrink-0">
              <a
                href={PHONE_TEL}
                aria-label={`Emergency call ${PHONE_DISPLAY}`}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#D93636] hover:bg-[#BD2929] text-white text-[13px] font-bold shadow-sm hover:shadow-md transition-all duration-200 active:scale-[0.97] ${focusRing}`}
              >
                <Phone className="w-4 h-4" />
                Emergency
              </a>

              {!authReady ? (
                <span className="w-8 h-8" aria-hidden />
              ) : user ? (
                <div ref={accountRef} className="relative">
                  <button
                    onClick={() => setAccountOpen((o) => !o)}
                    aria-haspopup="menu"
                    aria-expanded={accountOpen}
                    aria-label="Account menu"
                    className={`flex items-center gap-2 rounded-full p-1 hover:bg-slate-50 transition-colors ${focusRing}`}
                  >
                    {showAvatar ? (
                      <img
                        src={user.avatar}
                        alt={accountLabel}
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarFailed(true)}
                        className="w-9 h-9 rounded-full object-cover"
                      />
                    ) : (
                      <span
                        className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold"
                        style={{
                          background:
                            "linear-gradient(135deg,#0A2558,#14B8A6)",
                        }}
                      >
                        {initial || <User className="w-4 h-4" />}
                      </span>
                    )}
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-slate-500 transition-transform ${
                        accountOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {accountOpen && (
                      <motion.div
                        role="menu"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full mt-3 w-64 bg-white rounded-2xl border border-slate-200 p-2 shadow-[0_20px_50px_rgba(10,37,88,0.14)]"
                      >
                        <div className="px-3 py-3 border-b border-slate-100 mb-1">
                          <p className="text-[11px] text-slate-400">
                            Signed in as
                          </p>
                          <p className="text-sm font-bold text-[#0A2558] truncate mt-1">
                            {accountLabel}
                          </p>
                        </div>

                        <Link
                          to="/my-appointments"
                          role="menuitem"
                          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 ${focusRing}`}
                        >
                          <ClipboardList className="w-4 h-4 text-[#14B8A6]" />
                          My Appointments
                        </Link>

                        {isDoctor && (
                          <Link
                            to="/doctor/dashboard"
                            role="menuitem"
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 ${focusRing}`}
                          >
                            <Stethoscope className="w-4 h-4 text-[#14B8A6]" />
                            Doctor Dashboard
                          </Link>
                        )}

                        {isAdmin && (
                          <Link
                            to="/admin"
                            role="menuitem"
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 ${focusRing}`}
                          >
                            <ShieldCheck className="w-4 h-4 text-[#0A2558]" />
                            Admin Panel
                          </Link>
                        )}

                        <div className="h-px bg-slate-100 my-1" />

                        <button
                          onClick={logout}
                          role="menuitem"
                          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 ${focusRing}`}
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <>
                  <Link
                    to="/my-appointments"
                    className={`flex items-center gap-2 text-[13px] font-semibold text-[#0A2558] hover:text-[#14B8A6] whitespace-nowrap transition-colors ${focusRing}`}
                  >
                    <ClipboardList className="w-[17px] h-[17px] text-[#14B8A6]" />
                    My Appointments
                  </Link>

                  <Link
                    to="/login"
                    className={`px-4 py-2.5 rounded-lg border border-[#0A2558]/15 text-[13px] font-bold text-[#0A2558] hover:bg-[#0A2558] hover:text-white transition-all duration-200 whitespace-nowrap ${focusRing}`}
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        {/* MOBILE TOP HEADER */}
        <div className="lg:hidden min-h-[68px] px-3 sm:px-4 flex items-center justify-between gap-2">
          <Link
            to="/"
            aria-label="Doctor At Home home"
            className="rounded-lg flex-shrink-0"
          >
            <img
              src={logo}
              alt="Doctor At Home"
              className="h-11 w-auto object-contain"
            />
          </Link>

          <div className="flex items-center gap-2">
            <a
              href={PHONE_TEL}
              aria-label="Emergency call"
              className="w-11 h-11 rounded-full bg-[#D93636] text-white flex items-center justify-center shadow-md hover:bg-[#BD2929] active:scale-95 transition-all"
            >
              <Phone size={19} />
            </a>

            {!authReady ? (
              <span className="w-10 h-10" />
            ) : user ? (
              <div ref={mobileAccountRef} className="relative">
                <button
                  type="button"
                  onClick={() => setAccountOpen((o) => !o)}
                  aria-haspopup="menu"
                  aria-expanded={accountOpen}
                  aria-label="Account menu"
                  className={`w-10 h-10 flex items-center justify-center overflow-hidden text-[#0A2558] ${
                    showAvatar
                      ? "rounded-full"
                      : "rounded-lg bg-[#F0FAF9]"
                  }`}
                >
                  {showAvatar ? (
                    <img
                      src={user.avatar}
                      alt={accountLabel}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User size={19} />
                  )}
                </button>

                <AnimatePresence>
                  {accountOpen && (
                    <motion.div
                      role="menu"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-3 w-64 bg-white rounded-2xl border border-slate-200 p-2 shadow-[0_20px_50px_rgba(10,37,88,0.14)]"
                    >
                      <div className="px-3 py-3 border-b border-slate-100 mb-1">
                        <p className="text-[11px] text-slate-400">
                          Signed in as
                        </p>
                        <p className="text-sm font-bold text-[#0A2558] truncate mt-1">
                          {accountLabel}
                        </p>
                      </div>

                      {isDoctor && (
                        <Link
                          to="/doctor/dashboard"
                          role="menuitem"
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Stethoscope className="w-4 h-4 text-[#14B8A6]" />
                          Doctor Dashboard
                        </Link>
                      )}

                      {isAdmin && (
                        <Link
                          to="/admin"
                          role="menuitem"
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <ShieldCheck className="w-4 h-4 text-[#0A2558]" />
                          Admin Panel
                        </Link>
                      )}

                      {(isDoctor || isAdmin) && (
                        <div className="h-px bg-slate-100 my-1" />
                      )}

                      <button
                        type="button"
                        onClick={logout}
                        role="menuitem"
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                to="/login"
                className="px-3 py-2.5 rounded-lg bg-[#0A2558] text-white text-xs sm:text-sm font-semibold whitespace-nowrap"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* MOBILE BOTTOM NAVIGATION */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-[60] bg-white border-t border-slate-200 shadow-[0_-4px_20px_rgba(15,23,42,0.08)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="h-[68px] grid grid-cols-5 items-center px-2">
          <Link
            to="/"
            aria-current={
              isActivePath(location.pathname, "/") ? "page" : undefined
            }
            className={`flex flex-col items-center justify-center gap-1 ${
              isActivePath(location.pathname, "/")
                ? "text-[#0D9488]"
                : "text-slate-500"
            }`}
          >
            <Home size={21} />
            <span className="text-[10px] font-semibold">Home</span>
          </Link>

          <Link
            to="/services"
            aria-current={
              isActivePath(location.pathname, "/services")
                ? "page"
                : undefined
            }
            className={`flex flex-col items-center justify-center gap-1 ${
              isActivePath(location.pathname, "/services")
                ? "text-[#0D9488]"
                : "text-slate-500"
            }`}
          >
            <Stethoscope size={21} />
            <span className="text-[10px] font-semibold">Services</span>
          </Link>

          <Link
            to="/appointment"
            aria-current={
              isActivePath(location.pathname, "/appointment")
                ? "page"
                : undefined
            }
            className="flex flex-col items-center justify-center -mt-5"
          >
            <span className="w-[56px] h-[56px] rounded-full bg-[#0A2558] border-[5px] border-white shadow-lg flex items-center justify-center text-white">
              <CalendarPlus size={23} />
            </span>
            <span className="text-[10px] font-bold text-[#0A2558] mt-0.5">
              Book Now
            </span>
          </Link>

          <Link
            to="/my-appointments"
            aria-current={
              isActivePath(location.pathname, "/my-appointments")
                ? "page"
                : undefined
            }
            className={`flex flex-col items-center justify-center gap-1 ${
              isActivePath(location.pathname, "/my-appointments")
                ? "text-[#0D9488]"
                : "text-slate-500"
            }`}
          >
            <ClipboardList size={21} />
            <span className="text-[10px] font-semibold">Bookings</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-label="More navigation options"
            className={`flex flex-col items-center justify-center gap-1 ${
              mobileOpen ? "text-[#0D9488]" : "text-slate-500"
            }`}
          >
            {mobileOpen ? <X size={21} /> : <Menu size={21} />}
            <span className="text-[10px] font-semibold">More</span>
          </button>
        </div>
      </nav>

      {/* MOBILE MORE MENU */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 z-[65] bg-slate-900/30"
            />

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden fixed bottom-[76px] left-3 right-3 z-[70] bg-white rounded-2xl shadow-2xl border border-slate-100 p-3"
            >
              <div className="px-3 py-3 border-b border-slate-100 mb-2">
                <p className="font-bold text-[#0A2558]">Explore</p>
                <p className="text-xs text-slate-500 mt-1">
                  Doctor At Home · Bhopal
                </p>
              </div>

              <Link
                to="/doctors"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 px-3 py-3 rounded-xl text-slate-700 hover:bg-slate-50"
              >
                <Stethoscope size={19} />
                <span className="text-sm font-medium">Our Doctors</span>
              </Link>

              <Link
                to="/about"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 px-3 py-3 rounded-xl text-slate-700 hover:bg-slate-50"
              >
                <ShieldCheck size={19} />
                <span className="text-sm font-medium">About Us</span>
              </Link>

              <Link
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 px-3 py-3 rounded-xl text-slate-700 hover:bg-slate-50"
              >
                <ClipboardList size={19} />
                <span className="text-sm font-medium">Contact</span>
              </Link>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;