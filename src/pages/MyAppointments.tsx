import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CalendarDays, Stethoscope, User, PlusCircle, Inbox, LogOut, FileText, Receipt, AlertCircle,
} from "lucide-react";

const SESSION_KEY = "dah_patient_session_token";
const FN_URL = "https://aukzwkiowsfkvhehyfpu.supabase.co/functions/v1";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type DoctorInfo = {
  name: string;
  image?: string | null;
  specialization?: string | null;
  qualification?: string | null;
};

type BookingView = {
  access_token: string;
  booking_code: string;
  service?: string | null;
  date?: string | null;
  status: string;
  is_follow_up?: boolean;
  doctor: DoctorInfo | null;
  has_prescription: boolean;
  has_invoice: boolean;
};

const drName = (name: string) => (/^dr\.?\s/i.test(name.trim()) ? name.trim() : `Dr. ${name.trim()}`);

const getStatusStyle = (status: string) => {
  switch (status?.toLowerCase()) {
    case "confirmed":
    case "assigned":
      return { background: "#DCFCE7", color: "#16A34A", label: status };
    case "in progress":
      return { background: "#CCFBF1", color: "#0F766E", label: status };
    case "completed":
      return { background: "#EFF6FF", color: "#2563EB", label: status };
    case "cancelled":
      return { background: "#FEE2E2", color: "#DC2626", label: status };
    default:
      return { background: "#FEF9C3", color: "#CA8A04", label: status || "Pending" };
  }
};

const PageHeader = ({ subtitle }: { subtitle?: string }) => (
  <div style={{ background: "#0A2558", padding: "40px 24px 56px", textAlign: "center", position: "relative", overflow: "hidden" }}>
    <div style={{ position: "absolute", bottom: -1, left: 0, right: 0, height: 40, background: "#F0F4F8", borderRadius: "50% 50% 0 0 / 40px 40px 0 0" }} />
    <h1 style={{ fontSize: "clamp(1.6rem, 4vw, 2.1rem)", fontWeight: 800, color: "#fff", letterSpacing: "-0.02em", marginBottom: subtitle ? 8 : 0 }}>
      My <span style={{ color: "#14B8A6" }}>Appointments</span>
    </h1>
    {subtitle && <p style={{ fontSize: 13.5, color: "rgba(255,255,255,0.5)", marginBottom: 0 }}>{subtitle}</p>}
  </div>
);

const Skeleton = () => (
  <Layout>
    <div style={{ background: "#F0F4F8", minHeight: "100vh" }}>
      <PageHeader />
      <div style={{ maxWidth: 680, margin: "24px auto", padding: "0 16px", display: "flex", flexDirection: "column", gap: 14 }}>
        {[1, 2, 3].map((i) => (
          <div key={i} style={{
            borderRadius: 16, border: "1px solid #E2E8F0", padding: "24px", height: 110,
            background: "linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)",
            backgroundSize: "200% 100%", animation: "shimmer 1.4s infinite",
          }} />
        ))}
      </div>
      <style>{`@keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }`}</style>
    </div>
  </Layout>
);

const BookingCard = ({ b, index }: { b: BookingView; index: number }) => {
  const status = getStatusStyle(b.status);
  const doc = b.doctor;
  const docLink = (kind: "rx" | "inv") => `${FN_URL}/booking-doc?t=${b.access_token}&d=${kind}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      style={{
        background: "#fff", borderRadius: 16, border: "1px solid #E2E8F0",
        boxShadow: "0 2px 16px rgba(10,37,88,0.05)", padding: "20px 24px", borderLeft: "4px solid #0EA5E9",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14, gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, flexShrink: 0, background: "#EFF6FF", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Stethoscope size={18} color="#0EA5E9" />
          </div>
          <div>
            <p style={{ fontSize: 15, fontWeight: 700, color: "#0A2558", marginBottom: 2 }}>
              {b.booking_code || b.service || "Booking"}
            </p>
            <p style={{ fontSize: 11, color: "#94A3B8", fontWeight: 500 }}>
              Home Visit{b.is_follow_up ? " · Follow-up" : ""}
            </p>
          </div>
        </div>
        <span style={{ background: status.background, color: status.color, fontSize: 11.5, fontWeight: 700, padding: "4px 12px", borderRadius: 20, whiteSpace: "nowrap", flexShrink: 0 }}>
          {status.label}
        </span>
      </div>

      <div style={{ height: 1, background: "#F1F5F9", marginBottom: 14 }} />

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {b.date && (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <CalendarDays size={14} color="#94A3B8" />
            <span style={{ fontSize: 13, color: "#475569", fontWeight: 500 }}>{b.date}</span>
          </div>
        )}

        {doc ? (
          <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#F8FAFC", borderRadius: 12, padding: "10px 12px" }}>
            {doc.image ? (
              <img src={doc.image} alt="" style={{ width: 48, height: 48, borderRadius: 12, objectFit: "cover", objectPosition: "top", flexShrink: 0 }} />
            ) : (
              <div style={{ width: 48, height: 48, borderRadius: 12, background: "#EFF6FF", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <User size={20} color="#0EA5E9" />
              </div>
            )}
            <div style={{ minWidth: 0 }}>
              <p style={{ fontSize: 14, fontWeight: 700, color: "#0A2558", margin: 0 }}>{drName(doc.name)}</p>
              {doc.specialization && <p style={{ fontSize: 12.5, color: "#0F766E", fontWeight: 600, margin: "1px 0 0" }}>{doc.specialization}</p>}
              {doc.qualification && <p style={{ fontSize: 11.5, color: "#64748B", margin: "1px 0 0" }}>{doc.qualification}</p>}
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <User size={14} color="#94A3B8" />
            <span style={{ fontSize: 13, color: "#94A3B8", fontWeight: 500, fontStyle: "italic" }}>Doctor not assigned yet</span>
          </div>
        )}
      </div>

      {(b.has_prescription || b.has_invoice) && (
        <>
          <div style={{ height: 1, background: "#F1F5F9", margin: "14px 0" }} />
          <div style={{ display: "flex", gap: 10 }}>
            {b.has_prescription && (
              <a href={docLink("rx")} target="_blank" rel="noopener noreferrer"
                style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "10px", borderRadius: 10, border: "1.5px solid #14B8A6", background: "#F0FDFA", color: "#0F766E", fontSize: 13, fontWeight: 700, textDecoration: "none", whiteSpace: "nowrap" }}>
                <FileText size={15} /> Prescription
              </a>
            )}
            {b.has_invoice && (
              <a href={docLink("inv")} target="_blank" rel="noopener noreferrer"
                style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "10px", borderRadius: 10, border: "1.5px solid #0A2558", background: "#EFF6FF", color: "#0A2558", fontSize: 13, fontWeight: 700, textDecoration: "none", whiteSpace: "nowrap" }}>
                <Receipt size={15} /> Invoice
              </a>
            )}
          </div>
        </>
      )}
    </motion.div>
  );
};

const fetchViews = async (tokens: string[]): Promise<BookingView[]> => {
  if (tokens.length === 0) return [];
  const { data, error } = await (supabase as any).rpc("get_booking_views", { p_tokens: tokens });
  if (error) throw error;
  return (data ?? []) as BookingView[];
};

// ── Opened from the WhatsApp link: /my-appointments?t=TOKEN (no login needed) ──
function TokenView({ token }: { token: string }) {
  const valid = UUID_RE.test(token);
  const { data, isLoading } = useQuery({
    queryKey: ["bookingByToken", token],
    enabled: valid,
    queryFn: () => fetchViews([token]),
  });

  if (valid && isLoading) return <Skeleton />;

  const booking = data?.[0];

  return (
    <Layout>
      <div style={{ background: "#F0F4F8", minHeight: "100vh", paddingBottom: 64 }}>
        <PageHeader subtitle="Your booking details" />
        <div style={{ maxWidth: 680, margin: "0 auto", padding: "24px 16px 0" }}>
          {booking ? (
            <BookingCard b={booking} index={0} />
          ) : (
            <div style={{ background: "#fff", borderRadius: 20, border: "1px solid #E2E8F0", padding: "40px 28px", textAlign: "center" }}>
              <div style={{ width: 60, height: 60, borderRadius: "50%", background: "#FEE2E2", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
                <AlertCircle size={26} color="#DC2626" />
              </div>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#0A2558", marginBottom: 8 }}>This link is not valid</h3>
              <p style={{ fontSize: 13.5, color: "#64748B", lineHeight: 1.7, margin: 0 }}>
                Please use the latest link we sent you on WhatsApp, or call us for help.
              </p>
            </div>
          )}

          <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
            <Link to="/appointment">
              <button style={{ display: "flex", alignItems: "center", gap: 6, background: "#0A2558", border: "none", borderRadius: 10, color: "#fff", fontSize: 13, fontWeight: 700, padding: "10px 18px", cursor: "pointer", fontFamily: "inherit" }}>
                <PlusCircle size={15} /> Book New
              </button>
            </Link>
            <Link to="/login">
              <button style={{ background: "#fff", border: "1px solid #E2E8F0", borderRadius: 10, color: "#64748B", fontSize: 13, fontWeight: 700, padding: "10px 18px", cursor: "pointer", fontFamily: "inherit" }}>
                Sign in to see all bookings
              </button>
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}

// ── Logged-in patients (Google / email) ──
function LoggedInView() {
  const [user, setUser] = useState<any>(null);
  const [checking, setChecking] = useState(true);
  const [sessionToken, setSessionToken] = useState<string | null>(null);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      setSessionToken(localStorage.getItem(SESSION_KEY));
      setChecking(false);
    };
    getUser();
  }, []);

  const loggedIn = !!user || !!sessionToken;

  const { data: appointments, isLoading: apptLoading } = useQuery({
    queryKey: ["myAppointments", sessionToken, user?.id],
    enabled: loggedIn,
    queryFn: async () => {
      if (sessionToken) {
        const { data, error } = await supabase.rpc("get_my_bookings", { p_token: sessionToken });
        if (error) throw error;
        return data as any[];
      }
      const { data, error } = await (supabase as any).rpc("get_my_google_bookings");
      if (error) throw error;
      return data as any[];
    },
  });

  const tokens = (appointments ?? []).map((a: any) => a.access_token).filter(Boolean) as string[];

  const { data: views, isLoading: viewsLoading } = useQuery({
    queryKey: ["myBookingViews", tokens.join(",")],
    enabled: tokens.length > 0,
    queryFn: () => fetchViews(tokens),
  });

  const handleLogout = async () => {
    localStorage.removeItem(SESSION_KEY);
    await supabase.auth.signOut();
    setSessionToken(null);
    setUser(null);
  };

  if (checking || (loggedIn && apptLoading) || (tokens.length > 0 && viewsLoading)) {
    return <Skeleton />;
  }

  // ── Not logged in ──
  if (!loggedIn) {
    return (
      <Layout>
        <div style={{ background: "#F0F4F8", minHeight: "100vh" }}>
          <PageHeader />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "60px 16px" }}>
            <div style={{ background: "#fff", borderRadius: 20, border: "1px solid #E2E8F0", boxShadow: "0 4px 24px rgba(10,37,88,0.08)", padding: "48px 36px", textAlign: "center", maxWidth: 380, width: "100%" }}>
              <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#EFF6FF", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
                <User size={28} color="#0EA5E9" />
              </div>
              <h2 style={{ fontSize: "1.2rem", fontWeight: 800, color: "#0A2558", marginBottom: 8 }}>Sign in to continue</h2>
              <p style={{ fontSize: 14, color: "#64748B", lineHeight: 1.7, marginBottom: 24 }}>
                Please sign in to view your booking history. Booked without signing in? Open the link we sent you on WhatsApp.
              </p>
              <Link to="/login">
                <Button style={{ background: "#0A2558", color: "#fff", width: "100%", borderRadius: 12, height: 46, fontWeight: 700, fontSize: 14 }}>
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  const list = views ?? [];

  return (
    <Layout>
      <div style={{ background: "#F0F4F8", minHeight: "100vh", paddingBottom: 64 }}>
        <PageHeader subtitle="Track and manage all your booked visits" />

        <div style={{ maxWidth: 680, margin: "0 auto", padding: "24px 16px 0" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, gap: 10, flexWrap: "wrap" }}>
            <p style={{ fontSize: 13, color: "#64748B", fontWeight: 500 }}>
              {list.length} appointment{list.length !== 1 ? "s" : ""} found
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <Link to="/appointment">
                <button style={{ display: "flex", alignItems: "center", gap: 6, background: "#0A2558", border: "none", borderRadius: 10, color: "#fff", fontSize: 13, fontWeight: 700, padding: "9px 16px", cursor: "pointer", fontFamily: "inherit" }}>
                  <PlusCircle size={15} /> Book New
                </button>
              </Link>
              <button onClick={handleLogout} style={{ display: "flex", alignItems: "center", gap: 6, background: "#fff", border: "1px solid #E2E8F0", borderRadius: 10, color: "#64748B", fontSize: 13, fontWeight: 700, padding: "9px 16px", cursor: "pointer", fontFamily: "inherit" }}>
                <LogOut size={15} /> Logout
              </button>
            </div>
          </div>

          {list.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ background: "#fff", borderRadius: 20, border: "1px solid #E2E8F0", boxShadow: "0 2px 16px rgba(10,37,88,0.06)", padding: "56px 32px", textAlign: "center" }}
            >
              <div style={{ width: 72, height: 72, borderRadius: "50%", background: "#EFF6FF", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
                <Inbox size={32} color="#0EA5E9" />
              </div>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#0A2558", marginBottom: 8 }}>No appointments yet</h3>
              <p style={{ fontSize: 13.5, color: "#94A3B8", lineHeight: 1.7, marginBottom: 28 }}>
                Bookings made while signed in appear here.<br />
                Booked earlier without signing in? Open the link we sent you on WhatsApp.
              </p>
              <Link to="/appointment">
                <button style={{ background: "#0A2558", border: "none", borderRadius: 12, color: "#fff", fontSize: 14, fontWeight: 700, padding: "13px 32px", cursor: "pointer", fontFamily: "inherit" }}>
                  Book an Appointment →
                </button>
              </Link>
            </motion.div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {list.map((b, index) => (
              <BookingCard key={b.access_token} b={b} index={index} />
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default function MyAppointments() {
  const [params] = useSearchParams();
  const token = params.get("t");
  return token ? <TokenView token={token} /> : <LoggedInView />;
}