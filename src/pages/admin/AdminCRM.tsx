import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  LogOut, Search, X, Phone, MapPin, Calendar,
  ChevronRight, ChevronLeft, ClipboardList, Clock, UserCheck, CheckCircle2, XCircle,
  Trash2, Download, Stethoscope, Plus, FileText, Eye, Receipt, MessageCircle, Menu,
  BarChart3, IndianRupee, Bell, CalendarDays, History, TrendingUp, Wallet,
} from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import logo from "../../assets/doctor-home-logo.png";
import newLogo from "../../assets/doctor-home-logo-cropped.png";

import { COLORS, FONT_HEADING, FONT_BODY, type Appointment } from "./pdfShared";
import {
  PrescriptionModal, emptyPrescriptionForm, buildPrescriptionPdf, ADVICE_OPTIONS,
  type PrescriptionForm,
} from "./PrescriptionModal";
import {
  InvoiceModal, emptyInvoiceForm, buildInvoicePdf,
  type InvoiceForm,
} from "./InvoiceModal";
import DoctorsAdminPanel from "./DoctorsAdminPanel";
import { openDocument, type DocKind } from "@/lib/documents";
import { loadDraft, saveDraft, clearDraft, clearAllDrafts } from "@/lib/formDraft";

const fontLinkId = "dah-crm-font";
if (typeof document !== "undefined" && !document.getElementById(fontLinkId)) {
  const link = document.createElement("link");
  link.id = fontLinkId;
  link.rel = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?family=Poppins:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap";
  document.head.appendChild(link);
}

// ── Tokens ──
const INK = "#10192B";
const SLATE = "#5B6472";
const CANVAS = "#F5F7FA";
const LINE = "#E3E7ED";
const AMBER = "#C77D0A";
const AMBER_BG = "#FDF6E9";
const ROSE = "#C4433B";
const ROSE_BG = "#FBEEED";
const BLUE = "#1D4ED8";
const BLUE_BG = "#EEF3FE";
const TEAL_BG = "#EAF9F6";
const GREEN = "#1E8E5A";
const GREEN_BG = "#EAF7EF";

// Dark sidebar tokens
const SIDEBAR_BG = "#0B2249";
const SIDEBAR_ACTIVE_BG = "#15315F";
const SIDEBAR_TEXT = "rgba(255,255,255,0.68)";
const SIDEBAR_TEXT_MUTED = "rgba(255,255,255,0.4)";

const STATUS_OPTIONS = ["Pending", "Assigned", "In Progress", "Completed", "Cancelled"];

const STATUS_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  Pending: { bg: AMBER_BG, text: AMBER, dot: AMBER },
  Assigned: { bg: BLUE_BG, text: BLUE, dot: BLUE },
  "In Progress": { bg: TEAL_BG, text: "#0F766E", dot: COLORS.teal },
  Completed: { bg: GREEN_BG, text: GREEN, dot: GREEN },
  Cancelled: { bg: "#F1F3F6", text: SLATE, dot: "#A6AEBB" },
};

const AVATAR_PALETTE = [
  { bg: "#EAF3FF", fg: "#1D4ED8" }, { bg: "#EAF9F6", fg: "#0F766E" },
  { bg: "#FDF6E9", fg: "#B7791F" }, { bg: "#FBEEED", fg: "#B4453D" },
  { bg: "#F1EEFB", fg: "#6D4FC0" }, { bg: "#F0F5EA", fg: "#5C8A2E" },
];
const avatarStyleFor = (name: string) => AVATAR_PALETTE[(name || "?").charCodeAt(0) % AVATAR_PALETTE.length];
const initialsFor = (name: string) =>
  (name || "?").trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";

const loadImageAsDataUrl = (url: string): Promise<string> =>
  new Promise((resolve, reject) => {
    fetch(url)
      .then((res) => res.blob())
      .then((blob) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      })
      .catch(reject);
  });

const Avatar = ({ name, size = 40 }: { name: string; size?: number }) => {
  const { bg, fg } = avatarStyleFor(name);
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%", background: bg, color: fg,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: FONT_HEADING, fontWeight: 700, fontSize: size * 0.36, flexShrink: 0,
    }}>
      {initialsFor(name)}
    </div>
  );
};

// Admin's own avatar: Google photo if available, otherwise initials (e.g. "DE")
const AdminAvatar = ({ src, email, size = 36 }: { src: string | null; email: string | null; size?: number }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [src]);
  if (src && !failed) {
    return (
      <img
        src={src}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", flexShrink: 0, display: "block" }}
      />
    );
  }
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: COLORS.navy, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_HEADING, fontWeight: 700, fontSize: size * 0.36, flexShrink: 0 }}>
      {(email || "AD").slice(0, 2).toUpperCase()}
    </div>
  );
};

const StatusBadge = ({ status }: { status: string }) => {
  const st = STATUS_STYLES[status] ?? STATUS_STYLES.Pending;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "3px 10px", borderRadius: 999, background: st.bg, color: st.text, fontSize: 12.5, fontWeight: 600 }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: st.dot }} />
      {status}
    </span>
  );
};

// Small badge shown next to a booking's ID when it was created as a follow-up
const FollowUpBadge = () => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 8px", borderRadius: 999, background: AMBER_BG, color: AMBER, fontSize: 10.5, fontWeight: 700 }}>
    <Clock size={10} /> Follow-up
  </span>
);

const sectionLabelSt: React.CSSProperties = { fontSize: 12.5, fontWeight: 700, color: SLATE, margin: "0 0 8px" };
const fieldSt: React.CSSProperties = { width: "100%", padding: "10px 12px", borderRadius: 8, border: `1px solid ${LINE}`, fontSize: 14, boxSizing: "border-box", background: "#fff", color: INK };
const primaryBtnSt: React.CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "9px 14px", borderRadius: 9, border: "none", background: `linear-gradient(135deg, ${COLORS.navy}, ${COLORS.teal})`, color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" };
const ghostBtnSt: React.CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "9px 14px", borderRadius: 9, border: `1px solid ${LINE}`, background: "#fff", color: COLORS.navy, fontSize: 13, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" };
const cardSt: React.CSSProperties = { background: COLORS.surface, border: `1px solid ${LINE}`, borderRadius: 14, boxShadow: "0 1px 2px rgba(16,25,43,0.04)" };
const thSt: React.CSSProperties = { textAlign: "left", padding: "10px 16px", fontSize: 11.5, fontWeight: 700, color: SLATE, textTransform: "uppercase", letterSpacing: "0.04em", background: CANVAS, borderBottom: `1px solid ${LINE}` };
const tdSt: React.CSSProperties = { padding: "12px 16px", fontSize: 13.5, color: INK, borderBottom: `1px solid ${LINE}` };

// ── Shared helpers ──
const EXPENSE_CATEGORIES = ["Advertising", "Staff salary", "Rent", "Medicines & supplies", "Transport", "Software & website", "Other"];
const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const todayStr = () => new Date().toISOString().slice(0, 10);
const monthLabel = (key: string) => {
  const [y, m] = key.split("-");
  return new Date(Number(y), Number(m) - 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
};
const fmtDate = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
const lastMonths = (n: number) => {
  const out: { key: string; label: string }[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: d.toLocaleDateString("en-IN", { month: "short" }),
    });
  }
  return out;
};

// ── Small presentational components ──
const KpiCard = ({ label, value, sub, icon, accentBg, valueColor, bg, border }: {
  label: string; value: string; sub?: string; icon: React.ReactNode; accentBg: string;
  valueColor?: string; bg?: string; border?: string;
}) => (
  <div style={{ ...cardSt, background: bg ?? COLORS.surface, border: `1px solid ${border ?? LINE}`, padding: "16px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <span style={{ fontSize: 12.5, fontWeight: 600, color: SLATE }}>{label}</span>
      <span style={{ width: 34, height: 34, borderRadius: 10, background: accentBg, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</span>
    </div>
    <div>
      <p style={{ fontFamily: FONT_HEADING, margin: 0, fontSize: 26, fontWeight: 700, color: valueColor ?? INK, letterSpacing: "-0.02em", lineHeight: 1.15 }}>{value}</p>
      {sub && <p style={{ margin: "4px 0 0", fontSize: 12, color: SLATE }}>{sub}</p>}
    </div>
  </div>
);

const CardHeader = ({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 16 }}>
    <div>
      <p style={{ margin: 0, fontSize: 14.5, fontWeight: 700, color: INK }}>{title}</p>
      {subtitle && <p style={{ margin: "2px 0 0", fontSize: 12, color: SLATE }}>{subtitle}</p>}
    </div>
    {action}
  </div>
);

const EmptyState = ({ text }: { text: string }) => (
  <div style={{ padding: "28px 16px", textAlign: "center", fontSize: 13, color: SLATE }}>{text}</div>
);

// Grouped bar chart (pure CSS), one or two series over a list of months
const TrendChart = ({ data, aLabel, bLabel, aColor, bColor, fmt }: {
  data: { key: string; label: string; a: number; b?: number }[];
  aLabel: string; bLabel?: string; aColor: string; bColor?: string; fmt: (n: number) => string;
}) => {
  const CHART_H = 150;
  const max = Math.max(1, ...data.flatMap((d) => [d.a, d.b ?? 0]));
  const barH = (v: number) => (v > 0 ? Math.max(4, Math.round((v / max) * CHART_H)) : 0);
  return (
    <div>
      <div style={{ display: "flex", gap: 16, marginBottom: 14, fontSize: 12, color: SLATE }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 9, height: 9, borderRadius: 3, background: aColor }} />{aLabel}</span>
        {bLabel && bColor && <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 9, height: 9, borderRadius: 3, background: bColor }} />{bLabel}</span>}
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 10, borderBottom: `1px solid ${LINE}` }}>
        {data.map((d) => (
          <div key={d.key} style={{ flex: 1, display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 4, height: CHART_H }}>
            <div title={`${aLabel}: ${fmt(d.a)}`} style={{ width: "42%", maxWidth: 30, height: barH(d.a), background: aColor, borderRadius: "5px 5px 0 0" }} />
            {bLabel && bColor && (
              <div title={`${bLabel}: ${fmt(d.b ?? 0)}`} style={{ width: "42%", maxWidth: 30, height: barH(d.b ?? 0), background: bColor, borderRadius: "5px 5px 0 0" }} />
            )}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
        {data.map((d) => (
          <span key={d.key} style={{ flex: 1, textAlign: "center", fontSize: 11.5, color: SLATE, fontWeight: 600 }}>{d.label}</span>
        ))}
      </div>
    </div>
  );
};

const Modal = ({ title, onClose, children, footer }: { title: string; onClose: () => void; children: React.ReactNode; footer: React.ReactNode }) => (
  <>
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)", zIndex: 60 }} />
    <div style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: "92%", maxWidth: 440, background: COLORS.surface, borderRadius: 16, zIndex: 70, boxShadow: "0 24px 64px rgba(15,23,42,0.25)" }}>
      <div style={{ padding: "18px 22px", borderBottom: `1px solid ${LINE}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <p style={{ margin: 0, fontSize: 15.5, fontWeight: 700, color: INK, fontFamily: FONT_HEADING }}>{title}</p>
        <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: SLATE }}><X size={20} /></button>
      </div>
      <div style={{ padding: 22, display: "flex", flexDirection: "column", gap: 14 }}>{children}</div>
      <div style={{ padding: 18, borderTop: `1px solid ${LINE}`, display: "flex", gap: 10 }}>{footer}</div>
    </div>
  </>
);

const Labeled = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <p style={sectionLabelSt}>{label}</p>
    {children}
  </div>
);

interface QuickCreateForm {
  patientName: string;
  phone: string;
  address: string;
  service: string;
  date: string;
  googleMapsLink: string;
}
const emptyQuickCreate = (): QuickCreateForm => ({
  patientName: "", phone: "", address: "", service: "", date: new Date().toISOString().slice(0, 10), googleMapsLink: "",
});

type ExpenseRow = { id: string; expense_date: string; category: string; description: string | null; amount: number };
type PayoutRow = { id: string; doctor_id: string | null; payout_date: string; amount: number; note: string | null };

const AdminCRM = () => {
  const [authed, setAuthed] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [adminAvatar, setAdminAvatar] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [statusTab, setStatusTab] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Appointment | null>(null);
  const [view, setView] = useState<"bookings" | "doctors" | "analytics" | "finance" | "calendar">("bookings");
  const [focusDoctorId, setFocusDoctorId] = useState<string | null>(null);
  const [pdfMonth, setPdfMonth] = useState("all");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const avatarMenuRef = useRef<HTMLDivElement>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const [calendarMonth, setCalendarMonth] = useState(() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; });
  const [calendarSelectedDate, setCalendarSelectedDate] = useState<string | null>(null);

  const [showQuickCreate, setShowQuickCreate] = useState(false);
  const [quickCreateForm, setQuickCreateForm] = useState<QuickCreateForm>(emptyQuickCreate());
  const [quickCreateSubmitting, setQuickCreateSubmitting] = useState(false);

  // Follow-up booking: the prescription's "Follow Up" field is free text
  // (doctor's note, not a real date), so the admin picks the actual date here.
  const [followUpPickerOpen, setFollowUpPickerOpen] = useState(false);
  const [followUpDateValue, setFollowUpDateValue] = useState("");

  // Finance: period filter + add-expense / add-payout modals
  const [financeMonth, setFinanceMonth] = useState("all");
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [expenseForm, setExpenseForm] = useState({ date: todayStr(), category: EXPENSE_CATEGORIES[0], description: "", amount: "" });
  const [payoutForm, setPayoutForm] = useState({ date: todayStr(), doctorId: "", amount: "", note: "" });

  const [toasts, setToasts] = useState<{ id: number; message: string; type: "success" | "error" }[]>([]);
  const showToast = (message: string, type: "success" | "error" = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  };

  const [showPrescriptionForm, setShowPrescriptionForm] = useState(false);
  const [prescriptionForm, setPrescriptionForm] = useState<PrescriptionForm | null>(null);
  const [prescriptionSubmitting, setPrescriptionSubmitting] = useState(false);
  // Jis prescription ko admin review kar raha hai (null = nayi ban rahi hai)
  const [reviewId, setReviewId] = useState<string | null>(null);

  const [showInvoiceForm, setShowInvoiceForm] = useState(false);
  const [invoiceForm, setInvoiceForm] = useState<InvoiceForm | null>(null);
  const [invoiceSubmitting, setInvoiceSubmitting] = useState(false);
  const [reviewInvoiceId, setReviewInvoiceId] = useState<string | null>(null);

  // Form ka draft: har booking ka alag
  const rxDraftKey = (bookingId: string, rxId: string | null) => `rx:${bookingId}:${rxId ?? "new"}`;
  const invDraftKey = (bookingId: string, invId: string | null) => `inv:${bookingId}:${invId ?? "new"}`;

  useEffect(() => {
    if (showPrescriptionForm && prescriptionForm && selected) saveDraft(rxDraftKey(selected.id, reviewId), prescriptionForm);
  }, [showPrescriptionForm, prescriptionForm, selected?.id, reviewId]);

  useEffect(() => {
    if (showInvoiceForm && invoiceForm && selected) saveDraft(invDraftKey(selected.id, reviewInvoiceId), invoiceForm);
  }, [showInvoiceForm, invoiceForm, selected?.id, reviewInvoiceId]);

  const [openingDoc, setOpeningDoc] = useState<DocKind | null>(null);

  const queryClient = useQueryClient();

  // Open the private prescription / invoice in a new tab through a signed link
  const viewDoc = async (kind: DocKind) => {
    if (!selected) return;
    setOpeningDoc(kind);
    try {
      await openDocument(kind, selected.id);
    } catch (e: any) {
      showToast("Could not open document: " + (e?.message || "Unknown error"), "error");
    } finally {
      setOpeningDoc(null);
    }
  };

  // Close avatar dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (avatarMenuRef.current && !avatarMenuRef.current.contains(e.target as Node)) setAvatarMenuOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Reset the follow-up date picker whenever a different booking is opened
  useEffect(() => {
    setFollowUpPickerOpen(false);
    setFollowUpDateValue("");
  }, [selected?.id]);

  useEffect(() => {
    const photoOf = (user: any): string | null =>
      user?.user_metadata?.avatar_url || user?.user_metadata?.picture || null;

    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { setAuthed(false); setChecking(false); return; }
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session.user.id)
        .eq("role", "admin");
      setAuthed(!!data && data.length > 0);
      setAdminEmail(session.user.email ?? null);
      setAdminAvatar(photoOf(session.user));
      setChecking(false);
    };
    checkSession();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      if (!session) { setAuthed(false); setAdminEmail(null); setAdminAvatar(null); return; }
      setAdminEmail(session.user.email ?? null);
      setAdminAvatar(photoOf(session.user));
      supabase.from("user_roles").select("role").eq("user_id", session.user.id).eq("role", "admin")
        .then(({ data }) => setAuthed(!!data?.length));
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoginLoading(false);
    if (error) setLoginError("Incorrect email or password. Please try again.");
  };

  const handleLogout = async () => {
    clearAllDrafts();
    await supabase.auth.signOut();
    setAuthed(false);
  };

  const { data: appointments, isLoading } = useQuery({
    queryKey: ["admin-appointments"],
    queryFn: async () => {
      const { data, error } = await supabase.from("appointments").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data as Appointment[];
    },
    enabled: authed,
  });

  const { data: doctors } = useQuery({
    queryKey: ["doctors-list"],
    queryFn: async () => {
      const { data, error } = await supabase.from("doctors").select("*").order("name");
      if (error) throw error;
      return data as any[];
    },
    enabled: authed,
    refetchInterval: 30000, // new doctor signups show up without a refresh
  });
  // Only verified doctors can be assigned to bookings or counted in analytics
  const approvedDoctors = (doctors ?? []).filter((d: any) => !d.status || d.status === "approved");
  const pendingDoctors = (doctors ?? []).filter((d: any) => d.status === "pending");

  // Finance data: invoices (revenue), expenses and doctor payouts.
  // expenses / doctor_payouts are new tables that are not in the generated
  // Supabase types yet, which is why `as any` is used on them.
  const { data: allInvoices } = useQuery({
    queryKey: ["all-invoices"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("invoices").select("total_amount, created_at, booking_id").eq("status", "sent");
      if (error) throw error;
      return data as { total_amount: number; created_at: string; booking_id: string }[];
    },
    enabled: authed && view === "finance",
  });

  const { data: expenses } = useQuery({
    queryKey: ["admin-expenses"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("expenses").select("*").order("expense_date", { ascending: false });
      if (error) throw error;
      return (data ?? []) as ExpenseRow[];
    },
    enabled: authed && view === "finance",
  });

  const { data: payouts } = useQuery({
    queryKey: ["admin-doctor-payouts"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("doctor_payouts").select("*").order("payout_date", { ascending: false });
      if (error) throw error;
      return (data ?? []) as PayoutRow[];
    },
    enabled: authed && view === "finance",
  });

  const { data: existingPrescription } = useQuery({
    queryKey: ["prescription-for-booking", selected?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("prescriptions").select("*")
        .eq("booking_id", selected!.id).order("created_at", { ascending: false }).limit(1).maybeSingle();
      if (error) throw error;
      return data as any;
    },
    enabled: authed && !!selected,
    refetchInterval: 30000,
  });

  // Prescriptions jo admin review ka wait kar rahi hain
  const { data: pendingRx = [] } = useQuery({
    queryKey: ["pending-prescriptions"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("prescriptions").select("id, booking_id, patient_name, created_at")
        .eq("status", "pending_review").order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as { id: string; booking_id: string; patient_name: string; created_at: string }[];
    },
    enabled: authed,
    refetchInterval: 30000,
  });

  const { data: existingInvoice } = useQuery({
    queryKey: ["invoice-for-booking", selected?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("invoices").select("*")
        .eq("booking_id", selected!.id).order("created_at", { ascending: false }).limit(1).maybeSingle();
      if (error) throw error;
      return data as any;
    },
    enabled: authed && !!selected,
  });

  const { data: pendingInvoices = [] } = useQuery({
    queryKey: ["pending-invoices"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("invoices").select("id, booking_id, invoice_number")
        .eq("status", "pending_review").order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as { id: string; booking_id: string; invoice_number: string }[];
    },
    enabled: authed,
    refetchInterval: 30000,
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Record<string, any> }) => {
      const { error } = await supabase.from("appointments").update(updates).eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_d, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin-appointments"] });
      setSelected((prev) => prev ? { ...prev, ...variables.updates } : prev);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("appointments").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-appointments"] });
      setSelected(null);
    },
  });

  // ── Expenses / doctor payouts ──
  const addExpenseMutation = useMutation({
    mutationFn: async () => {
      const amount = parseFloat(expenseForm.amount);
      if (!amount || amount <= 0) throw new Error("Enter a valid amount.");
      const { error } = await (supabase as any).from("expenses").insert({
        expense_date: expenseForm.date,
        category: expenseForm.category,
        description: expenseForm.description.trim() || null,
        amount,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-expenses"] });
      setExpenseForm({ date: todayStr(), category: EXPENSE_CATEGORIES[0], description: "", amount: "" });
      setShowExpenseModal(false);
      showToast("Expense added.", "success");
    },
    onError: (err: any) => showToast(err.message || "Could not add the expense.", "error"),
  });

  const addPayoutMutation = useMutation({
    mutationFn: async () => {
      const amount = parseFloat(payoutForm.amount);
      if (!payoutForm.doctorId) throw new Error("Select a doctor.");
      if (!amount || amount <= 0) throw new Error("Enter a valid amount.");
      const { error } = await (supabase as any).from("doctor_payouts").insert({
        doctor_id: payoutForm.doctorId,
        payout_date: payoutForm.date,
        amount,
        note: payoutForm.note.trim() || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-doctor-payouts"] });
      setPayoutForm({ date: todayStr(), doctorId: "", amount: "", note: "" });
      setShowPayoutModal(false);
      showToast("Doctor payout added.", "success");
    },
    onError: (err: any) => showToast(err.message || "Could not add the payout.", "error"),
  });

  const deleteFinanceMutation = useMutation({
    mutationFn: async ({ table, id }: { table: "expenses" | "doctor_payouts"; id: string }) => {
      const { error } = await (supabase as any).from(table).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: (_d, v) => {
      queryClient.invalidateQueries({ queryKey: [v.table === "expenses" ? "admin-expenses" : "admin-doctor-payouts"] });
      showToast("Entry deleted.", "success");
    },
    onError: (err: any) => showToast(err.message || "Could not delete the entry.", "error"),
  });

  const generateBookingCode = () => {
    const d = new Date();
    const yy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `DAH-${yy}${mm}-${rand}`;
  };

  const quickCreateMutation = useMutation({
    mutationFn: async (form: QuickCreateForm) => {
      const { error } = await supabase.from("appointments").insert({
        booking_code: generateBookingCode(),
        patient_name: form.patientName,
        phone: form.phone,
        address: form.address,
        service: form.service,
        date: form.date,
        google_maps_link: form.googleMapsLink || null,
        status: "Pending",
        assigned_doctor: "Not Assigned",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-appointments"] });
      setShowQuickCreate(false);
      setQuickCreateForm(emptyQuickCreate());
      showToast("Booking created successfully!", "success");
    },
    onSettled: () => setQuickCreateSubmitting(false),
  });

  const handleQuickCreate = () => {
    if (!quickCreateForm.patientName.trim() || !quickCreateForm.phone.trim()) {
      showToast("Patient name and phone number are required.", "error");
      return;
    }
    setQuickCreateSubmitting(true);
    quickCreateMutation.mutate(quickCreateForm);
  };

  // ── Follow-up booking ──
  // The prescription's "Follow Up" field is a free-text doctor's note (e.g.
  // "Review after 3 days"), not a real date, so the admin picks the actual
  // follow-up date. This creates a new appointment for that date, links it
  // back to the prescription, and marks it so the "already booked" state
  // prevents duplicate follow-ups.
  const followUpMutation = useMutation({
    mutationFn: async (followUpDate: string) => {
      if (!selected) throw new Error("No booking selected");
      if (!followUpDate) throw new Error("Pick a follow-up date first");
      if (existingPrescription?.follow_up_booking_id) throw new Error("Follow-up already booked");

      const { data: newBooking, error } = await supabase.from("appointments").insert({
        booking_code: generateBookingCode(),
        patient_name: selected.patient_name,
        phone: selected.phone,
        address: selected.address,
        service: selected.service,
        date: followUpDate,
        google_maps_link: selected.google_maps_link ?? null,
        status: "Pending",
        assigned_doctor: selected.assigned_doctor || "Not Assigned",
        is_follow_up: true,
        parent_booking_id: selected.id,
      }).select().single();
      if (error) throw error;

      if (existingPrescription?.id) {
        const { error: updateErr } = await supabase.from("prescriptions")
          .update({ follow_up_booking_id: newBooking.id })
          .eq("id", existingPrescription.id);
        if (updateErr) throw updateErr;
      }

      return newBooking as Appointment;
    },
    onSuccess: (newBooking) => {
      queryClient.invalidateQueries({ queryKey: ["admin-appointments"] });
      queryClient.invalidateQueries({ queryKey: ["prescription-for-booking", selected?.id] });
      showToast(`Follow-up booking ${newBooking.booking_code} created for ${new Date(newBooking.date).toLocaleDateString("en-IN")}`, "success");
      setFollowUpPickerOpen(false);
      setFollowUpDateValue("");
      setSelected(newBooking);
    },
    onError: (err: any) => showToast("Failed to create follow-up: " + (err.message || "Unknown error"), "error"),
  });

  const handleDownloadPDF = () => {
    const rows = (appointments ?? []).filter((a) => {
      if (pdfMonth === "all") return true;
      const d = new Date(a.created_at);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      return key === pdfMonth;
    });

    const doc = new jsPDF();
    doc.setFillColor(10, 37, 88);
    doc.rect(0, 0, 210, 24, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(15);
    doc.setFont("helvetica", "bold");
    doc.text("Doctor At Home - Bookings Report", 14, 11);
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(`Period: ${pdfMonth === "all" ? "All time" : pdfMonth} | Generated: ${new Date().toLocaleDateString("en-IN")}`, 14, 18);
    doc.setTextColor(0, 0, 0);

    autoTable(doc, {
      startY: 30,
      head: [["Booking ID", "Patient", "Mobile", "Status", "Doctor", "Date"]],
      body: rows.map((a) => [
        a.booking_code, a.patient_name, a.phone, a.status,
        a.assigned_doctor || "Not Assigned", new Date(a.created_at).toLocaleDateString("en-IN"),
      ]),
      headStyles: { fillColor: [20, 184, 166], textColor: 255, fontStyle: "bold", fontSize: 9 },
      bodyStyles: { fontSize: 8 },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });

    doc.save(`bookings-${pdfMonth}-${Date.now()}.pdf`);
  };

  const openPrescriptionForm = (a: Appointment) => {
    setReviewId(null);
    setPrescriptionForm(loadDraft(rxDraftKey(a.id, null), emptyPrescriptionForm(a)));
    setShowPrescriptionForm(true);
  };

  // Saved prescription ko wapas form mein bharna, taaki admin check / edit kar sake
  const openReviewForm = (a: Appointment, rx: any) => {
    const doc: any = (doctors ?? []).find((d: any) => d.id === rx.doctor_id);
    const base = emptyPrescriptionForm(a, doc);
    const advice: string[] = Array.isArray(rx.advice) ? rx.advice : [];
    const vitals = rx.vitals ?? {};
    const exam = rx.examination ?? {};
    setReviewId(rx.id);
    const fromDb: PrescriptionForm = {
      ...base,
      patientName: rx.patient_name ?? "",
      ageSex: rx.age_sex ?? "",
      address: rx.address ?? "",
      date: rx.prescription_date ?? base.date,
      doctorName: rx.doctor_name ?? base.doctorName,
      doctorQualification: rx.doctor_qualification ?? base.doctorQualification,
      chiefComplaints: rx.chief_complaints ?? "",
      clinicalAssessment: rx.clinical_assessment ?? "",
      rbs: vitals.rbs ?? "", bp: vitals.bp ?? "", pr: vitals.pr ?? "", spo2: vitals.spo2 ?? "", temp: vitals.temp ?? "",
      pastHistory: rx.past_history ?? "",
      cns: exam.cns ?? "", cvs: exam.cvs ?? "", rs: exam.rs ?? "", pa: exam.pa ?? "", othersExam: exam.others ?? "",
      medicines: Array.isArray(rx.medicines) && rx.medicines.length ? rx.medicines : base.medicines,
      investigations: rx.investigations ?? "",
      adviceChecked: advice.filter((x) => ADVICE_OPTIONS.includes(x)),
      adviceCustom: advice.filter((x) => !ADVICE_OPTIONS.includes(x)).join("; "),
      followUp: rx.follow_up ?? "",
    };
    setPrescriptionForm(loadDraft(rxDraftKey(a.id, rx.id), fromDb));
    setShowPrescriptionForm(true);
  };

  // Nayi: PDF + row save (pending_review). Review: edited PDF + row update -> sent -> WhatsApp
  const handleGeneratePrescription = async () => {
    if (!prescriptionForm || !selected) return;
    setPrescriptionSubmitting(true);
    try {
      const logoDataUrl = await loadImageAsDataUrl(logo);
      const doc = buildPrescriptionPdf(prescriptionForm, logoDataUrl);
      const pdfBlob = doc.output("blob");
      const fileName = `prescription-${selected.booking_code}-${Date.now()}.pdf`;
      const { error: uploadError } = await supabase.storage.from("prescriptions").upload(fileName, pdfBlob, { contentType: "application/pdf", upsert: false });
      if (uploadError) throw uploadError;
      const fields = {
        patient_name: prescriptionForm.patientName, age_sex: prescriptionForm.ageSex,
        address: prescriptionForm.address, prescription_date: prescriptionForm.date,
        chief_complaints: prescriptionForm.chiefComplaints, clinical_assessment: prescriptionForm.clinicalAssessment,
        vitals: { rbs: prescriptionForm.rbs, bp: prescriptionForm.bp, pr: prescriptionForm.pr, spo2: prescriptionForm.spo2, temp: prescriptionForm.temp },
        past_history: prescriptionForm.pastHistory,
        examination: { cns: prescriptionForm.cns, cvs: prescriptionForm.cvs, rs: prescriptionForm.rs, pa: prescriptionForm.pa, others: prescriptionForm.othersExam },
        medicines: prescriptionForm.medicines.filter((m) => m.name.trim()),
        investigations: prescriptionForm.investigations,
        advice: [...prescriptionForm.adviceChecked, ...(prescriptionForm.adviceCustom.trim() ? [prescriptionForm.adviceCustom.trim()] : [])],
        follow_up: prescriptionForm.followUp, pdf_url: fileName,
        doctor_name: prescriptionForm.doctorName, doctor_qualification: prescriptionForm.doctorQualification,
      };

      if (reviewId) {
        const { data: updated, error: updateError } = await (supabase as any).from("prescriptions")
          .update({ ...fields, status: "sent", sent_at: new Date().toISOString() })
          .eq("id", reviewId).eq("status", "pending_review")
          .select("id");
        if (updateError) throw updateError;
        if (!updated?.length) throw new Error("This prescription has already been sent");

        const { error: notifyError } = await supabase.functions
          .invoke("send-whatsapp", { body: { kind: "prescription", booking_id: selected.id } });
        if (notifyError) {
          console.error("WhatsApp notify failed:", notifyError);
          showToast("Prescription approved, but the WhatsApp message could not be sent", "error");
        } else {
          showToast("Prescription sent to the patient!", "success");
        }
      } else {
        const { error: insertError } = await supabase.from("prescriptions")
          .insert({ booking_id: selected.id, ...fields } as any);
        if (insertError) throw insertError;
        showToast("Prescription saved. Review it and send to the patient.", "success");
      }

      queryClient.invalidateQueries({ queryKey: ["prescription-for-booking", selected.id] });
      queryClient.invalidateQueries({ queryKey: ["pending-prescriptions"] });
      clearDraft(rxDraftKey(selected.id, reviewId));
      setShowPrescriptionForm(false);
    } catch (err: any) {
      console.error(err);
      showToast("Failed to save prescription: " + (err.message || "Unknown error"), "error");
    } finally {
      setPrescriptionSubmitting(false);
    }
  };

  const openInvoiceForm = (a: Appointment) => {
    setReviewInvoiceId(null);
    setInvoiceForm(loadDraft(invDraftKey(a.id, null), emptyInvoiceForm(a)));
    setShowInvoiceForm(true);
  };

  // Saved invoice ko wapas form mein bharna (form_data mein poora form save hota hai)
  const openInvoiceReview = (a: Appointment, inv: any) => {
    const base = emptyInvoiceForm(a);
    const saved: Partial<InvoiceForm> = inv.form_data ?? {
      billNo: inv.invoice_number,
      items: (inv.items ?? []).map((it: any) => ({ particulars: it.particulars, qty: String(it.qty), rate: String(it.rate) })),
    };
    setReviewInvoiceId(inv.id);
    setInvoiceForm(loadDraft(invDraftKey(a.id, inv.id), { ...base, ...saved }));
    setShowInvoiceForm(true);
  };

  const handleGenerateInvoice = async () => {
    if (!invoiceForm || !selected) return;
    setInvoiceSubmitting(true);
    try {
      const logoDataUrl = await loadImageAsDataUrl(logo);
      const doc = buildInvoicePdf(invoiceForm, logoDataUrl);
      const pdfBlob = doc.output("blob");
      const fileName = `invoice-${selected.booking_code}-${Date.now()}.pdf`;
      const { error: uploadError } = await supabase.storage.from("invoices").upload(fileName, pdfBlob, { contentType: "application/pdf", upsert: false });
      if (uploadError) throw uploadError;
      const validItems = invoiceForm.items.filter((it) => it.particulars.trim());
      const totalAmount = validItems.reduce((sum, it) => sum + (parseFloat(it.qty) || 0) * (parseFloat(it.rate) || 0), 0);
      const fields = {
        invoice_number: invoiceForm.billNo,
        items: validItems.map((it) => ({ particulars: it.particulars, qty: parseFloat(it.qty) || 0, rate: parseFloat(it.rate) || 0, amount: (parseFloat(it.qty) || 0) * (parseFloat(it.rate) || 0) })),
        total_amount: totalAmount, pdf_url: fileName, form_data: invoiceForm,
      };

      if (reviewInvoiceId) {
        const { data: updated, error: updateError } = await (supabase as any).from("invoices")
          .update({ ...fields, status: "sent", sent_at: new Date().toISOString() })
          .eq("id", reviewInvoiceId).eq("status", "pending_review")
          .select("id");
        if (updateError) throw updateError;
        if (!updated?.length) throw new Error("This invoice has already been sent");

        const { error: notifyError } = await supabase.functions
          .invoke("send-whatsapp", { body: { kind: "invoice", booking_id: selected.id } });
        if (notifyError) {
          console.error("WhatsApp notify failed:", notifyError);
          showToast("Invoice approved, but the WhatsApp message could not be sent", "error");
        } else {
          showToast("Invoice sent to the patient!", "success");
        }
      } else {
        const { error: insertError } = await supabase.from("invoices")
          .insert({ booking_id: selected.id, ...fields } as any);
        if (insertError) throw insertError;
        showToast("Invoice saved. Review it and send to the patient.", "success");
      }

      queryClient.invalidateQueries({ queryKey: ["invoice-for-booking", selected.id] });
      queryClient.invalidateQueries({ queryKey: ["pending-invoices"] });
      queryClient.invalidateQueries({ queryKey: ["all-invoices"] });
      clearDraft(invDraftKey(selected.id, reviewInvoiceId));
      setShowInvoiceForm(false);
    } catch (err: any) {
      console.error(err);
      showToast("Failed to save invoice: " + (err.message || "Unknown error"), "error");
    } finally {
      setInvoiceSubmitting(false);
    }
  };

  // ── Login screen ──
  if (checking) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: CANVAS }}>
        <div style={{ width: 30, height: 30, borderRadius: "50%", border: `3px solid ${LINE}`, borderTopColor: COLORS.teal, animation: "spin 0.8s linear infinite" }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!authed) {
    return (
      <div style={{ minHeight: "100vh", background: CANVAS, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, fontFamily: FONT_BODY }}>
        <div style={{ width: "100%", maxWidth: 900, display: "grid", gridTemplateColumns: "1fr", borderRadius: 20, overflow: "hidden", boxShadow: "0 24px 64px rgba(10,37,88,0.16)" }} className="dah-login-grid">
          <div className="dah-login-left" style={{ background: "linear-gradient(160deg, #0A2558 0%, #0d3a8a 55%, #0EA5E9 100%)", padding: "44px 40px", display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", width: 320, height: 320, borderRadius: "50%", background: "radial-gradient(circle, rgba(20,184,166,0.32), transparent)", top: -90, right: -90 }} />
            <div style={{ position: "relative", zIndex: 1 }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 14px", borderRadius: 999, background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)", marginBottom: 32 }}>
                <span style={{ width: 7, height: 7, borderRadius: "50%", background: COLORS.teal }} />
                <span style={{ fontSize: 12.5, fontWeight: 600, color: "rgba(255,255,255,0.9)" }}>Operations console</span>
              </div>
              <h1 style={{ fontFamily: FONT_HEADING, fontSize: 30, fontWeight: 700, color: "#fff", lineHeight: 1.25, marginBottom: 14 }}>Every home visit,<br />one clear view</h1>
              <p style={{ fontSize: 13.5, color: "rgba(255,255,255,0.72)", lineHeight: 1.7, maxWidth: 300 }}>Bookings, doctors, and patient records in one place.</p>
            </div>
            <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
              {["Review and triage every booking", "Assign the right doctor in a tap", "Send prescriptions and bills instantly"].map((f) => (
                <div key={f} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: "rgba(255,255,255,0.85)" }}>
                  <div style={{ width: 18, height: 18, borderRadius: "50%", background: "rgba(20,184,166,0.3)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#5eead4" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                  </div>
                  {f}
                </div>
              ))}
            </div>
          </div>
          <div style={{ background: COLORS.surface, padding: "48px 40px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: "100%", maxWidth: 320 }}>
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
                <div style={{ background: CANVAS, border: `1px solid ${LINE}`, borderRadius: 14, padding: 10 }}>
                  <img src={newLogo} alt="Doctor At Home" style={{ height: 48, width: 48, objectFit: "contain" }} />
                </div>
              </div>
              <h2 style={{ fontFamily: FONT_HEADING, fontSize: 21, fontWeight: 700, color: COLORS.navy, textAlign: "center", marginBottom: 4 }}>Welcome back</h2>
              <p style={{ fontSize: 13, color: SLATE, textAlign: "center", marginBottom: 28 }}>Sign in to your admin account</p>
              <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div>
                  <label style={{ fontSize: 12.5, fontWeight: 600, color: INK, display: "block", marginBottom: 6 }}>Email</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="admin@doctorathome.com"
                    style={{ width: "100%", padding: "11px 13px", borderRadius: 9, border: `1.5px solid ${LINE}`, fontSize: 14, boxSizing: "border-box", background: CANVAS }} />
                </div>
                <div>
                  <label style={{ fontSize: 12.5, fontWeight: 600, color: INK, display: "block", marginBottom: 6 }}>Password</label>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Enter your password"
                    style={{ width: "100%", padding: "11px 13px", borderRadius: 9, border: `1.5px solid ${LINE}`, fontSize: 14, boxSizing: "border-box", background: CANVAS }} />
                </div>
                {loginError && (
                  <div style={{ padding: "9px 12px", borderRadius: 8, background: ROSE_BG, border: `1px solid #F0B8B3` }}>
                    <p style={{ fontSize: 12.5, color: ROSE, margin: 0 }}>{loginError}</p>
                  </div>
                )}
                <button type="submit" disabled={loginLoading}
                  style={{ width: "100%", padding: "12px", borderRadius: 9, border: "none", background: `linear-gradient(135deg, ${COLORS.navy}, ${COLORS.teal})`, color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", marginTop: 6, opacity: loginLoading ? 0.7 : 1, boxShadow: "0 4px 14px rgba(10,37,88,0.25)" }}>
                  {loginLoading ? "Signing in..." : "Sign in to dashboard"}
                </button>
              </form>
            </div>
          </div>
        </div>
        <style>{`
          @media (min-width: 800px) { .dah-login-grid { grid-template-columns: 1.05fr 1fr !important; } }
          @media (max-width: 799px) { .dah-login-left { display: none !important; } }
        `}</style>
      </div>
    );
  }

  const filtered = (appointments ?? []).filter((a) => {
    const matchStatus = statusTab === "all" || a.status === statusTab;
    const q = search.trim().toLowerCase();
    const matchSearch = q === "" || a.patient_name?.toLowerCase().includes(q) || a.phone?.includes(q) || a.booking_code?.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const counts: Record<string, number> = { all: appointments?.length ?? 0 };
  STATUS_OPTIONS.forEach((s) => { counts[s] = appointments?.filter((a) => a.status === s).length ?? 0; });

  const phoneCounts: Record<string, number> = {};
  (appointments ?? []).forEach((a) => { phoneCounts[a.phone] = (phoneCounts[a.phone] || 0) + 1; });

  const statItems = [
    { label: "Total", value: counts.all, fg: BLUE },
    { label: "Pending", value: counts.Pending, fg: AMBER },
    { label: "Assigned", value: counts.Assigned, fg: BLUE },
    { label: "In progress", value: counts["In Progress"], fg: "#0F766E" },
    { label: "Completed", value: counts.Completed, fg: GREEN },
    { label: "Cancelled", value: counts.Cancelled, fg: SLATE },
  ];

  const timeline = selected ? [
    { label: "Booking received", time: selected.created_at, done: true },
    { label: `Status: ${selected.status}`, time: null, done: true },
    { label: "Prescription generated", time: existingPrescription?.created_at ?? null, done: !!existingPrescription },
    { label: "Invoice generated", time: existingInvoice?.created_at ?? null, done: !!existingInvoice },
  ] : [];

  // ── Analytics computations (bookings, patients, doctors) ──
  const completionRate = counts.all ? Math.round((counts.Completed / counts.all) * 100) : 0;
  const uniquePatients = Object.keys(phoneCounts).length;
  const repeatPatients = Object.values(phoneCounts).filter((c) => c > 1).length;
  const followUpCount = (appointments ?? []).filter((a) => a.is_follow_up).length;

  const bookingTrend = lastMonths(6).map((m) => ({
    key: m.key,
    label: m.label,
    a: (appointments ?? []).filter((a) => a.created_at?.slice(0, 7) === m.key).length,
  }));

  const serviceCounts: Record<string, number> = {};
  (appointments ?? []).forEach((a) => {
    const s = (a.service || "").trim() || "Not specified";
    serviceCounts[s] = (serviceCounts[s] || 0) + 1;
  });
  const topServices = Object.entries(serviceCounts).sort((x, y) => y[1] - x[1]).slice(0, 5);
  const maxServiceCount = Math.max(1, ...topServices.map(([, c]) => c));

  const doctorStats = approvedDoctors.map((d: any) => {
    const doctorBookings = (appointments ?? []).filter((a) => a.assigned_doctor === d.name);
    const completed = doctorBookings.filter((a) => a.status === "Completed").length;
    return { name: d.name, total: doctorBookings.length, completed };
  }).sort((a, b) => b.total - a.total);
  const maxDoctorBookings = Math.max(1, ...doctorStats.map((d) => d.total));

  // ── Finance computations (revenue, payouts, expenses, profit) ──
  const thisMonthKey = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`;
  const inPeriod = (d?: string | null) => financeMonth === "all" || (d ?? "").slice(0, 7) === financeMonth;

  const periodInvoices = (allInvoices ?? []).filter((inv) => inPeriod(inv.created_at));
  const periodExpenses = (expenses ?? []).filter((e) => inPeriod(e.expense_date));
  const periodPayouts = (payouts ?? []).filter((p) => inPeriod(p.payout_date));

  const totalRevenue = periodInvoices.reduce((sum, inv) => sum + (Number(inv.total_amount) || 0), 0);
  const totalPayouts = periodPayouts.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const totalExpenses = periodExpenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const totalCosts = totalPayouts + totalExpenses;
  const netProfit = totalRevenue - totalCosts;
  const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

  const financeMonthKeys = Array.from(new Set([
    thisMonthKey,
    ...(allInvoices ?? []).map((i) => i.created_at?.slice(0, 7)),
    ...(expenses ?? []).map((e) => e.expense_date?.slice(0, 7)),
    ...(payouts ?? []).map((p) => p.payout_date?.slice(0, 7)),
  ].filter(Boolean) as string[])).sort().reverse();

  const financeTrend = lastMonths(6).map((m) => ({
    key: m.key,
    label: m.label,
    a: (allInvoices ?? []).filter((i) => i.created_at?.slice(0, 7) === m.key).reduce((s, i) => s + (Number(i.total_amount) || 0), 0),
    b:
      (payouts ?? []).filter((p) => p.payout_date?.slice(0, 7) === m.key).reduce((s, p) => s + (Number(p.amount) || 0), 0) +
      (expenses ?? []).filter((e) => e.expense_date?.slice(0, 7) === m.key).reduce((s, e) => s + (Number(e.amount) || 0), 0),
  }));

  const expenseByCategory: Record<string, number> = {};
  periodExpenses.forEach((e) => { expenseByCategory[e.category] = (expenseByCategory[e.category] || 0) + (Number(e.amount) || 0); });
  const costRows = [
    { label: "Doctor payouts", amount: totalPayouts, color: COLORS.navy },
    ...Object.entries(expenseByCategory).map(([label, amount]) => ({ label, amount, color: COLORS.teal })),
  ].filter((r) => r.amount > 0).sort((a, b) => b.amount - a.amount);

  const doctorNameById = (id: string | null) => (doctors ?? []).find((d: any) => d.id === id)?.name ?? "Unknown doctor";

  const handleExportLedger = () => {
    const rows: string[][] = [["Date", "Type", "Category / Doctor", "Details", "Amount (INR)"]];
    periodInvoices.forEach((i) => rows.push([
      i.created_at.slice(0, 10), "Revenue", "Invoice",
      (appointments ?? []).find((a) => a.id === i.booking_id)?.booking_code ?? "", String(i.total_amount),
    ]));
    periodPayouts.forEach((p) => rows.push([p.payout_date, "Doctor payout", doctorNameById(p.doctor_id), p.note ?? "", String(p.amount)]));
    periodExpenses.forEach((e) => rows.push([e.expense_date, "Expense", e.category, e.description ?? "", String(e.amount)]));
    const body = rows.slice(1).sort((x, y) => x[0].localeCompare(y[0]));
    const csv = [rows[0], ...body].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `finance-${financeMonth}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const bellCount = counts.Pending + pendingDoctors.length;

  const pageTitle: Record<typeof view, string> = {
    bookings: "Bookings", calendar: "Calendar", analytics: "Analytics", finance: "Finance", doctors: "Doctors",
  };

  const sidebarContent = (
    <>
      <div style={{ padding: sidebarCollapsed ? "20px 14px 16px" : "20px 18px 16px", display: "flex", alignItems: "center", gap: 11, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <img src={newLogo} alt="" style={{ height: 30, width: 30, objectFit: "contain", flexShrink: 0, borderRadius: 6, background: "#fff", padding: 2 }} />
        {!sidebarCollapsed && (
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontFamily: FONT_HEADING, fontWeight: 700, fontSize: 14, color: "#fff", margin: 0, lineHeight: 1.25, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>Doctor At Home</p>
            <p style={{ fontSize: 10.5, color: SIDEBAR_TEXT_MUTED, margin: 0 }}>Admin console</p>
          </div>
        )}
        <button
          onClick={() => setSidebarCollapsed((v) => !v)}
          className="dah-collapse-desktop"
          style={{ background: "rgba(255,255,255,0.08)", border: "none", borderRadius: 6, cursor: "pointer", color: "#fff", padding: 5, display: "flex", flexShrink: 0 }}
        >
          <ChevronLeft size={13} style={{ transform: sidebarCollapsed ? "rotate(180deg)" : "none", transition: "transform 0.15s" }} />
        </button>
      </div>
      <nav style={{ padding: 10, flex: 1, display: "flex", flexDirection: "column", gap: 3 }}>
        {[
          { key: "bookings" as const, label: "Bookings", icon: ClipboardList },
          { key: "calendar" as const, label: "Calendar", icon: CalendarDays },
          { key: "analytics" as const, label: "Analytics", icon: BarChart3 },
          { key: "finance" as const, label: "Finance", icon: Wallet },
          { key: "doctors" as const, label: "Doctors", icon: Stethoscope },
        ].map((item) => {
          const active = view === item.key;
          return (
            <button
              key={item.key}
              title={item.label}
              onClick={() => { setView(item.key); setMobileMenuOpen(false); }}
              style={{
                display: "flex", alignItems: "center", gap: 10, padding: sidebarCollapsed ? "10px" : "9px 11px",
                justifyContent: sidebarCollapsed ? "center" : "flex-start",
                borderRadius: 8, background: active ? SIDEBAR_ACTIVE_BG : "transparent",
                color: active ? "#fff" : SIDEBAR_TEXT, fontWeight: active ? 700 : 600, fontSize: 13.5,
                borderLeft: active ? `3px solid ${COLORS.teal}` : "3px solid transparent",
                border: "none", cursor: "pointer", textAlign: "left", width: "100%",
              }}
            >
              <item.icon size={17} color={active ? COLORS.teal : "rgba(255,255,255,0.45)"} />
              {!sidebarCollapsed && item.label}
            </button>
          );
        })}
      </nav>
    </>
  );

  return (
    <div style={{ minHeight: "100vh", background: CANVAS, display: "flex", fontFamily: FONT_BODY, color: INK }}>

      {/* ── Sidebar (desktop) ── */}
      <aside style={{
        width: sidebarCollapsed ? 68 : 220, flexShrink: 0, background: SIDEBAR_BG,
        display: "flex", flexDirection: "column", position: "sticky", top: 0, height: "100vh",
        transition: "width 0.15s",
      }} className="dah-sidebar-desktop">
        {sidebarContent}
      </aside>

      {/* ── Sidebar (mobile drawer) ── */}
      {mobileMenuOpen && (
        <>
          <div onClick={() => setMobileMenuOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.4)", zIndex: 80 }} />
          <div style={{ position: "fixed", top: 0, left: 0, height: "100vh", width: 240, maxWidth: "80%", background: SIDEBAR_BG, zIndex: 90, display: "flex", flexDirection: "column", boxShadow: "12px 0 32px rgba(15,23,42,0.18)" }}>
            <button onClick={() => setMobileMenuOpen(false)} style={{ position: "absolute", top: 14, right: -42, background: "rgba(15,23,42,0.55)", border: "none", borderRadius: "50%", width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <X size={18} color="#fff" />
            </button>
            {sidebarContent}
          </div>
        </>
      )}

      {/* ── Main ── */}
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>

        <header style={{ background: COLORS.surface, borderBottom: `1px solid ${LINE}`, padding: "16px 24px", position: "sticky", top: 0, zIndex: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, maxWidth: 1180, flexWrap: "wrap" }}>
            <button onClick={() => setMobileMenuOpen(true)} className="dah-menu-mobile" style={{ display: "none", background: CANVAS, border: `1px solid ${LINE}`, borderRadius: 8, padding: 8, cursor: "pointer", color: COLORS.navy, flexShrink: 0 }}>
              <Menu size={18} />
            </button>
            <h1 style={{ fontFamily: FONT_HEADING, fontSize: 21, fontWeight: 700, color: COLORS.navy, margin: 0, whiteSpace: "nowrap" }}>
              {pageTitle[view]}
            </h1>

            {view === "bookings" && (
              <>
                <div style={{ position: "relative", flex: 1, maxWidth: 300 }}>
                  <Search size={15} color="#A6AEBB" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)" }} />
                  <input placeholder="Search name, mobile, booking ID" value={search} onChange={(e) => setSearch(e.target.value)}
                    style={{ width: "100%", padding: "8px 10px 8px 32px", borderRadius: 8, border: `1px solid ${LINE}`, fontSize: 13.5, boxSizing: "border-box" }} />
                </div>
                <select value={pdfMonth} onChange={(e) => setPdfMonth(e.target.value)} style={{ padding: "8px 10px", borderRadius: 8, border: `1px solid ${LINE}`, fontSize: 13, background: "#fff" }}>
                  <option value="all">All time</option>
                  {Array.from(new Set((appointments ?? []).map((a) => {
                    const d = new Date(a.created_at);
                    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
                  }))).sort().reverse().map((key) => {
                    const [y, m] = key.split("-");
                    const label = new Date(Number(y), Number(m) - 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
                    return <option key={key} value={key}>{label}</option>;
                  })}
                </select>
                <button onClick={handleDownloadPDF} style={ghostBtnSt}>
                  <Download size={14} /> Export
                </button>
                <button onClick={() => setShowQuickCreate(true)} style={primaryBtnSt}>
                  <Plus size={14} /> New booking
                </button>
              </>
            )}

            {/* Notification bell: pending doctors + pending bookings */}
            <div ref={notifRef} style={{ position: "relative", marginLeft: "auto" }}>
              <button onClick={() => setNotifOpen((v) => !v)} style={{ position: "relative", background: CANVAS, border: `1px solid ${LINE}`, borderRadius: 8, padding: 8, cursor: "pointer", color: COLORS.navy, display: "flex" }}>
                <Bell size={16} />
                {bellCount > 0 && (
                  <span style={{ position: "absolute", top: -4, right: -4, background: ROSE, color: "#fff", fontSize: 10, fontWeight: 700, borderRadius: 999, minWidth: 16, height: 16, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 3px" }}>
                    {bellCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div style={{ position: "absolute", top: 44, right: 0, width: 280, background: "#fff", border: `1px solid ${LINE}`, borderRadius: 12, boxShadow: "0 12px 32px rgba(15,23,42,0.16)", overflow: "hidden", zIndex: 30 }}>
                  <div style={{ padding: "12px 14px", borderBottom: `1px solid ${LINE}` }}>
                    <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: INK }}>Needs attention</p>
                  </div>
                  <div style={{ maxHeight: 260, overflowY: "auto" }}>
                    {pendingDoctors.map((d: any) => (
                      <button key={d.id} onClick={() => { setNotifOpen(false); setView("doctors"); setFocusDoctorId(d.id); }}
                        style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: AMBER_BG, border: "none", borderBottom: `1px solid ${LINE}`, cursor: "pointer", textAlign: "left" }}>
                        <Avatar name={d.name} size={28} />
                        <div style={{ minWidth: 0 }}>
                          <p style={{ margin: 0, fontSize: 12.5, fontWeight: 600, color: INK, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{d.name}</p>
                          <p style={{ margin: 0, fontSize: 11, color: AMBER, fontWeight: 600 }}>New doctor, verification pending</p>
                        </div>
                      </button>
                    ))}
                    {(appointments ?? []).filter((a) => a.status === "Pending").length === 0 && pendingDoctors.length === 0 && (
                      <p style={{ padding: "16px 14px", fontSize: 12.5, color: SLATE, margin: 0 }}>Nothing pending. You're all caught up.</p>
                    )}
                    {(appointments ?? []).filter((a) => a.status === "Pending").slice(0, 6).map((a) => (
                      <button key={a.id} onClick={() => { setSelected(a); setNotifOpen(false); setView("bookings"); }}
                        style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: "none", border: "none", borderBottom: `1px solid ${LINE}`, cursor: "pointer", textAlign: "left" }}>
                        <Avatar name={a.patient_name} size={28} />
                        <div style={{ minWidth: 0 }}>
                          <p style={{ margin: 0, fontSize: 12.5, fontWeight: 600, color: INK, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{a.patient_name}</p>
                          <p style={{ margin: 0, fontSize: 11, color: SLATE }}>{a.booking_code}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Top-right avatar dropdown */}
            <div ref={avatarMenuRef} style={{ position: "relative" }}>
              <button onClick={() => setAvatarMenuOpen((v) => !v)} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, display: "flex" }}>
                <AdminAvatar src={adminAvatar} email={adminEmail} size={36} />
              </button>
              {avatarMenuOpen && (
                <div style={{ position: "absolute", top: 44, right: 0, width: 250, background: "#fff", border: `1px solid ${LINE}`, borderRadius: 12, boxShadow: "0 12px 32px rgba(15,23,42,0.16)", overflow: "hidden", zIndex: 30 }}>
                  <div style={{ padding: "12px 14px", borderBottom: `1px solid ${LINE}`, display: "flex", alignItems: "center", gap: 10 }}>
                    <AdminAvatar src={adminAvatar} email={adminEmail} size={38} />
                    <div style={{ minWidth: 0 }}>
                      <p style={{ margin: 0, fontSize: 12.5, fontWeight: 700, color: INK, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{adminEmail || "Admin"}</p>
                      <p style={{ margin: 0, fontSize: 11, color: SLATE }}>Administrator</p>
                    </div>
                  </div>
                  <button onClick={handleLogout} style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", background: "none", border: "none", cursor: "pointer", color: ROSE, fontSize: 13, fontWeight: 600 }}>
                    <LogOut size={14} /> Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {view === "bookings" && pendingRx.length > 0 && (
          <div style={{ margin: 16, padding: 14, borderRadius: 12, background: AMBER_BG, border: `1px solid ${AMBER}` }}>
            <p style={{ margin: "0 0 8px", fontSize: 13, fontWeight: 700, color: AMBER }}>Prescriptions waiting for review ({pendingRx.length})</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {pendingRx.map((p) => {
                const appt = (appointments ?? []).find((x) => x.id === p.booking_id);
                return appt ? (
                  <button key={p.id} type="button" onClick={() => setSelected(appt)} style={ghostBtnSt}>
                    {p.patient_name} · {appt.booking_code}
                  </button>
                ) : null;
              })}
            </div>
          </div>
        )}

        {view === "bookings" && pendingInvoices.length > 0 && (
          <div style={{ margin: 16, padding: 14, borderRadius: 12, background: BLUE_BG, border: `1px solid ${BLUE}` }}>
            <p style={{ margin: "0 0 8px", fontSize: 13, fontWeight: 700, color: BLUE }}>Invoices waiting for review ({pendingInvoices.length})</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {pendingInvoices.map((p) => {
                const appt = (appointments ?? []).find((x) => x.id === p.booking_id);
                return appt ? (
                  <button key={p.id} type="button" onClick={() => setSelected(appt)} style={ghostBtnSt}>
                    {appt.patient_name} · {p.invoice_number}
                  </button>
                ) : null;
              })}
            </div>
          </div>
        )}

        {view === "bookings" && (
        <>
        <div style={{ margin: "20px 24px 0", background: COLORS.surface, border: `1px solid ${LINE}`, borderRadius: 14, display: "flex", overflowX: "auto" }}>
          {statItems.map((s, i) => (
            <div key={s.label} style={{ flex: "1 1 120px", minWidth: 110, padding: "14px 18px", borderLeft: i === 0 ? "none" : `1px solid ${LINE}` }}>
              <p style={{ fontFamily: FONT_HEADING, margin: 0, fontSize: 24, fontWeight: 700, color: s.fg }}>{s.value}</p>
              <p style={{ margin: "2px 0 0", fontSize: 12, color: SLATE, fontWeight: 500 }}>{s.label}</p>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 6, padding: "16px 24px 0", overflowX: "auto" }}>
          {["all", ...STATUS_OPTIONS].map((s) => {
            const active = statusTab === s;
            return (
              <button key={s} onClick={() => setStatusTab(s)}
                style={{ padding: "6px 13px", borderRadius: 999, border: `1px solid ${active ? COLORS.navy : LINE}`, background: active ? COLORS.navy : COLORS.surface, color: active ? "#fff" : SLATE, fontSize: 12.5, fontWeight: 600, whiteSpace: "nowrap", cursor: "pointer", transition: "all 0.15s" }}>
                {s === "all" ? "All" : s} <span style={{ opacity: 0.7 }}>({counts[s]})</span>
              </button>
            );
          })}
        </div>

        <div style={{ padding: 24, flex: 1 }}>
          {isLoading && <p style={{ fontSize: 13.5, color: SLATE }}>Loading…</p>}
          {!isLoading && filtered.length === 0 && (
            <div style={{ textAlign: "center", padding: "60px 20px" }}>
              <ClipboardList size={32} style={{ margin: "0 auto 10px", opacity: 0.4, color: "#A6AEBB" }} />
              <p style={{ fontSize: 13.5, color: SLATE }}>No bookings match this filter yet.</p>
            </div>
          )}
          {!isLoading && filtered.length > 0 && (
            <div className="dah-table-desktop" style={{ background: COLORS.surface, border: `1px solid ${LINE}`, borderRadius: 14, overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
                <thead>
                  <tr style={{ background: CANVAS, borderBottom: `1px solid ${LINE}` }}>
                    {["Patient", "Booking ID", "Mobile", "Status", "Doctor", ""].map((h) => (
                      <th key={h} style={{ textAlign: "left", padding: "11px 16px", fontSize: 12, fontWeight: 700, color: SLATE }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((a) => (
                    <tr key={a.id} onClick={() => setSelected(a)} style={{ borderBottom: `1px solid ${LINE}`, cursor: "pointer" }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = CANVAS)} onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
                      <td style={{ padding: "10px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <Avatar name={a.patient_name} size={32} />
                          <span style={{ color: INK, fontWeight: 600 }}>{a.patient_name}</span>
                          {phoneCounts[a.phone] > 1 && (
                            <span title="Returning patient" style={{ fontSize: 10, fontWeight: 700, color: BLUE, background: BLUE_BG, borderRadius: 999, padding: "1px 6px" }}>Repeat</span>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: "12px 16px", fontWeight: 700, color: COLORS.navy }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          {a.booking_code}
                          {a.is_follow_up && <FollowUpBadge />}
                        </div>
                      </td>
                      <td style={{ padding: "12px 16px", color: SLATE }}>{a.phone}</td>
                      <td style={{ padding: "12px 16px" }}><StatusBadge status={a.status} /></td>
                      <td style={{ padding: "12px 16px", color: SLATE }}>{a.assigned_doctor}</td>
                      <td style={{ padding: "12px 16px", textAlign: "right" }}><ChevronRight size={16} color="#A6AEBB" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!isLoading && filtered.length > 0 && (
            <div className="dah-cards-mobile" style={{ display: "none", flexDirection: "column", gap: 10 }}>
              {filtered.map((a) => (
                <div key={a.id} onClick={() => setSelected(a)} style={{ background: COLORS.surface, border: `1px solid ${LINE}`, borderRadius: 12, padding: 14, cursor: "pointer", display: "flex", gap: 12 }}>
                  <Avatar name={a.patient_name} size={38} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                      <span style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 700, color: COLORS.navy, fontSize: 13.5 }}>
                        {a.booking_code}
                        {a.is_follow_up && <FollowUpBadge />}
                      </span>
                      <StatusBadge status={a.status} />
                    </div>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: INK }}>{a.patient_name}</p>
                    <p style={{ margin: "2px 0 0", fontSize: 13, color: SLATE }}>{a.phone}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        </>
        )}

        {view === "calendar" && (
          <div style={{ padding: 24, flex: 1 }}>
            <div style={{ background: COLORS.surface, border: `1px solid ${LINE}`, borderRadius: 14, padding: 18, marginBottom: 18 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <button onClick={() => setCalendarMonth((c) => { const m = c.m === 0 ? 11 : c.m - 1; const y = c.m === 0 ? c.y - 1 : c.y; return { y, m }; })}
                  style={{ background: CANVAS, border: `1px solid ${LINE}`, borderRadius: 8, padding: "6px 10px", cursor: "pointer", color: COLORS.navy }}>‹</button>
                <p style={{ margin: 0, fontFamily: FONT_HEADING, fontSize: 16, fontWeight: 700, color: INK }}>
                  {new Date(calendarMonth.y, calendarMonth.m).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
                </p>
                <button onClick={() => setCalendarMonth((c) => { const m = c.m === 11 ? 0 : c.m + 1; const y = c.m === 11 ? c.y + 1 : c.y; return { y, m }; })}
                  style={{ background: CANVAS, border: `1px solid ${LINE}`, borderRadius: 8, padding: "6px 10px", cursor: "pointer", color: COLORS.navy }}>›</button>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6 }}>
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                  <div key={d} style={{ textAlign: "center", fontSize: 11, fontWeight: 700, color: SLATE, padding: "4px 0" }}>{d}</div>
                ))}
                {(() => {
                  const firstDay = new Date(calendarMonth.y, calendarMonth.m, 1).getDay();
                  const daysInMonth = new Date(calendarMonth.y, calendarMonth.m + 1, 0).getDate();
                  const cells = [];
                  for (let i = 0; i < firstDay; i++) cells.push(null);
                  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
                  return cells.map((d, i) => {
                    if (d === null) return <div key={`e${i}`} />;
                    const dateKey = `${calendarMonth.y}-${String(calendarMonth.m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
                    const dayBookings = (appointments ?? []).filter((a) => (a.date || a.created_at)?.slice(0, 10) === dateKey);
                    const isToday = new Date().toISOString().slice(0, 10) === dateKey;
                    const isSelected = calendarSelectedDate === dateKey;
                    return (
                      <button key={dateKey} onClick={() => setCalendarSelectedDate(isSelected ? null : dateKey)}
                        style={{
                          minHeight: 56, borderRadius: 9, border: isSelected ? `1.5px solid ${COLORS.teal}` : isToday ? `1.5px solid ${COLORS.navy}` : `1px solid ${LINE}`,
                          background: isSelected ? TEAL_BG : "#fff", cursor: "pointer", padding: 6, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4,
                        }}>
                        <span style={{ fontSize: 12, fontWeight: isToday ? 800 : 600, color: isToday ? COLORS.navy : INK }}>{d}</span>
                        {dayBookings.length > 0 && (
                          <span style={{ fontSize: 10, fontWeight: 700, color: COLORS.teal, background: TEAL_BG, borderRadius: 999, padding: "1px 6px" }}>{dayBookings.length}</span>
                        )}
                      </button>
                    );
                  });
                })()}
              </div>
            </div>

            {calendarSelectedDate && (
              <div style={{ background: COLORS.surface, border: `1px solid ${LINE}`, borderRadius: 14, padding: 18 }}>
                <p style={{ margin: "0 0 12px", fontSize: 13.5, fontWeight: 700, color: INK }}>
                  Bookings on {new Date(calendarSelectedDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                </p>
                {(appointments ?? []).filter((a) => (a.date || a.created_at)?.slice(0, 10) === calendarSelectedDate).length === 0 && (
                  <p style={{ fontSize: 12.5, color: SLATE }}>No bookings on this day.</p>
                )}
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {(appointments ?? []).filter((a) => (a.date || a.created_at)?.slice(0, 10) === calendarSelectedDate).map((a) => (
                    <button key={a.id} onClick={() => { setSelected(a); setView("bookings"); }}
                      style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 9, border: `1px solid ${LINE}`, background: CANVAS, cursor: "pointer", textAlign: "left" }}>
                      <Avatar name={a.patient_name} size={30} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: INK, display: "flex", alignItems: "center", gap: 6 }}>
                          {a.patient_name}
                          {a.is_follow_up && <FollowUpBadge />}
                        </p>
                        <p style={{ margin: 0, fontSize: 11.5, color: SLATE }}>{a.booking_code}</p>
                      </div>
                      <StatusBadge status={a.status} />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ═════════ ANALYTICS ═════════ */}
        {view === "analytics" && (
          <div style={{ padding: 24, flex: 1, maxWidth: 1180, width: "100%", boxSizing: "border-box" }}>
            <div style={{ marginBottom: 18 }}>
              <p style={{ margin: 0, fontSize: 13, color: SLATE }}>Booking volume, patient base and doctor activity across the platform.</p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 14, marginBottom: 16 }}>
              <KpiCard label="Total bookings" value={String(counts.all)} sub={`${counts.Pending} pending · ${counts["In Progress"]} in progress`}
                icon={<ClipboardList size={17} color={BLUE} />} accentBg={BLUE_BG} />
              <KpiCard label="Completion rate" value={`${completionRate}%`} sub={`${counts.Completed} completed · ${counts.Cancelled} cancelled`}
                icon={<CheckCircle2 size={17} color={GREEN} />} accentBg={GREEN_BG} />
              <KpiCard label="Unique patients" value={String(uniquePatients)} sub={`${repeatPatients} returning patient${repeatPatients === 1 ? "" : "s"}`}
                icon={<UserCheck size={17} color="#0F766E" />} accentBg={TEAL_BG} />
              <KpiCard label="Follow-up bookings" value={String(followUpCount)} sub="Scheduled from prescriptions"
                icon={<Clock size={17} color={AMBER} />} accentBg={AMBER_BG} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 16, marginBottom: 16 }} className="dah-two-col">
              <div style={{ ...cardSt, padding: 20 }}>
                <CardHeader title="Bookings trend" subtitle="New bookings per month, last 6 months" />
                <TrendChart data={bookingTrend} aLabel="Bookings" aColor={COLORS.navy} fmt={(n) => `${n} booking${n === 1 ? "" : "s"}`} />
              </div>

              <div style={{ ...cardSt, padding: 20, display: "flex", flexDirection: "column" }}>
                <CardHeader title="Status distribution" subtitle="All bookings by current status" />
                {(() => {
                  const total = counts.all || 1;
                  const segs = STATUS_OPTIONS.map((s) => ({ s, pct: (counts[s] / total) * 100, color: STATUS_STYLES[s].dot }));
                  let acc = 0;
                  const stops = segs.map((seg) => { const start = acc; acc += seg.pct; return `${seg.color} ${start}% ${acc}%`; }).join(", ");
                  return (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1, justifyContent: "center" }}>
                      <div style={{ width: 150, height: 150, borderRadius: "50%", background: counts.all ? `conic-gradient(${stops})` : LINE, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <div style={{ width: 100, height: 100, borderRadius: "50%", background: COLORS.surface, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                          <p style={{ margin: 0, fontFamily: FONT_HEADING, fontSize: 24, fontWeight: 700, color: INK }}>{counts.all}</p>
                          <p style={{ margin: 0, fontSize: 11, color: SLATE }}>bookings</p>
                        </div>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 7, marginTop: 18, width: "100%" }}>
                        {segs.map((seg) => (
                          <div key={seg.s} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5 }}>
                            <span style={{ width: 9, height: 9, borderRadius: "50%", background: seg.color, flexShrink: 0 }} />
                            <span style={{ color: SLATE, flex: 1 }}>{seg.s}</span>
                            <span style={{ color: INK, fontWeight: 700 }}>{counts[seg.s]}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 16 }} className="dah-two-col">
              <div style={{ ...cardSt, padding: 20 }}>
                <CardHeader title="Doctor performance" subtitle="Bookings assigned and completed per doctor" />
                {doctorStats.length === 0 && <EmptyState text="No approved doctors yet." />}
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {doctorStats.map((d) => (
                    <div key={d.name}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: INK }}>{d.name}</span>
                        <span style={{ fontSize: 12, color: SLATE }}>{d.completed} completed of {d.total}</span>
                      </div>
                      <div style={{ height: 8, borderRadius: 999, background: CANVAS, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${(d.total / maxDoctorBookings) * 100}%`, background: `linear-gradient(90deg, ${COLORS.navy}, ${COLORS.teal})`, borderRadius: 999 }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ ...cardSt, padding: 20 }}>
                <CardHeader title="Top services" subtitle="Most requested services" />
                {topServices.length === 0 && <EmptyState text="No bookings yet." />}
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {topServices.map(([name, count]) => (
                    <div key={name}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, gap: 10 }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: INK, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</span>
                        <span style={{ fontSize: 12, color: SLATE, flexShrink: 0 }}>{count}</span>
                      </div>
                      <div style={{ height: 8, borderRadius: 999, background: CANVAS, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${(count / maxServiceCount) * 100}%`, background: COLORS.teal, borderRadius: 999 }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ═════════ FINANCE ═════════ */}
        {view === "finance" && (
          <div style={{ padding: 24, flex: 1, maxWidth: 1180, width: "100%", boxSizing: "border-box" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 18 }}>
              <p style={{ margin: 0, fontSize: 13, color: SLATE }}>Revenue is taken from invoices. Add doctor payouts and expenses to see your net profit.</p>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <select value={financeMonth} onChange={(e) => setFinanceMonth(e.target.value)}
                  style={{ padding: "9px 10px", borderRadius: 9, border: `1px solid ${LINE}`, fontSize: 13, background: "#fff", fontWeight: 600, color: INK }}>
                  <option value="all">All time</option>
                  {financeMonthKeys.map((key) => <option key={key} value={key}>{monthLabel(key)}</option>)}
                </select>
                <button onClick={handleExportLedger} style={ghostBtnSt}><Download size={14} /> Export CSV</button>
              </div>
            </div>

            {/* KPIs */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 14, marginBottom: 16 }}>
              <KpiCard label="Revenue" value={inr(totalRevenue)} sub={`${periodInvoices.length} invoice${periodInvoices.length === 1 ? "" : "s"}`}
                icon={<IndianRupee size={17} color={GREEN} />} accentBg={GREEN_BG} />
              <KpiCard label="Doctor payouts" value={inr(totalPayouts)} sub={`${periodPayouts.length} payment${periodPayouts.length === 1 ? "" : "s"}`}
                icon={<Stethoscope size={17} color={BLUE} />} accentBg={BLUE_BG} />
              <KpiCard label="Operating expenses" value={inr(totalExpenses)} sub={`${periodExpenses.length} entr${periodExpenses.length === 1 ? "y" : "ies"}`}
                icon={<Wallet size={17} color={AMBER} />} accentBg={AMBER_BG} />
              <KpiCard
                label={netProfit >= 0 ? "Net profit" : "Net loss"}
                value={inr(Math.abs(netProfit))}
                sub={totalRevenue > 0 ? `${profitMargin.toFixed(0)}% margin` : "Revenue minus payouts and expenses"}
                icon={<TrendingUp size={17} color={netProfit >= 0 ? GREEN : ROSE} />}
                accentBg="#fff"
                valueColor={netProfit >= 0 ? GREEN : ROSE}
                bg={netProfit >= 0 ? GREEN_BG : ROSE_BG}
                border={netProfit >= 0 ? "#BFE3CE" : "#F0B8B3"}
              />
            </div>

            {/* Trend + cost breakdown */}
            <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 16, marginBottom: 16 }} className="dah-two-col">
              <div style={{ ...cardSt, padding: 20 }}>
                <CardHeader title="Revenue vs costs" subtitle="Last 6 months (payouts + expenses counted as costs)" />
                <TrendChart data={financeTrend} aLabel="Revenue" bLabel="Costs" aColor={COLORS.teal} bColor={COLORS.navy} fmt={inr} />
              </div>

              <div style={{ ...cardSt, padding: 20 }}>
                <CardHeader title="Cost breakdown" subtitle={`Total costs: ${inr(totalCosts)}`} />
                {costRows.length === 0 && <EmptyState text="No costs recorded for this period." />}
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {costRows.map((r) => (
                    <div key={r.label}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: INK }}>{r.label}</span>
                        <span style={{ fontSize: 12, color: SLATE }}>{inr(r.amount)} · {((r.amount / totalCosts) * 100).toFixed(0)}%</span>
                      </div>
                      <div style={{ height: 8, borderRadius: 999, background: CANVAS, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${(r.amount / totalCosts) * 100}%`, background: r.color, borderRadius: 999 }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Doctor payouts table */}
            <div style={{ ...cardSt, marginBottom: 16, overflow: "hidden" }}>
              <div style={{ padding: "18px 20px 0" }}>
                <CardHeader
                  title="Doctor payouts"
                  subtitle={`${periodPayouts.length} payment${periodPayouts.length === 1 ? "" : "s"} · ${inr(totalPayouts)} total`}
                  action={<button onClick={() => setShowPayoutModal(true)} style={primaryBtnSt}><Plus size={14} /> Add payout</button>}
                />
              </div>
              {periodPayouts.length === 0 ? <EmptyState text="No doctor payouts recorded for this period." /> : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 480 }}>
                    <thead>
                      <tr>
                        <th style={thSt}>Date</th>
                        <th style={thSt}>Doctor</th>
                        <th style={thSt}>Note</th>
                        <th style={{ ...thSt, textAlign: "right" }}>Amount</th>
                        <th style={{ ...thSt, width: 44 }} />
                      </tr>
                    </thead>
                    <tbody>
                      {periodPayouts.map((p) => (
                        <tr key={p.id}>
                          <td style={{ ...tdSt, color: SLATE, whiteSpace: "nowrap" }}>{fmtDate(p.payout_date)}</td>
                          <td style={{ ...tdSt, fontWeight: 600 }}>{doctorNameById(p.doctor_id)}</td>
                          <td style={{ ...tdSt, color: SLATE }}>{p.note || "—"}</td>
                          <td style={{ ...tdSt, textAlign: "right", fontWeight: 700 }}>{inr(Number(p.amount))}</td>
                          <td style={{ ...tdSt, textAlign: "right" }}>
                            <button title="Delete" onClick={() => { if (confirm("Delete this payout entry?")) deleteFinanceMutation.mutate({ table: "doctor_payouts", id: p.id }); }}
                              style={{ background: "none", border: "none", cursor: "pointer", color: "#A6AEBB", display: "flex", padding: 4 }}>
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Expenses table */}
            <div style={{ ...cardSt, overflow: "hidden" }}>
              <div style={{ padding: "18px 20px 0" }}>
                <CardHeader
                  title="Operating expenses"
                  subtitle={`${periodExpenses.length} entr${periodExpenses.length === 1 ? "y" : "ies"} · ${inr(totalExpenses)} total`}
                  action={<button onClick={() => setShowExpenseModal(true)} style={primaryBtnSt}><Plus size={14} /> Add expense</button>}
                />
              </div>
              {periodExpenses.length === 0 ? <EmptyState text="No expenses recorded for this period." /> : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 480 }}>
                    <thead>
                      <tr>
                        <th style={thSt}>Date</th>
                        <th style={thSt}>Category</th>
                        <th style={thSt}>Details</th>
                        <th style={{ ...thSt, textAlign: "right" }}>Amount</th>
                        <th style={{ ...thSt, width: 44 }} />
                      </tr>
                    </thead>
                    <tbody>
                      {periodExpenses.map((e) => (
                        <tr key={e.id}>
                          <td style={{ ...tdSt, color: SLATE, whiteSpace: "nowrap" }}>{fmtDate(e.expense_date)}</td>
                          <td style={{ ...tdSt, fontWeight: 600 }}>{e.category}</td>
                          <td style={{ ...tdSt, color: SLATE }}>{e.description || "—"}</td>
                          <td style={{ ...tdSt, textAlign: "right", fontWeight: 700 }}>{inr(Number(e.amount))}</td>
                          <td style={{ ...tdSt, textAlign: "right" }}>
                            <button title="Delete" onClick={() => { if (confirm("Delete this expense entry?")) deleteFinanceMutation.mutate({ table: "expenses", id: e.id }); }}
                              style={{ background: "none", border: "none", cursor: "pointer", color: "#A6AEBB", display: "flex", padding: 4 }}>
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {view === "doctors" && (
          <DoctorsAdminPanel
            doctors={doctors ?? []}
            focusId={focusDoctorId}
            onFocusHandled={() => setFocusDoctorId(null)}
            showToast={showToast}
          />
        )}
      </div>

      {/* ── Detail drawer ── */}
      {selected && (
        <>
          <div onClick={() => setSelected(null)} style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.35)", zIndex: 40 }} />
          <div style={{ position: "fixed", top: 0, right: 0, height: "100vh", width: "100%", maxWidth: 440, background: COLORS.surface, zIndex: 50, boxShadow: "-12px 0 40px rgba(15,23,42,0.14)", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "18px 22px", borderBottom: `1px solid ${LINE}`, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <Avatar name={selected.patient_name} size={44} />
                <div>
                  <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: INK, display: "flex", alignItems: "center", gap: 8 }}>
                    {selected.patient_name}
                    {selected.is_follow_up && <FollowUpBadge />}
                  </p>
                  <p style={{ margin: "2px 0 0", fontSize: 12.5, color: SLATE }}>{selected.booking_code}</p>
                </div>
              </div>
              <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#A6AEBB", padding: 4 }}><X size={20} /></button>
            </div>

            <div style={{ padding: 22, flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 22 }}>
              <div style={{ background: CANVAS, border: `1px solid ${LINE}`, borderRadius: 12, padding: 14, display: "flex", flexDirection: "column", gap: 9 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13.5, color: INK }}>
                  <Phone size={14} color={SLATE} /><a href={`tel:${selected.phone}`} style={{ color: INK, textDecoration: "none" }}>{selected.phone}</a>
                </div>
                {selected.address && (
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: 13.5, color: INK }}>
                    <MapPin size={14} color={SLATE} style={{ marginTop: 2 }} /><span>{selected.address}</span>
                  </div>
                )}
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13.5, color: INK }}>
                  <Calendar size={14} color={SLATE} /><span>{new Date(selected.created_at).toLocaleString("en-IN")}</span>
                </div>
                {selected.google_maps_link && (
                  <a href={selected.google_maps_link} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 600, color: COLORS.teal, textDecoration: "none" }}>
                    <MapPin size={13} /> Open location in Maps
                  </a>
                )}
              </div>

              {/* Follow-up: schedule a follow-up booking from this one's prescription date,
                  or show that it's already booked (prevents duplicate follow-up bookings). */}
              {selected.is_follow_up && (
                <div style={{ background: AMBER_BG, border: `1px solid #F0D9AE`, borderRadius: 12, padding: 12, display: "flex", alignItems: "center", gap: 8 }}>
                  <Clock size={14} color={AMBER} />
                  <p style={{ margin: 0, fontSize: 12.5, color: AMBER, fontWeight: 600 }}>
                    This booking is itself a follow-up
                    {(() => {
                      const parent = (appointments ?? []).find((a) => a.id === selected.parent_booking_id);
                      return parent ? <> of <button onClick={() => setSelected(parent)} style={{ background: "none", border: "none", padding: 0, color: AMBER, fontWeight: 700, textDecoration: "underline", cursor: "pointer" }}>{parent.booking_code}</button></> : null;
                    })()}
                  </p>
                </div>
              )}

              {existingPrescription?.follow_up && (
                <div>
                  <p style={sectionLabelSt}>Follow-up</p>
                  <div style={{ background: CANVAS, border: `1px solid ${LINE}`, borderRadius: 9, padding: "9px 12px", marginBottom: 8 }}>
                    <p style={{ margin: 0, fontSize: 11.5, color: SLATE, fontWeight: 600 }}>Doctor's note</p>
                    <p style={{ margin: "2px 0 0", fontSize: 13, color: INK }}>{existingPrescription.follow_up}</p>
                  </div>

                  {existingPrescription.follow_up_booking_id ? (
                    <button
                      onClick={() => {
                        const fu = (appointments ?? []).find((a) => a.id === existingPrescription.follow_up_booking_id);
                        if (fu) setSelected(fu);
                      }}
                      style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, width: "100%", padding: "11px", borderRadius: 9, border: `1.5px solid ${GREEN}`, background: GREEN_BG, color: GREEN, fontSize: 13.5, fontWeight: 700, cursor: "pointer" }}
                    >
                      <CheckCircle2 size={16} /> Follow-up already booked
                    </button>
                  ) : followUpPickerOpen ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      <input
                        type="date"
                        value={followUpDateValue}
                        onChange={(e) => setFollowUpDateValue(e.target.value)}
                        min={new Date().toISOString().slice(0, 10)}
                        style={{ width: "100%", padding: "9px 11px", borderRadius: 8, border: `1.5px solid ${AMBER}`, fontSize: 13.5, boxSizing: "border-box" }}
                        autoFocus
                      />
                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          onClick={() => { setFollowUpPickerOpen(false); setFollowUpDateValue(""); }}
                          style={{ flex: 1, padding: "10px", borderRadius: 9, border: `1px solid ${LINE}`, background: "#fff", color: SLATE, fontSize: 13, fontWeight: 700, cursor: "pointer" }}
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => followUpMutation.mutate(followUpDateValue)}
                          disabled={!followUpDateValue || followUpMutation.isPending}
                          style={{ flex: 2, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "10px", borderRadius: 9, border: "none", background: !followUpDateValue ? "#D7DCE3" : `linear-gradient(135deg, ${COLORS.navy}, ${COLORS.teal})`, color: "#fff", fontSize: 13, fontWeight: 700, cursor: !followUpDateValue ? "not-allowed" : "pointer", opacity: followUpMutation.isPending ? 0.7 : 1 }}
                        >
                          <Clock size={14} /> {followUpMutation.isPending ? "Scheduling…" : "Confirm follow-up"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setFollowUpPickerOpen(true)}
                      style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, width: "100%", padding: "11px", borderRadius: 9, border: `1.5px solid ${AMBER}`, background: AMBER_BG, color: AMBER, fontSize: 13.5, fontWeight: 700, cursor: "pointer" }}
                    >
                      <Clock size={16} /> Schedule follow-up
                    </button>
                  )}
                </div>
              )}

              {/* Patient history: other bookings from the same phone number */}
              {(() => {
                const previousVisits = (appointments ?? [])
                  .filter((a) => a.phone === selected.phone && a.id !== selected.id)
                  .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
                if (previousVisits.length === 0) return null;
                return (
                  <div style={{ background: BLUE_BG, border: `1px solid #C7D9FA`, borderRadius: 12, padding: 14 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                      <History size={14} color={BLUE} />
                      <p style={{ margin: 0, fontSize: 12.5, fontWeight: 700, color: BLUE }}>
                        Returning patient · {previousVisits.length} previous visit{previousVisits.length > 1 ? "s" : ""}
                      </p>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      {previousVisits.slice(0, 5).map((v) => (
                        <button key={v.id} onClick={() => setSelected(v)}
                          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "8px 10px", borderRadius: 8, border: "1px solid #C7D9FA", background: "#fff", cursor: "pointer", textAlign: "left" }}>
                          <div>
                            <p style={{ margin: 0, fontSize: 12.5, fontWeight: 700, color: COLORS.navy, display: "flex", alignItems: "center", gap: 6 }}>
                              {v.booking_code}
                              {v.is_follow_up && <FollowUpBadge />}
                            </p>
                            <p style={{ margin: 0, fontSize: 11, color: SLATE }}>{new Date(v.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                          </div>
                          <StatusBadge status={v.status} />
                        </button>
                      ))}
                      {previousVisits.length > 5 && (
                        <p style={{ margin: "2px 0 0", fontSize: 11.5, color: SLATE }}>+{previousVisits.length - 5} more visit(s)</p>
                      )}
                    </div>
                  </div>
                );
              })()}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <p style={sectionLabelSt}>Status</p>
                  <select value={selected.status} onChange={(e) => updateMutation.mutate({ id: selected.id, updates: { status: e.target.value } })}
                    style={{ width: "100%", padding: "9px 10px", borderRadius: 8, border: `1px solid ${LINE}`, fontSize: 13.5, background: "#fff" }}>
                    {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <p style={sectionLabelSt}>Assign doctor</p>
                  <select
                    value={selected.assigned_doctor}
                    onChange={(e) => {
                      const name = e.target.value;
                      const doc = approvedDoctors.find((d: any) => d.name === name);
                      const updates: Record<string, any> = { assigned_doctor: name, doctor_id: doc ? doc.id : null };
                      if (doc && selected.status === "Pending") updates.status = "Assigned";
                      if (!doc && selected.status === "Assigned") updates.status = "Pending";
                      updateMutation.mutate({ id: selected.id, updates });
                    }}
                    style={{ width: "100%", padding: "9px 10px", borderRadius: 8, border: `1px solid ${LINE}`, fontSize: 13.5, background: "#fff" }}>
                    <option value="Not Assigned">Not assigned</option>
                    {selected.assigned_doctor !== "Not Assigned" && !approvedDoctors.some((d: any) => d.name === selected.assigned_doctor) && (
                      <option value={selected.assigned_doctor}>{selected.assigned_doctor}</option>
                    )}
                    {approvedDoctors.map((d: any) => <option key={d.id} value={d.name}>{d.name}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <p style={sectionLabelSt}>Documents</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {existingPrescription?.status === "pending_review" && (
                    <button type="button" onClick={() => openReviewForm(selected, existingPrescription)} style={primaryBtnSt}>
                      <FileText size={16} /> Review and send prescription
                    </button>
                  )}
                  {existingPrescription?.pdf_url ? (
                    <button type="button" onClick={() => viewDoc("prescription")} disabled={openingDoc === "prescription"} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "11px", borderRadius: 9, border: `1.5px solid ${COLORS.teal}`, background: TEAL_BG, color: "#0F766E", fontSize: 13.5, fontWeight: 700, cursor: "pointer", boxSizing: "border-box", opacity: openingDoc === "prescription" ? 0.7 : 1 }}>
                      <Eye size={16} /> {openingDoc === "prescription" ? "Opening…" : "View prescription"}
                    </button>
                  ) : (
                    <button onClick={() => openPrescriptionForm(selected)} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "11px", borderRadius: 9, border: `1.5px solid ${LINE}`, background: "#fff", color: INK, fontSize: 13.5, fontWeight: 700, cursor: "pointer" }}>
                      <FileText size={16} color={COLORS.teal} /> Generate prescription
                    </button>
                  )}
                  {existingInvoice?.status === "pending_review" && (
                    <button type="button" onClick={() => openInvoiceReview(selected, existingInvoice)} style={primaryBtnSt}>
                      <Receipt size={16} /> Review and send invoice
                    </button>
                  )}
                  {existingInvoice?.pdf_url ? (
                    <button type="button" onClick={() => viewDoc("invoice")} disabled={openingDoc === "invoice"} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "11px", borderRadius: 9, border: `1.5px solid ${COLORS.navy}`, background: BLUE_BG, color: COLORS.navy, fontSize: 13.5, fontWeight: 700, cursor: "pointer", boxSizing: "border-box", opacity: openingDoc === "invoice" ? 0.7 : 1 }}>
                      <Eye size={16} /> {openingDoc === "invoice" ? "Opening…" : "View invoice"}
                    </button>
                  ) : (
                    <button onClick={() => openInvoiceForm(selected)} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "11px", borderRadius: 9, border: `1.5px solid ${LINE}`, background: "#fff", color: INK, fontSize: 13.5, fontWeight: 700, cursor: "pointer" }}>
                      <Receipt size={16} color={COLORS.navy} /> Generate invoice
                    </button>
                  )}
                </div>
              </div>

              <div>
                <p style={sectionLabelSt}>Activity</p>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  {timeline.map((t, i) => (
                    <div key={i} style={{ display: "flex", gap: 10, paddingBottom: i < timeline.length - 1 ? 14 : 0 }}>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                        <div style={{ width: 8, height: 8, borderRadius: "50%", background: t.done ? COLORS.teal : "#D7DCE3", marginTop: 3, flexShrink: 0 }} />
                        {i < timeline.length - 1 && <div style={{ width: 1, flex: 1, background: LINE, marginTop: 2 }} />}
                      </div>
                      <div style={{ paddingBottom: 4 }}>
                        <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: t.done ? INK : "#A6AEBB" }}>{t.label}</p>
                        {t.time && <p style={{ margin: "1px 0 0", fontSize: 11.5, color: SLATE }}>{new Date(t.time).toLocaleString("en-IN")}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ padding: 20, borderTop: `1px solid ${LINE}`, display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", gap: 10 }}>
                <a href={`https://wa.me/91${selected.phone}`} target="_blank" rel="noopener noreferrer" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 7, padding: "10px", borderRadius: 8, background: "#25D366", color: "#fff", fontSize: 13.5, fontWeight: 700, textDecoration: "none" }}>
                  <MessageCircle size={15} /> WhatsApp
                </a>
                <a href={`tel:${selected.phone}`} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 7, padding: "10px", borderRadius: 8, background: COLORS.navy, color: "#fff", fontSize: 13.5, fontWeight: 700, textDecoration: "none" }}>
                  <Phone size={15} /> Call
                </a>
              </div>
              <button onClick={() => { if (confirm(`Delete booking ${selected.booking_code}? This can't be undone.`)) deleteMutation.mutate(selected.id); }}
                style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, width: "100%", padding: "10px", borderRadius: 8, border: `1px solid #F0B8B3`, background: ROSE_BG, color: ROSE, fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                <Trash2 size={14} /> Delete booking
              </button>
            </div>
          </div>
        </>
      )}

      {/* ── Quick create modal ── */}
      {showQuickCreate && (
        <>
          <div onClick={() => setShowQuickCreate(false)} style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)", zIndex: 60 }} />
          <div style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: "92%", maxWidth: 440, background: COLORS.surface, borderRadius: 16, zIndex: 70, boxShadow: "0 24px 64px rgba(15,23,42,0.25)" }}>
            <div style={{ padding: "18px 22px", borderBottom: `1px solid ${LINE}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <p style={{ margin: 0, fontSize: 15.5, fontWeight: 700, color: INK, fontFamily: FONT_HEADING }}>New booking</p>
              <button onClick={() => setShowQuickCreate(false)} style={{ background: "none", border: "none", cursor: "pointer", color: SLATE }}><X size={20} /></button>
            </div>
            <div style={{ padding: 22, display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <p style={sectionLabelSt}>Patient name</p>
                <input value={quickCreateForm.patientName} onChange={(e) => setQuickCreateForm((f) => ({ ...f, patientName: e.target.value }))}
                  style={{ width: "100%", padding: "9px 11px", borderRadius: 8, border: `1px solid ${LINE}`, fontSize: 14, boxSizing: "border-box" }} />
              </div>
              <div>
                <p style={sectionLabelSt}>Phone</p>
                <input value={quickCreateForm.phone} onChange={(e) => setQuickCreateForm((f) => ({ ...f, phone: e.target.value }))}
                  style={{ width: "100%", padding: "9px 11px", borderRadius: 8, border: `1px solid ${LINE}`, fontSize: 14, boxSizing: "border-box" }} />
              </div>
              <div>
                <p style={sectionLabelSt}>Address</p>
                <input value={quickCreateForm.address} onChange={(e) => setQuickCreateForm((f) => ({ ...f, address: e.target.value }))}
                  style={{ width: "100%", padding: "9px 11px", borderRadius: 8, border: `1px solid ${LINE}`, fontSize: 14, boxSizing: "border-box" }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <p style={sectionLabelSt}>Service</p>
                  <input value={quickCreateForm.service} onChange={(e) => setQuickCreateForm((f) => ({ ...f, service: e.target.value }))}
                    style={{ width: "100%", padding: "9px 11px", borderRadius: 8, border: `1px solid ${LINE}`, fontSize: 14, boxSizing: "border-box" }} />
                </div>
                <div>
                  <p style={sectionLabelSt}>Date</p>
                  <input type="date" value={quickCreateForm.date} onChange={(e) => setQuickCreateForm((f) => ({ ...f, date: e.target.value }))}
                    style={{ width: "100%", padding: "9px 11px", borderRadius: 8, border: `1px solid ${LINE}`, fontSize: 14, boxSizing: "border-box" }} />
                </div>
              </div>
              <div>
                <p style={sectionLabelSt}>Google Maps link (optional)</p>
                <input value={quickCreateForm.googleMapsLink} onChange={(e) => setQuickCreateForm((f) => ({ ...f, googleMapsLink: e.target.value }))}
                  style={{ width: "100%", padding: "9px 11px", borderRadius: 8, border: `1px solid ${LINE}`, fontSize: 14, boxSizing: "border-box" }} />
              </div>
            </div>
            <div style={{ padding: 18, borderTop: `1px solid ${LINE}`, display: "flex", gap: 10 }}>
              <button onClick={() => setShowQuickCreate(false)} style={{ flex: 1, padding: "11px", borderRadius: 9, border: `1px solid ${LINE}`, background: "#fff", color: SLATE, fontSize: 13.5, fontWeight: 700, cursor: "pointer" }}>Cancel</button>
              <button onClick={handleQuickCreate} disabled={quickCreateSubmitting} style={{ flex: 2, padding: "11px", borderRadius: 9, border: "none", background: `linear-gradient(135deg, ${COLORS.navy}, ${COLORS.teal})`, color: "#fff", fontSize: 13.5, fontWeight: 700, cursor: "pointer", opacity: quickCreateSubmitting ? 0.7 : 1 }}>
                {quickCreateSubmitting ? "Creating…" : "Create booking"}
              </button>
            </div>
          </div>
        </>
      )}

      {/* ── Add doctor payout modal ── */}
      {showPayoutModal && (
        <Modal
          title="Add doctor payout"
          onClose={() => setShowPayoutModal(false)}
          footer={
            <>
              <button onClick={() => setShowPayoutModal(false)} style={{ ...ghostBtnSt, flex: 1, color: SLATE }}>Cancel</button>
              <button onClick={() => addPayoutMutation.mutate()} disabled={addPayoutMutation.isPending} style={{ ...primaryBtnSt, flex: 2, opacity: addPayoutMutation.isPending ? 0.7 : 1 }}>
                {addPayoutMutation.isPending ? "Saving…" : "Save payout"}
              </button>
            </>
          }
        >
          <Labeled label="Doctor">
            <select value={payoutForm.doctorId} onChange={(e) => setPayoutForm((f) => ({ ...f, doctorId: e.target.value }))} style={fieldSt}>
              <option value="">Select a doctor</option>
              {approvedDoctors.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </Labeled>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Labeled label="Amount (₹)">
              <input type="number" min="0" placeholder="0" value={payoutForm.amount} onChange={(e) => setPayoutForm((f) => ({ ...f, amount: e.target.value }))} style={fieldSt} />
            </Labeled>
            <Labeled label="Date">
              <input type="date" value={payoutForm.date} onChange={(e) => setPayoutForm((f) => ({ ...f, date: e.target.value }))} style={fieldSt} />
            </Labeled>
          </div>
          <Labeled label="Note (optional)">
            <input placeholder="e.g. booking ID or settlement period" value={payoutForm.note} onChange={(e) => setPayoutForm((f) => ({ ...f, note: e.target.value }))} style={fieldSt} />
          </Labeled>
        </Modal>
      )}

      {/* ── Add expense modal ── */}
      {showExpenseModal && (
        <Modal
          title="Add expense"
          onClose={() => setShowExpenseModal(false)}
          footer={
            <>
              <button onClick={() => setShowExpenseModal(false)} style={{ ...ghostBtnSt, flex: 1, color: SLATE }}>Cancel</button>
              <button onClick={() => addExpenseMutation.mutate()} disabled={addExpenseMutation.isPending} style={{ ...primaryBtnSt, flex: 2, opacity: addExpenseMutation.isPending ? 0.7 : 1 }}>
                {addExpenseMutation.isPending ? "Saving…" : "Save expense"}
              </button>
            </>
          }
        >
          <Labeled label="Category">
            <select value={expenseForm.category} onChange={(e) => setExpenseForm((f) => ({ ...f, category: e.target.value }))} style={fieldSt}>
              {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Labeled>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Labeled label="Amount (₹)">
              <input type="number" min="0" placeholder="0" value={expenseForm.amount} onChange={(e) => setExpenseForm((f) => ({ ...f, amount: e.target.value }))} style={fieldSt} />
            </Labeled>
            <Labeled label="Date">
              <input type="date" value={expenseForm.date} onChange={(e) => setExpenseForm((f) => ({ ...f, date: e.target.value }))} style={fieldSt} />
            </Labeled>
          </div>
          <Labeled label="Details (optional)">
            <input placeholder="e.g. Facebook ads, December" value={expenseForm.description} onChange={(e) => setExpenseForm((f) => ({ ...f, description: e.target.value }))} style={fieldSt} />
          </Labeled>
        </Modal>
      )}

      {showPrescriptionForm && prescriptionForm && (
        <PrescriptionModal form={prescriptionForm} setForm={setPrescriptionForm} onClose={() => setShowPrescriptionForm(false)} onGenerate={handleGeneratePrescription} submitting={prescriptionSubmitting}
          title={reviewId ? "Review Prescription" : "Generate Prescription"}
          submitLabel={reviewId ? "Approve & Send" : "Save for Review"} />
      )}
      {showInvoiceForm && invoiceForm && (
        <InvoiceModal form={invoiceForm} setForm={setInvoiceForm} onClose={() => setShowInvoiceForm(false)} onGenerate={handleGenerateInvoice} submitting={invoiceSubmitting}
          title={reviewInvoiceId ? "Review Invoice" : "Generate Invoice"}
          submitLabel={reviewInvoiceId ? "Approve & Send" : "Save for Review"} />
      )}

      {/* ── Toasts ── */}
      <div style={{ position: "fixed", top: 20, right: 20, zIndex: 200, display: "flex", flexDirection: "column", gap: 8, maxWidth: 320 }}>
        {toasts.map((t) => (
          <div key={t.id} style={{
            display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", borderRadius: 10,
            background: t.type === "success" ? "#0F3D2E" : "#4A1414", color: "#fff", fontSize: 13, fontWeight: 600,
            boxShadow: "0 10px 30px rgba(15,23,42,0.25)", animation: "dah-toast-in 0.2s ease-out",
          }}>
            {t.type === "success" ? <CheckCircle2 size={16} color={COLORS.teal} /> : <XCircle size={16} color="#F87171" />}
            {t.message}
          </div>
        ))}
      </div>

      <style>{`
        @media (max-width: 900px) {
          .dah-two-col { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 768px) {
          .dah-sidebar-desktop { display: none !important; }
          .dah-table-desktop { display: none !important; }
          .dah-cards-mobile { display: flex !important; }
          .dah-menu-mobile { display: flex !important; }
          .dah-collapse-desktop { display: none !important; }
        }
        @keyframes dah-toast-in {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default AdminCRM;
