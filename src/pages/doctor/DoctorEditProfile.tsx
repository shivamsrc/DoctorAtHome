import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowLeft, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { db, useDoctor } from "@/hooks/useDoctor";
import DoctorShell, { Field, fileCls, inputCls, primaryBtn, primaryStyle } from "@/components/doctor/DoctorShell";

const IMG_TYPES = ["image/jpeg", "image/png", "image/webp"];
const DOC_TYPES = [...IMG_TYPES, "application/pdf"];
const MAX_PHOTO = 2 * 1024 * 1024;
const MAX_DOC = 5 * 1024 * 1024;

const ext = (f: File) => (f.name.split(".").pop() || "bin").toLowerCase();

const badFile = (f: File | undefined, types: string[], max: number, label: string) => {
  if (!f) return null;
  if (!types.includes(f.type)) return `${label}: use a JPG, PNG${types.includes("application/pdf") ? " or PDF" : " or WebP"} file.`;
  if (f.size > max) return `${label}: file is too large (max ${Math.round(max / 1048576)} MB).`;
  return null;
};

export default function DoctorEditProfile() {
  const navigate = useNavigate();
  const { loading, session, doctor, reload } = useDoctor();

  const [form, setForm] = useState({
    name: "",
    specialization: "",
    qualification: "",
    experience: "",
    phone: "",
    languages: "",
    city: "",
    bio: "",
  });
  const [files, setFiles] = useState<{ photo?: File; aadhaar?: File; degree?: File }>({});
  const [priv, setPriv] = useState<{ phone?: string | null; aadhaar_path?: string | null; degree_path?: string | null }>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const prefilled = useRef(false);

  // Prefill once with what is saved now
  useEffect(() => {
    if (!doctor || prefilled.current) return;
    prefilled.current = true;
    setForm((f) => ({
      ...f,
      name: doctor.name,
      specialization: doctor.specialization,
      qualification: doctor.qualification ?? "",
      experience: String(doctor.experience),
      languages: doctor.languages ?? "",
      city: doctor.city ?? "",
      bio: doctor.bio ?? "",
    }));
    db.from("doctor_private")
      .select("*")
      .eq("doctor_id", doctor.id)
      .maybeSingle()
      .then(({ data }: any) => {
        if (data) {
          setPriv(data);
          setForm((f) => ({ ...f, phone: data.phone ?? "" }));
        }
      });
  }, [doctor]);

  if (loading) return <DoctorShell><p className="text-slate-500">Loading…</p></DoctorShell>;
  if (!session) return <Navigate to="/login" replace />;
  if (!doctor) return <Navigate to="/doctor/setup" replace />;
  // Only verified doctors edit here. Others use the verification screens.
  if (doctor.status !== "approved") return <Navigate to="/doctor/dashboard" replace />;

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));
  const pick = (k: "photo" | "aadhaar" | "degree") => (e: React.ChangeEvent<HTMLInputElement>) =>
    setFiles((f) => ({ ...f, [k]: e.target.files?.[0] }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const fail = (m: string) => setError(m);

    const name = form.name.trim();
    const specialization = form.specialization.trim();
    const qualification = form.qualification.trim();
    const phone = form.phone.replace(/\D/g, "");
    const exp = Number(form.experience);

    if (name.length < 3) return fail("Enter your full name.");
    if (phone.length !== 10) return fail("Enter a valid 10-digit mobile number.");
    if (!specialization || !qualification || !form.city.trim())
      return fail("Fill in specialization, qualification and city.");
    if (!Number.isFinite(exp) || exp < 0 || exp > 60) return fail("Enter your years of experience (0–60).");
    const fileProblem =
      badFile(files.photo, IMG_TYPES, MAX_PHOTO, "Photo") ||
      badFile(files.aadhaar, DOC_TYPES, MAX_DOC, "Aadhaar") ||
      badFile(files.degree, DOC_TYPES, MAX_DOC, "Degree certificate");
    if (fileProblem) return fail(fileProblem);

    // These need the admin to verify again
    const needsVerification =
      name !== doctor.name ||
      specialization !== doctor.specialization ||
      qualification !== (doctor.qualification ?? "") ||
      exp !== doctor.experience ||
      !!files.aadhaar ||
      !!files.degree;

    if (
      needsVerification &&
      !confirm(
        "You changed details that need verification (name, specialization, qualification, experience or documents).\n\n" +
          "Our team will verify them again, and your dashboard stays closed until you are approved.\n\nContinue?"
      )
    )
      return;

    setBusy(true);
    try {
      const uid = session.user.id;
      const upload = async (bucket: string, kind: string, f: File) => {
        const path = `${uid}/${kind}-${Date.now()}.${ext(f)}`;
        const { error } = await supabase.storage.from(bucket).upload(path, f, { contentType: f.type });
        if (error) throw error;
        return path;
      };

      // Only send what actually changed, so nothing resets verification by accident
      const fields: Record<string, any> = {
        languages: form.languages.trim() || null,
        city: form.city.trim(),
        bio: form.bio.trim() || null,
      };
      if (name !== doctor.name) fields.name = name;
      if (specialization !== doctor.specialization) fields.specialization = specialization;
      if (qualification !== (doctor.qualification ?? "")) fields.qualification = qualification;
      if (exp !== doctor.experience) fields.experience = exp;
      if (files.photo) {
        const p = await upload("doctor-photos", "photo", files.photo);
        fields.image = supabase.storage.from("doctor-photos").getPublicUrl(p).data.publicUrl;
      }

      const { error: dErr } = await db.from("doctors").update(fields).eq("id", doctor.id);
      if (dErr) throw dErr;

      const privateFields: Record<string, any> = {};
      if (phone !== (priv.phone ?? "")) privateFields.phone = phone;
      if (files.aadhaar) privateFields.aadhaar_path = await upload("doctor-documents", "aadhaar", files.aadhaar);
      if (files.degree) privateFields.degree_path = await upload("doctor-documents", "degree", files.degree);
      if (Object.keys(privateFields).length) {
        const { error: pErr } = await db.from("doctor_private").update(privateFields).eq("doctor_id", doctor.id);
        if (pErr) throw pErr;
      }

      await reload();
      toast.success(needsVerification ? "Saved. Sent for verification." : "Profile updated");
      navigate("/doctor/dashboard");
    } catch (err: any) {
      setError(err.message || "Could not save your profile. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <DoctorShell wide>
      <Link
        to="/doctor/dashboard"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-[#0A2558]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to dashboard
      </Link>

      <h1
        className="mt-5 text-[1.6rem] font-extrabold text-[#0A2558] tracking-tight"
        style={{ fontFamily: "'Poppins', system-ui, sans-serif" }}
      >
        Edit profile
      </h1>

      <p className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-[13px] leading-relaxed text-amber-800">
        <ShieldAlert className="mt-0.5 h-4 w-4 flex-shrink-0" />
        Changing your name, specialization, qualification, experience, Aadhaar or degree needs verification again, and
        your dashboard stays closed until our team approves. Photo, phone, languages, city and bio save right away.
      </p>

      <form onSubmit={submit} className="mt-7 space-y-5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Needs verification if changed</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Full name">
            <input className={inputCls} value={form.name} onChange={set("name")} />
          </Field>
          <Field label="Specialization">
            <input className={inputCls} value={form.specialization} onChange={set("specialization")} />
          </Field>
          <Field label="Qualification">
            <input className={inputCls} value={form.qualification} onChange={set("qualification")} />
          </Field>
          <Field label="Experience (years)">
            <input className={inputCls} type="number" min={0} max={60} value={form.experience} onChange={set("experience")} />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
          <Field label="Replace Aadhaar (optional, image or PDF, up to 5 MB)">
            <input type="file" accept={DOC_TYPES.join(",")} onChange={pick("aadhaar")} className={fileCls} />
          </Field>
          <Field label="Replace degree certificate (optional, image or PDF, up to 5 MB)">
            <input type="file" accept={DOC_TYPES.join(",")} onChange={pick("degree")} className={fileCls} />
          </Field>
        </div>

        <p className="pt-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">Saves right away</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Mobile number">
            <input className={inputCls} inputMode="numeric" maxLength={10} value={form.phone} onChange={set("phone")} />
          </Field>
          <Field label="City">
            <input className={inputCls} value={form.city} onChange={set("city")} />
          </Field>
        </div>
        <Field label="Languages you speak">
          <input className={inputCls} value={form.languages} onChange={set("languages")} placeholder="Hindi, English" />
        </Field>
        <Field label="Short bio (optional)">
          <textarea
            className={`${inputCls} h-24 py-2.5 resize-none`}
            value={form.bio}
            onChange={set("bio")}
            placeholder="A line or two about your practice."
          />
        </Field>
        <Field label="Replace profile photo (optional, JPG, PNG or WebP, up to 2 MB)">
          <input type="file" accept={IMG_TYPES.join(",")} onChange={pick("photo")} className={fileCls} />
        </Field>

        {error && (
          <p role="alert" className="flex items-start gap-2 text-[13px] text-red-600">
            <AlertCircle className="h-4 w-4 mt-px flex-shrink-0" /> {error}
          </p>
        )}

        <button type="submit" disabled={busy} className={primaryBtn} style={primaryStyle}>
          {busy ? "Saving…" : "Save changes"}
        </button>
      </form>
    </DoctorShell>
  );
}