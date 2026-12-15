import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import logo from "@/assets/doctor-home-logo.png";

export const inputCls =
  "w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-[15px] text-slate-900 placeholder:text-slate-400 outline-none transition focus:bg-white focus:border-[#14B8A6] focus:ring-4 focus:ring-[#14B8A6]/15";

export const fileCls =
  "block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#0A2558] file:px-3.5 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:brightness-110";

export const primaryBtn =
  "w-full h-12 rounded-xl text-[15px] font-bold text-white inline-flex items-center justify-center gap-2 transition hover:brightness-105 active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#14B8A6]/30";

export const primaryStyle = {
  background: "linear-gradient(135deg, #0EA5E9 0%, #14B8A6 100%)",
  boxShadow: "0 10px 24px rgba(14,165,233,0.30)",
};

export const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="block">
    <span className="block text-[13px] font-semibold text-slate-700 mb-1.5">{label}</span>
    {children}
  </label>
);

export default function DoctorShell({
  children,
  onLogout,
  wide = false,
}: {
  children: ReactNode;
  onLogout?: () => void;
  wide?: boolean;
}) {
  return (
    <div
      className="min-h-screen px-4 py-8"
      style={{
        fontFamily: "'Inter', system-ui, sans-serif",
        background:
          "radial-gradient(1100px 560px at 8% -8%, rgba(20,184,166,0.16), transparent 60%), radial-gradient(900px 520px at 100% 108%, rgba(14,165,233,0.14), transparent 60%), #F3F7FB",
      }}
    >
      <div className={`mx-auto w-full ${wide ? "max-w-[720px]" : "max-w-[440px]"}`}>
        <div className="flex items-center justify-between mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 rounded-2xl bg-white pl-2 pr-4 py-1.5 shadow"
          >
            <img src={logo} alt="" className="h-9 w-9 object-contain" />
            <span className="font-extrabold text-[#0A2558] text-[15px] tracking-tight">
              DoctorAtHome
            </span>
          </Link>
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="text-sm font-semibold text-slate-500 hover:text-[#0A2558]"
            >
              Log out
            </button>
          )}
        </div>
        <div className="bg-white rounded-[24px] shadow-[0_20px_60px_rgba(10,37,88,0.12)] p-6 sm:p-8">
          {children}
        </div>
      </div>
    </div>
  );
}