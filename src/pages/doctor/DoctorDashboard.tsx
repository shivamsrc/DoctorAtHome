import { Link, Navigate, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useDoctor } from "@/hooks/useDoctor";
import DoctorShell, { primaryBtn, primaryStyle } from "@/components/doctor/DoctorShell";
import DoctorHome from "./DoctorHome";

const Heading = ({ children }: { children: React.ReactNode }) => (
  <h1
    className="text-[1.5rem] font-extrabold text-[#0A2558] tracking-tight"
    style={{ fontFamily: "'Poppins', system-ui, sans-serif" }}
  >
    {children}
  </h1>
);

export default function DoctorDashboard() {
  const navigate = useNavigate();
  const { loading, session, doctor } = useDoctor();

  const logout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  if (loading) {
    return (
      <DoctorShell>
        <p className="text-slate-500">Loading…</p>
      </DoctorShell>
    );
  }
  if (!session) return <Navigate to="/login" replace />;
  if (!doctor) return <Navigate to="/doctor/setup" replace />;

  // Verified doctors get the full dashboard
  if (doctor.status === "approved") return <DoctorHome doctor={doctor} onLogout={logout} />;

  return (
    <DoctorShell onLogout={logout}>
      {doctor.status === "pending" && (
        <>
          <Heading>Verification in progress</Heading>
          <p className="mt-2 text-[14.5px] leading-relaxed text-slate-500">
            Thanks, {doctor.name}. Our team is checking your documents. You'll get access to your dashboard as soon as
            you're approved. Check back here later.
          </p>
        </>
      )}

      {doctor.status === "rejected" && (
        <>
          <Heading>We couldn't verify your profile</Heading>
          {doctor.rejection_reason && (
            <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-[14px] text-red-700">{doctor.rejection_reason}</p>
          )}
          <p className="mt-3 text-[14.5px] leading-relaxed text-slate-500">
            Fix the details or documents and send them again for review.
          </p>
          <Link to="/doctor/setup" className={`${primaryBtn} mt-6`} style={primaryStyle}>
            Update and resubmit
          </Link>
        </>
      )}

      {doctor.status === "suspended" && (
        <>
          <Heading>Account suspended</Heading>
          <p className="mt-2 text-[14.5px] leading-relaxed text-slate-500">
            Your account is currently suspended. Please contact the DoctorAtHome team to resolve this.
          </p>
        </>
      )}
    </DoctorShell>
  );
}