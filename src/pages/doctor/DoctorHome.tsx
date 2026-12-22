import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  BadgeCheck, CalendarDays, CheckCircle2, ClipboardList, Eye, FileText, LayoutDashboard,
  LogOut, MapPin, Pencil, Phone, UserRound, Users,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { db, type DoctorRow } from "@/hooks/useDoctor";
import { openDocument } from "@/lib/documents";
import { loadDraft, saveDraft, clearDraft, clearAllDrafts } from "@/lib/formDraft";
import logo from "@/assets/doctor-home-logo.png";
import brandLogo from "@/assets/doctor-home-logo-cropped.png";
import type { Appointment } from "../admin/pdfShared";
import {
  PrescriptionModal, emptyPrescriptionForm, buildPrescriptionPdf,
  type PrescriptionForm,
} from "../admin/PrescriptionModal";

const OPEN = ["Assigned", "In Progress"];
const CLOSED = ["Completed", "Cancelled"];

const STATUS_STYLE: Record<string, { pill: string; dot: string }> = {
  Pending: { pill: "bg-amber-50 text-amber-700 ring-amber-200", dot: "bg-amber-500" },
  Assigned: { pill: "bg-blue-50 text-blue-700 ring-blue-200", dot: "bg-blue-500" },
  "In Progress": { pill: "bg-teal-50 text-teal-700 ring-teal-200", dot: "bg-teal-500" },
  Completed: { pill: "bg-emerald-50 text-emerald-700 ring-emerald-200", dot: "bg-emerald-500" },
  Cancelled: { pill: "bg-slate-100 text-slate-500 ring-slate-200", dot: "bg-slate-400" },
};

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

const when = (a: Appointment) =>
  new Date(a.date || a.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

const drName = (name: string) => (/^dr\.?\s/i.test(name.trim()) ? name.trim() : `Dr. ${name.trim()}`);

const today = () =>
  new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

const abtn =
  "inline-flex items-center justify-center gap-1.5 h-8 px-2.5 rounded-md text-[12px] font-semibold transition disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap";

function StatusBadge({ status }: { status: string }) {
  const s = STATUS_STYLE[status] ?? STATUS_STYLE.Pending;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-semibold ring-1 ring-inset ${s.pill}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {status}
    </span>
  );
}

function Actions({
  a, hasRx, canComplete, completing, onComplete, onRx, onViewRx,
}: {
  a: Appointment;
  hasRx: boolean;
  canComplete: boolean;
  completing: boolean;
  onComplete: () => void;
  onRx: () => void;
  onViewRx: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <a href={`tel:${a.phone}`} className={`${abtn} border border-slate-200 bg-white text-slate-700 hover:bg-slate-50`}>
        <Phone className="h-3.5 w-3.5 text-[#0A2558]" /> Call
      </a>
      {a.google_maps_link && (
        <a
          href={a.google_maps_link}
          target="_blank"
          rel="noopener noreferrer"
          className={`${abtn} border border-slate-200 bg-white text-slate-700 hover:bg-slate-50`}
        >
          <MapPin className="h-3.5 w-3.5 text-[#0A2558]" /> Maps
        </a>
      )}
      {hasRx ? (
        <button
          type="button"
          onClick={onViewRx}
          className={`${abtn} border border-teal-200 bg-teal-50 text-teal-700 hover:bg-teal-100`}
        >
          <Eye className="h-3.5 w-3.5" /> Prescription
        </button>
      ) : (
        a.status !== "Cancelled" && (
          <button type="button" onClick={onRx} className={`${abtn} border border-slate-200 bg-white text-slate-700 hover:bg-slate-50`}>
            <FileText className="h-3.5 w-3.5 text-teal-600" /> Prescription
          </button>
        )
      )}
      {canComplete && (
        <button
          type="button"
          onClick={onComplete}
          disabled={completing}
          className={`${abtn} bg-[#0A2558] text-white hover:bg-[#0d2f6e]`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" /> {completing ? "Saving…" : "Complete visit"}
        </button>
      )}
    </div>
  );
}

function MobileCard(props: {
  a: Appointment;
  hasRx: boolean;
  canComplete: boolean;
  completing: boolean;
  onComplete: () => void;
  onRx: () => void;
  onViewRx: () => void;
}) {
  const { a } = props;
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[15px] font-bold text-slate-900">{a.patient_name}</p>
          <p className="mt-0.5 text-[12px] font-semibold text-[#0A2558]">
            {a.booking_code}
            {a.is_follow_up && <span className="ml-2 rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">Follow-up</span>}
          </p>
        </div>
        <StatusBadge status={a.status} />
      </div>
      <div className="mt-3 space-y-1.5 text-[13px] text-slate-600">
        <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-slate-400" /> {a.phone}</p>
        {a.address && <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" /> {a.address}</p>}
        <p className="flex items-center gap-2 text-slate-500"><CalendarDays className="h-3.5 w-3.5 text-slate-400" /> {a.service ? `${a.service} · ` : ""}{when(a)}</p>
      </div>
      <div className="mt-3 border-t border-slate-100 pt-3">
        <Actions {...props} />
      </div>
    </div>
  );
}

export default function DoctorHome({ doctor, onLogout }: { doctor: DoctorRow; onLogout: () => void }) {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"present" | "past">("present");
  const [completing, setCompleting] = useState<string | null>(null);
  const [rxFor, setRxFor] = useState<Appointment | null>(null);
  const [rxForm, setRxForm] = useState<PrescriptionForm | null>(null);
  const [rxBusy, setRxBusy] = useState(false);

  useEffect(() => {
    if (rxFor && rxForm) saveDraft(`rx:${rxFor.id}:doctor`, rxForm);
  }, [rxFor, rxForm]);

  const logout = () => {
    clearAllDrafts();
    onLogout();
  };

  // RLS returns only the bookings the admin assigned to this doctor
  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ["doctor-appointments", doctor.id],
    queryFn: async () => {
      const { data, error } = await db
        .from("appointments")
        .select("*")
        .eq("doctor_id", doctor.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Appointment[];
    },
    refetchInterval: 30000, // new assignments appear without a refresh
  });

  const ids = appointments.map((a) => a.id);
  // Sirf ye pata karna hai ki kis booking ki prescription ban chuki hai (PDF link private hai)
  const { data: prescriptions = [] } = useQuery({
    queryKey: ["doctor-prescriptions", doctor.id, ids.join(",")],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("prescriptions")
        .select("booking_id, created_at")
        .in("booking_id", ids)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
    enabled: ids.length > 0,
  });
  const rxBookingIds = new Set<string>(prescriptions.map((p: any) => p.booking_id));

  const viewRx = async (a: Appointment) => {
    try {
      await openDocument("prescription", a.id);
    } catch (e: any) {
      toast.error(e?.message || "Could not open the prescription");
    }
  };

  const time = (a: Appointment) => new Date(a.date || a.created_at).getTime();
  const present = appointments.filter((a) => OPEN.includes(a.status)).sort((x, y) => time(x) - time(y));
  const past = appointments.filter((a) => CLOSED.includes(a.status)).sort((x, y) => time(y) - time(x));
  const completed = appointments.filter((a) => a.status === "Completed");
  const patientsSeen = new Set(completed.map((a) => a.phone)).size;

  const complete = async (a: Appointment) => {
    if (!confirm(`Mark the visit for ${a.patient_name} as completed?`)) return;
    setCompleting(a.id);
    const { error } = await db.rpc("doctor_complete_appointment", { p_appointment_id: a.id });
    setCompleting(null);
    if (error) {
      toast.error(error.message || "Could not complete this visit");
      return;
    }
    toast.success("Visit marked as completed");
    queryClient.invalidateQueries({ queryKey: ["doctor-appointments"] });
  };

  const openRx = (a: Appointment) => {
    setRxFor(a);
    setRxForm(loadDraft(`rx:${a.id}:doctor`, emptyPrescriptionForm(a, doctor)));
  };

  // PDF -> private storage -> prescriptions row (file path save hota hai, public link nahi) -> admin review (patient ko admin bhejega)
  const generateRx = async () => {
    if (!rxForm || !rxFor) return;
    setRxBusy(true);
    try {
      const logoDataUrl = await loadImageAsDataUrl(logo);
      const doc = buildPrescriptionPdf(rxForm, logoDataUrl);
      const pdfBlob = doc.output("blob");
      const fileName = `prescription-${rxFor.booking_code}-${Date.now()}.pdf`;
      const { error: uploadError } = await supabase.storage
        .from("prescriptions")
        .upload(fileName, pdfBlob, { contentType: "application/pdf", upsert: false });
      if (uploadError) throw uploadError;

      const { error: insertError } = await supabase.from("prescriptions").insert({
        booking_id: rxFor.id, patient_name: rxForm.patientName, age_sex: rxForm.ageSex,
        address: rxForm.address, prescription_date: rxForm.date,
        chief_complaints: rxForm.chiefComplaints, clinical_assessment: rxForm.clinicalAssessment,
        vitals: { rbs: rxForm.rbs, bp: rxForm.bp, pr: rxForm.pr, spo2: rxForm.spo2, temp: rxForm.temp },
        past_history: rxForm.pastHistory,
        examination: { cns: rxForm.cns, cvs: rxForm.cvs, rs: rxForm.rs, pa: rxForm.pa, others: rxForm.othersExam },
        medicines: rxForm.medicines.filter((m) => m.name.trim()),
        investigations: rxForm.investigations,
        advice: [...rxForm.adviceChecked, ...(rxForm.adviceCustom.trim() ? [rxForm.adviceCustom.trim()] : [])],
        follow_up: rxForm.followUp, pdf_url: fileName,
        doctor_name: rxForm.doctorName, doctor_qualification: rxForm.doctorQualification,
      } as any);
      if (insertError) throw insertError;

      toast.success("Prescription sent to admin for review");
      queryClient.invalidateQueries({ queryKey: ["doctor-prescriptions"] });
      clearDraft(`rx:${rxFor.id}:doctor`);
      setRxFor(null);
      setRxForm(null);
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to generate prescription: " + (err.message || "Unknown error"));
    } finally {
      setRxBusy(false);
    }
  };

  const list = tab === "present" ? present : past;
  const initial = (doctor.name || "D").trim().charAt(0).toUpperCase();
  const meta = [doctor.experience != null ? `${doctor.experience} yrs experience` : null, doctor.city, doctor.languages]
    .filter(Boolean)
    .join(" · ");

  const avatar = (size: string) =>
    doctor.image ? (
      <img src={doctor.image} alt="" className={`${size} rounded-full object-cover ring-2 ring-white`} />
    ) : (
      <div className={`${size} flex items-center justify-center rounded-full bg-[#0A2558] text-sm font-bold text-white`}>
        {initial}
      </div>
    );

  return (
    <div className="min-h-screen bg-[#F4F7FA] text-slate-800" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* ── Sidebar (desktop) ── */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-20 items-center border-b border-slate-100 px-5">
          <Link to="/" aria-label="Doctor At Home home">
            <img src={brandLogo} alt="Doctor At Home Bhopal" className="h-12 w-auto object-contain" />
          </Link>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Doctor menu">
          <p className="px-3 pb-1 pt-2 text-[10.5px] font-bold uppercase tracking-wider text-slate-400">Menu</p>
          <span className="flex items-center gap-3 rounded-lg bg-[#0A2558] px-3 py-2.5 text-[13.5px] font-semibold text-white">
            <LayoutDashboard className="h-4 w-4" /> Dashboard
          </span>
          <Link
            to="/doctor/profile"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-[#0A2558]"
          >
            <UserRound className="h-4 w-4" /> My Profile
          </Link>
        </nav>

        <div className="border-t border-slate-100 p-3">
          <div className="mb-2 flex items-center gap-3 rounded-lg bg-slate-50 p-3">
            {avatar("h-10 w-10")}
            <div className="min-w-0">
              <p className="truncate text-[13px] font-bold text-slate-900">{drName(doctor.name)}</p>
              <p className="truncate text-[11.5px] text-slate-500">{doctor.specialization}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="h-4 w-4" /> Log out
          </button>
        </div>
      </aside>

      {/* ── Top bar (mobile) ── */}
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
        <Link to="/" aria-label="Doctor At Home home" className="flex-shrink-0">
          <img src={brandLogo} alt="Doctor At Home Bhopal" className="h-11 w-auto object-contain" />
        </Link>
        <div className="flex items-center gap-1">
          <Link to="/doctor/profile" aria-label="My profile" className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-50">
            <UserRound className="h-5 w-5" />
          </Link>
          <button type="button" onClick={logout} aria-label="Log out" className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-600">
            <LogOut className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="lg:pl-64">
        <div className="mx-auto w-full max-w-[1080px] px-4 py-6 sm:px-6 lg:py-8">
          {/* Greeting */}
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-[1.5rem] font-extrabold tracking-tight text-[#0A2558]" style={{ fontFamily: "'Poppins', system-ui, sans-serif" }}>
                {greeting()}, {drName(doctor.name)}
              </h1>
              <p className="mt-1 flex items-center gap-1.5 text-[13px] text-slate-500">
                <CalendarDays className="h-3.5 w-3.5" /> {today()}
              </p>
            </div>
            <Link
              to="/doctor/profile"
              className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-semibold text-slate-700 transition hover:bg-slate-50 sm:inline-flex"
            >
              <Pencil className="h-3.5 w-3.5 text-teal-600" /> Edit profile
            </Link>
          </div>

          {/* Profile strip */}
          <div className="mt-5 flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
            {avatar("h-14 w-14")}
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 text-[15px] font-bold text-slate-900">
                {drName(doctor.name)}
                <BadgeCheck className="h-4.5 w-4.5 text-teal-500" />
                <span className="ml-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                  Verified
                </span>
              </p>
              <p className="text-[13px] text-slate-600">
                {doctor.specialization}
                {doctor.qualification ? ` · ${doctor.qualification}` : ""}
              </p>
              {meta && <p className="mt-0.5 truncate text-[12px] text-slate-400">{meta}</p>}
            </div>
          </div>

          {/* Stats */}
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { label: "Total appointments", value: appointments.length, icon: ClipboardList, chip: "bg-blue-50 text-blue-600" },
              { label: "Completed visits", value: completed.length, icon: CheckCircle2, chip: "bg-emerald-50 text-emerald-600" },
              { label: "Patients seen", value: patientsSeen, icon: Users, chip: "bg-violet-50 text-violet-600" },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
                <span className={`flex h-11 w-11 items-center justify-center rounded-lg ${s.chip}`}>
                  <s.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[1.6rem] font-extrabold leading-none text-[#0A2558]" style={{ fontFamily: "'Poppins', system-ui, sans-serif" }}>
                    {s.value}
                  </p>
                  <p className="mt-1 text-[12px] font-medium text-slate-500">{s.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Appointments */}
          <section className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 pt-3 sm:px-5">
              <div className="flex gap-6">
                {(
                  [
                    ["present", "Present", present.length],
                    ["past", "Past", past.length],
                  ] as const
                ).map(([key, label, count]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTab(key)}
                    className={`-mb-px border-b-2 pb-3 text-[13.5px] font-semibold transition ${
                      tab === key ? "border-[#0A2558] text-[#0A2558]" : "border-transparent text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    {label}{" "}
                    <span className={`ml-1 rounded-full px-2 py-0.5 text-[11px] ${tab === key ? "bg-[#0A2558] text-white" : "bg-slate-100 text-slate-500"}`}>
                      {count}
                    </span>
                  </button>
                ))}
              </div>
              <p className="hidden pb-3 text-[12px] text-slate-400 sm:block">Updates automatically</p>
            </div>

            {isLoading && <p className="px-5 py-8 text-sm text-slate-500">Loading…</p>}

            {!isLoading && list.length === 0 && (
              <div className="px-6 py-14 text-center">
                <ClipboardList className="mx-auto h-9 w-9 text-slate-300" />
                <p className="mx-auto mt-3 max-w-sm text-[14px] text-slate-500">
                  {tab === "present"
                    ? "No active appointments. When the admin assigns you a visit, it will appear here."
                    : "No past appointments yet."}
                </p>
              </div>
            )}

            {/* Desktop table */}
            {!isLoading && list.length > 0 && (
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3">Patient</th>
                      <th className="px-3 py-3">Booking</th>
                      <th className="px-3 py-3">Date</th>
                      <th className="px-3 py-3">Address</th>
                      <th className="px-3 py-3">Status</th>
                      <th className="px-5 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {list.map((a) => (
                      <tr key={a.id} className="align-top transition hover:bg-slate-50/60">
                        <td className="px-5 py-4">
                          <p className="text-[14px] font-bold text-slate-900">{a.patient_name}</p>
                          <p className="mt-0.5 text-[12.5px] text-slate-500">{a.phone}</p>
                        </td>
                        <td className="px-3 py-4">
                          <p className="text-[12.5px] font-semibold text-[#0A2558]">{a.booking_code}</p>
                          {a.is_follow_up && (
                            <span className="mt-1 inline-block rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">
                              Follow-up
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-[13px] text-slate-600">
                          {when(a)}
                          {a.service && <p className="mt-0.5 text-[12px] text-slate-400">{a.service}</p>}
                        </td>
                        <td className="max-w-[220px] px-3 py-4 text-[13px] text-slate-600">
                          <p className="line-clamp-2">{a.address || "—"}</p>
                        </td>
                        <td className="px-3 py-4">
                          <StatusBadge status={a.status} />
                        </td>
                        <td className="px-5 py-4">
                          <Actions
                            a={a}
                            hasRx={rxBookingIds.has(a.id)}
                            canComplete={tab === "present"}
                            completing={completing === a.id}
                            onComplete={() => complete(a)}
                            onRx={() => openRx(a)}
                            onViewRx={() => viewRx(a)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Mobile cards */}
            {!isLoading && list.length > 0 && (
              <div className="space-y-3 p-3 md:hidden">
                {list.map((a) => (
                  <MobileCard
                    key={a.id}
                    a={a}
                    hasRx={rxBookingIds.has(a.id)}
                    canComplete={tab === "present"}
                    completing={completing === a.id}
                    onComplete={() => complete(a)}
                    onRx={() => openRx(a)}
                    onViewRx={() => viewRx(a)}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      {rxFor && rxForm && (
        <PrescriptionModal
          form={rxForm}
          setForm={setRxForm}
          onClose={() => { setRxFor(null); setRxForm(null); }}
          onGenerate={generateRx}
          submitting={rxBusy}
        />
      )}
    </div>
  );
}