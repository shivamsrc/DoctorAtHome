import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";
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

// Wraps a step so the error message says exactly which step failed
const step = async <T,>(label: string, fn: () => Promise<T>): Promise<T> => {
  try {
    return await fn();
  } catch (e: any) {
    console.error(`[DoctorSetup] step failed: ${label}`, e);
    throw new Error(`${label}: ${e?.message || "failed"}`);
  }
};

export default function DoctorSetup() {
  const navigate = useNavigate();
  const { loading, session, doctor, reload } = useDoctor();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    specialization: "",
    qualification: "",
    experience: "",
    languages: "",
    city: "",
    bio: "",
  });
  const [files, setFiles] = useState<{ photo?: File; aadhaar?: File; degree?: File }>({});
  const [existing, setExisting] = useState<{ aadhaar_path?: string | null; degree_path?: string | null }>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const prefilled = useRef(false);

  // Rejected doctor re-opening the form: prefill what they sent before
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
          setForm((f) => ({ ...f, phone: data.phone ?? "" }));
          setExisting(data);
        }
      });
  }, [doctor]);

  if (loading) return <DoctorShell><p className="text-slate-500">Loading…</p></DoctorShell>;
  if (!session) return <Navigate to="/doctor/login" replace />;
  // Only brand-new doctors and rejected doctors use this form
  if (doctor && doctor.status !== "rejected") return <Navigate to="/doctor/dashboard" replace />;

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));
  const pick = (k: "photo" | "aadhaar" | "degree") => (e: React.ChangeEvent<HTMLInputElement>) =>
    setFiles((f) => ({ ...f, [k]: e.target.files?.[0] }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const phone = form.phone.replace(/\D/g, "");
    const exp = Number(form.experience);
    const fail = (m: string) => setError(m);

    if (form.name.trim().length < 3) return fail("Enter your full name.");
    if (phone.length !== 10) return fail("Enter a valid 10-digit mobile number.");
    if (!form.specialization.trim() || !form.qualification.trim() || !form.city.trim())
      return fail("Fill in specialization, qualification and city.");
    if (!Number.isFinite(exp) || exp < 0 || exp > 60) return fail("Enter your years of experience (0–60).");
    if (!files.photo && !doctor?.image) return fail("Upload your profile photo.");
    if (!files.aadhaar && !existing.aadhaar_path) return fail("Upload your Aadhaar.");
    if (!files.degree && !existing.degree_path) return fail("Upload your degree certificate.");
    const fileProblem =
      badFile(files.photo, IMG_TYPES, MAX_PHOTO, "Photo") ||
      badFile(files.aadhaar, DOC_TYPES, MAX_DOC, "Aadhaar") ||
      badFile(files.degree, DOC_TYPES, MAX_DOC, "Degree certificate");
    if (fileProblem) return fail(fileProblem);

    setBusy(true);
    try {
      // Make sure the login is still valid on the server (a stale session of a deleted user fails here)
      const { data: u, error: uErr } = await supabase.auth.getUser();
      if (uErr || !u?.user) {
        await supabase.auth.signOut();
        throw new Error("Your login has expired. Please log in again and retry.");
      }
      const uid = u.user.id;

      const upload = async (bucket: string, kind: string, f: File) => {
        const path = `${uid}/${kind}-${Date.now()}.${ext(f)}`;
        const { error } = await supabase.storage.from(bucket).upload(path, f, { contentType: f.type });
        if (error) throw error;
        return path;
      };

      let image = doctor?.image ?? null;
      if (files.photo) {
        const p = await step("Photo upload", () => upload("doctor-photos", "photo", files.photo!));
        image = supabase.storage.from("doctor-photos").getPublicUrl(p).data.publicUrl;
      }
      const aadhaar_path = files.aadhaar
        ? await step("Aadhaar upload", () => upload("doctor-documents", "aadhaar", files.aadhaar!))
        : existing.aadhaar_path;
      const degree_path = files.degree
        ? await step("Degree upload", () => upload("doctor-documents", "degree", files.degree!))
        : existing.degree_path;

      const fields = {
        name: form.name.trim(),
        specialization: form.specialization.trim(),
        qualification: form.qualification.trim(),
        experience: exp,
        languages: form.languages.trim() || null,
        city: form.city.trim(),
        bio: form.bio.trim() || null,
        image,
      };

      let doctorId = doctor?.id as string | undefined;
      if (doctor) {
        await step("Doctor profile update", async () => {
          const { error } = await db.from("doctors").update({ ...fields, status: "pending" }).eq("id", doctor.id);
          if (error) throw error;
        });
      } else {
        doctorId = await step("Doctor profile create", async () => {
          const { data, error } = await db
            .from("doctors")
            .insert({ ...fields, user_id: uid, status: "pending" })
            .select("id")
            .single();
          if (error) throw error;
          return data.id as string;
        });
      }

      await step("Private details save", async () => {
        const { error: pErr } = await db
          .from("doctor_private")
          .upsert({ doctor_id: doctorId, phone, aadhaar_path, degree_path }, { onConflict: "doctor_id" });
        if (pErr) throw pErr;
      });

      await reload();
      navigate("/doctor/dashboard");
    } catch (err: any) {
      setError(err.message || "Could not save your profile. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <DoctorShell wide>
      <h1
        className="text-[1.6rem] font-extrabold text-[#0A2558] tracking-tight"
        style={{ fontFamily: "'Poppins', system-ui, sans-serif" }}
      >
        {doctor ? "Update and resubmit" : "Complete your profile"}
      </h1>
      <p className="mt-1.5 text-[14.5px] text-slate-500 leading-relaxed">
        Our team verifies every doctor before patients can be assigned. Your Aadhaar and degree are private and only
        our admin team can see them.
      </p>

      <form onSubmit={submit} className="mt-7 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Full name">
            <input className={inputCls} value={form.name} onChange={set("name")} placeholder="Dr. Full Name" />
          </Field>
          <Field label="Mobile number">
            <input className={inputCls} inputMode="numeric" maxLength={10} value={form.phone} onChange={set("phone")} placeholder="98XXXXXXXX" />
          </Field>
          <Field label="Specialization">
            <input className={inputCls} value={form.specialization} onChange={set("specialization")} placeholder="General Physician" />
          </Field>
          <Field label="Qualification">
            <input className={inputCls} value={form.qualification} onChange={set("qualification")} placeholder="MBBS, MD" />
          </Field>
          <Field label="Experience (years)">
            <input className={inputCls} type="number" min={0} max={60} value={form.experience} onChange={set("experience")} />
          </Field>
          <Field label="City">
            <input className={inputCls} value={form.city} onChange={set("city")} placeholder="Bhopal" />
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

        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
          <Field label="Profile photo (JPG, PNG or WebP, up to 2 MB)">
            <input type="file" accept={IMG_TYPES.join(",")} onChange={pick("photo")} className={fileCls} />
            {doctor?.image && !files.photo && <span className="mt-1 block text-xs text-slate-400">Already uploaded. Choose a file only to replace it.</span>}
          </Field>
          <Field label="Aadhaar (image or PDF, up to 5 MB)">
            <input type="file" accept={DOC_TYPES.join(",")} onChange={pick("aadhaar")} className={fileCls} />
            {existing.aadhaar_path && !files.aadhaar && <span className="mt-1 block text-xs text-slate-400">Already uploaded. Choose a file only to replace it.</span>}
          </Field>
          <Field label="Degree certificate (image or PDF, up to 5 MB)">
            <input type="file" accept={DOC_TYPES.join(",")} onChange={pick("degree")} className={fileCls} />
            {existing.degree_path && !files.degree && <span className="mt-1 block text-xs text-slate-400">Already uploaded. Choose a file only to replace it.</span>}
          </Field>
        </div>

        {error && (
          <p role="alert" className="flex items-start gap-2 text-[13px] text-red-600">
            <AlertCircle className="h-4 w-4 mt-px flex-shrink-0" /> {error}
          </p>
        )}

        <button type="submit" disabled={busy} className={primaryBtn} style={primaryStyle}>
          {busy ? "Uploading…" : doctor ? "Resubmit for verification" : "Submit for verification"}
        </button>
      </form>
    </DoctorShell>
  );
}