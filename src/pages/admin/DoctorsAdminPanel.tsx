import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Stethoscope, Plus, Trash2, X, FileText, Download, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { COLORS, FONT_HEADING } from "./pdfShared";

const INK = "#10192B";
const SLATE = "#5B6472";
const CANVAS = "#F5F7FA";
const LINE = "#E3E7ED";
const AMBER = "#C77D0A";
const AMBER_BG = "#FDF6E9";
const ROSE = "#C4433B";
const ROSE_BG = "#FBEEED";
const GREEN = "#1E8E5A";
const GREEN_BG = "#EAF7EF";
const TEAL_BG = "#EAF9F6";

// Categories an admin can pick for the public /doctors page
const WEBSITE_CATEGORIES = ["Advisory Board", "Chief Consultant", "Medical Coordinator", "Nursing Coordinator"];

const STATUS: Record<string, { label: string; bg: string; fg: string }> = {
  pending: { label: "Pending", bg: AMBER_BG, fg: AMBER },
  approved: { label: "Approved", bg: GREEN_BG, fg: GREEN },
  rejected: { label: "Rejected", bg: ROSE_BG, fg: ROSE },
  suspended: { label: "Suspended", bg: "#F1F3F6", fg: SLATE },
};
const ORDER: Record<string, number> = { pending: 0, rejected: 1, suspended: 2, approved: 3 };

const Badge = ({ status }: { status: string }) => {
  const s = STATUS[status] ?? STATUS.approved;
  return (
    <span style={{ padding: "3px 10px", borderRadius: 999, background: s.bg, color: s.fg, fontSize: 12, fontWeight: 700, whiteSpace: "nowrap" }}>
      {s.label}
    </span>
  );
};

const Info = ({ label, value }: { label: string; value?: string | number | null }) => (
  <div>
    <p style={{ margin: 0, fontSize: 11.5, color: SLATE, fontWeight: 600 }}>{label}</p>
    <p style={{ margin: "2px 0 0", fontSize: 13.5, color: INK, wordBreak: "break-word" }}>{value || "—"}</p>
  </div>
);

const DocLink = ({ label, url }: { label: string; url?: string }) =>
  url ? (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "11px", borderRadius: 9, border: `1.5px solid ${COLORS.teal}`, background: TEAL_BG, color: "#0F766E", fontSize: 13.5, fontWeight: 700, textDecoration: "none" }}
    >
      <FileText size={15} /> View {label}
    </a>
  ) : (
    <div style={{ padding: "11px", borderRadius: 9, border: `1px dashed ${LINE}`, color: SLATE, fontSize: 13, textAlign: "center" }}>
      {label}: not uploaded
    </div>
  );

const inputSt: React.CSSProperties = { padding: "9px 12px", borderRadius: 8, border: `1px solid ${LINE}`, fontSize: 13.5 };

type Props = {
  doctors: any[];
  focusId: string | null;
  onFocusHandled: () => void;
  showToast: (message: string, type?: "success" | "error") => void;
};

export default function DoctorsAdminPanel({ doctors, focusId, onFocusHandled, showToast }: Props) {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["doctors-list"] });

  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [specialization, setSpecialization] = useState("");

  const [openId, setOpenId] = useState<string | null>(null);
  const [priv, setPriv] = useState<any>(null);
  const [docUrls, setDocUrls] = useState<{ aadhaar?: string; degree?: string }>({});
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const open = doctors.find((d) => d.id === openId) ?? null;
  const statusOf = (d: any) => d.status ?? "approved";

  // Bell notification click -> open that doctor
  useEffect(() => {
    if (focusId) {
      setOpenId(focusId);
      onFocusHandled();
    }
  }, [focusId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Load private details + short-lived links for the documents (admin only)
  useEffect(() => {
    setRejectOpen(false);
    setReason("");
    if (!openId) {
      setPriv(null);
      setDocUrls({});
      return;
    }
    let cancelled = false;
    (async () => {
      setLoadingDetail(true);
      const { data } = await (supabase as any).from("doctor_private").select("*").eq("doctor_id", openId).maybeSingle();
      const urls: { aadhaar?: string; degree?: string } = {};
      if (data?.aadhaar_path) {
        const r = await supabase.storage.from("doctor-documents").createSignedUrl(data.aadhaar_path, 600);
        urls.aadhaar = r.data?.signedUrl;
      }
      if (data?.degree_path) {
        const r = await supabase.storage.from("doctor-documents").createSignedUrl(data.degree_path, 600);
        urls.degree = r.data?.signedUrl;
      }
      if (!cancelled) {
        setPriv(data ?? null);
        setDocUrls(urls);
        setLoadingDetail(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [openId]);

  const addDoctor = useMutation({
    mutationFn: async (doc: { name: string; mobile: string; specialization: string }) => {
      const { error } = await supabase.from("doctors").insert([doc]);
      if (error) throw error;
    },
    onSuccess: () => {
      refresh();
      setName("");
      setMobile("");
      setSpecialization("");
    },
  });

  const deleteDoctor = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("doctors").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: refresh,
  });

  // approve_doctor / reject_doctor / suspend_doctor are the Step 1 SQL functions
  const run = async (fn: string, args: Record<string, any>, okMsg: string) => {
    setBusy(true);
    const { error } = await (supabase as any).rpc(fn, args);
    setBusy(false);
    if (error) {
      showToast(error.message || "Action failed", "error");
      return;
    }
    showToast(okMsg, "success");
    refresh();
    setOpenId(null);
  };

  // Choose which category (or hidden) a doctor appears under on the public /doctors page
  const setWebsiteCategory = async (doctorId: string, category: string | null) => {
    setBusy(true);
    const { error } = await (supabase as any).rpc("set_doctor_website_category", {
      p_doctor_id: doctorId,
      p_category: category,
    });
    setBusy(false);
    if (error) {
      showToast(error.message || "Could not update website visibility", "error");
      return;
    }
    showToast(category ? `Shown on website as ${category}` : "Hidden from website", "success");
    refresh();
    queryClient.invalidateQueries({ queryKey: ["doctors"] });
  };

  // Photo download, taaki admin background badal sake
  const downloadPhoto = async (d: any) => {
    try {
      const res = await fetch(d.image);
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const ext = blob.type.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
      a.download = `${String(d.name).trim().replace(/[^a-z0-9]+/gi, "-")}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      showToast("Could not download the photo", "error");
    }
  };

  // Nayi photo upload (sirf admin)
  const changePhoto = async (doctorId: string, file: File) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      showToast("Use a JPG, PNG or WebP photo", "error");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast("Photo is too large (max 2 MB)", "error");
      return;
    }
    setBusy(true);
    try {
      const ext = file.type.split("/")[1].replace("jpeg", "jpg");
      const path = `${doctorId}/photo-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("doctor-photos").upload(path, file, { contentType: file.type });
      if (upErr) throw upErr;
      const image = supabase.storage.from("doctor-photos").getPublicUrl(path).data.publicUrl;
      const { error } = await (supabase as any).from("doctors").update({ image }).eq("id", doctorId).select("id").single();
      if (error) throw error;
      showToast("Photo updated", "success");
      refresh();
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
    } catch (e: any) {
      showToast(e?.message || "Could not update the photo", "error");
    } finally {
      setBusy(false);
    }
  };

  const sorted = [...doctors].sort(
    (a, b) => (ORDER[statusOf(a)] ?? 9) - (ORDER[statusOf(b)] ?? 9) || String(a.name).localeCompare(String(b.name))
  );

  const btn = (bg: string, fg: string, border?: string): React.CSSProperties => ({
    flex: 1, padding: "11px", borderRadius: 9, border: border ?? "none", background: bg, color: fg,
    fontSize: 13.5, fontWeight: 700, cursor: busy ? "not-allowed" : "pointer", opacity: busy ? 0.7 : 1,
  });

  return (
    <div style={{ padding: 24, flex: 1 }}>
      {/* Add manually */}
      <div style={{ background: COLORS.surface, border: `1px solid ${LINE}`, borderRadius: 14, padding: 18, marginBottom: 18 }}>
        <p style={{ margin: "0 0 12px", fontSize: 13, fontWeight: 700, color: INK }}>Add a doctor</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input placeholder="Doctor name" value={name} onChange={(e) => setName(e.target.value)} style={{ ...inputSt, flex: "1 1 160px", minWidth: 0 }} />
          <input placeholder="Mobile" value={mobile} onChange={(e) => setMobile(e.target.value)} style={{ ...inputSt, flex: "1 1 130px", minWidth: 0 }} />
          <input placeholder="Specialization" value={specialization} onChange={(e) => setSpecialization(e.target.value)} style={{ ...inputSt, flex: "1 1 160px", minWidth: 0 }} />
          <button
            onClick={() => {
              if (!name.trim()) return;
              addDoctor.mutate({ name: name.trim(), mobile: mobile.trim(), specialization: specialization.trim() });
            }}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 16px", borderRadius: 8, border: "none", background: COLORS.navy, color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" }}
          >
            <Plus size={15} /> Add
          </button>
        </div>
      </div>

      {/* List */}
      <div style={{ background: COLORS.surface, border: `1px solid ${LINE}`, borderRadius: 14, overflow: "hidden" }}>
        {sorted.length === 0 && (
          <div style={{ textAlign: "center", padding: "40px 20px" }}>
            <Stethoscope size={28} style={{ margin: "0 auto 10px", opacity: 0.4, color: "#A6AEBB" }} />
            <p style={{ fontSize: 13.5, color: SLATE }}>No doctors added yet.</p>
          </div>
        )}
        {sorted.map((d, idx) => (
          <div
            key={d.id}
            onClick={() => setOpenId(d.id)}
            style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "14px 18px", cursor: "pointer", borderBottom: idx < sorted.length - 1 ? `1px solid ${LINE}` : "none" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = CANVAS)}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            {/* Photo */}
            {d.image ? (
              <img src={d.image} alt="" style={{ width: 36, height: 36, borderRadius: 9, objectFit: "cover", flexShrink: 0 }} />
            ) : (
              <div style={{ width: 36, height: 36, borderRadius: 9, background: TEAL_BG, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Stethoscope size={17} color={COLORS.teal} />
              </div>
            )}

            {/* Name + details + badges (wraps on mobile) */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: INK, wordBreak: "break-word" }}>{d.name}</p>
              <p style={{ margin: "1px 0 0", fontSize: 12.5, color: SLATE, wordBreak: "break-word" }}>
                {d.specialization || "—"} {d.mobile ? `· ${d.mobile}` : ""}
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6, marginTop: 8 }}>
                {statusOf(d) === "approved" && (
                  <span
                    style={{
                      padding: "3px 10px", borderRadius: 999, fontSize: 11.5, fontWeight: 700,
                      background: d.website_category ? TEAL_BG : "#F1F3F6",
                      color: d.website_category ? "#0F766E" : SLATE,
                    }}
                  >
                    {d.website_category ? `On website · ${d.website_category}` : "Hidden"}
                  </span>
                )}
                <Badge status={statusOf(d)} />
              </div>
            </div>

            {/* Delete */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (confirm(`Delete ${d.name}?`)) deleteDoctor.mutate(d.id);
              }}
              style={{ background: "none", border: "none", cursor: "pointer", color: ROSE, padding: 6, flexShrink: 0 }}
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      {/* Detail popup */}
      {open && (
        <>
          <div onClick={() => setOpenId(null)} style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)", zIndex: 60 }} />
          <div style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: "92%", maxWidth: 520, maxHeight: "90vh", overflowY: "auto", background: COLORS.surface, borderRadius: 16, zIndex: 70, boxShadow: "0 24px 64px rgba(15,23,42,0.25)" }}>
            <div style={{ padding: "18px 22px", borderBottom: `1px solid ${LINE}`, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                {open.image ? (
                  <img src={open.image} alt="" style={{ width: 52, height: 52, borderRadius: 12, objectFit: "cover", flexShrink: 0 }} />
                ) : (
                  <div style={{ width: 52, height: 52, borderRadius: 12, background: TEAL_BG, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Stethoscope size={22} color={COLORS.teal} />
                  </div>
                )}
                <div style={{ minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: INK, fontFamily: FONT_HEADING, wordBreak: "break-word" }}>{open.name}</p>
                  <div style={{ marginTop: 4 }}><Badge status={statusOf(open)} /></div>
                </div>
              </div>
              <button onClick={() => setOpenId(null)} style={{ background: "none", border: "none", cursor: "pointer", color: SLATE, flexShrink: 0 }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: 22, display: "flex", flexDirection: "column", gap: 18 }}>
              {statusOf(open) === "rejected" && open.rejection_reason && (
                <div style={{ padding: "10px 12px", borderRadius: 9, background: ROSE_BG, color: ROSE, fontSize: 13 }}>
                  Rejected: {open.rejection_reason}
                </div>
              )}

              {/* Photo: download, background badlo, wapas upload */}
              <div>
                <p style={{ margin: "0 0 8px", fontSize: 12.5, fontWeight: 700, color: SLATE }}>Profile photo</p>
                <div style={{ display: "flex", gap: 10 }}>
                  {open.image && (
                    <button
                      onClick={() => downloadPhoto(open)}
                      style={{ ...btn("#fff", COLORS.navy, `1px solid ${LINE}`), display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
                    >
                      <Download size={15} /> Download Photo
                    </button>
                  )}
                  <label style={{ ...btn(TEAL_BG, "#0F766E", `1.5px solid ${COLORS.teal}`), display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                    <Upload size={15} /> {busy ? "Please wait…" : "Change Photo"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={busy}
                      style={{ display: "none" }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        if (file) changePhoto(open.id, file);
                      }}
                    />
                  </label>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <Info label="Specialization" value={open.specialization} />
                <Info label="Qualification" value={open.qualification} />
                <Info label="Experience" value={open.experience != null ? `${open.experience} years` : null} />
                <Info label="Languages" value={open.languages} />
                <Info label="City" value={open.city} />
                <Info label="Mobile" value={priv?.phone || open.mobile} />
              </div>
              {open.bio && <Info label="Bio" value={open.bio} />}

              {/* Public website visibility: only approved doctors, admin chooses the category */}
              {statusOf(open) === "approved" && (
                <div>
                  <p style={{ margin: "0 0 8px", fontSize: 12.5, fontWeight: 700, color: SLATE }}>Show on website (Doctors page)</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {[null, ...WEBSITE_CATEGORIES].map((c) => {
                      const active = (open.website_category ?? null) === c;
                      return (
                        <button
                          key={c ?? "hidden"}
                          disabled={busy}
                          onClick={() => !active && setWebsiteCategory(open.id, c)}
                          style={{
                            padding: "8px 14px", borderRadius: 999, fontSize: 13, fontWeight: 700,
                            cursor: busy || active ? "default" : "pointer",
                            border: `1.5px solid ${active ? COLORS.teal : LINE}`,
                            background: active ? TEAL_BG : "#fff",
                            color: active ? "#0F766E" : SLATE,
                            opacity: busy ? 0.7 : 1,
                          }}
                        >
                          {c ?? "Hidden"}
                        </button>
                      );
                    })}
                  </div>
                  <p style={{ margin: "6px 0 0", fontSize: 11.5, color: SLATE }}>
                    Hidden doctors still work normally (bookings, dashboard), they just don't appear on the public Doctors page.
                  </p>
                </div>
              )}

              <div>
                <p style={{ margin: "0 0 8px", fontSize: 12.5, fontWeight: 700, color: SLATE }}>Documents (private)</p>
                {loadingDetail ? (
                  <p style={{ fontSize: 13, color: SLATE, margin: 0 }}>Loading documents…</p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <DocLink label="Aadhaar" url={docUrls.aadhaar} />
                    <DocLink label="degree certificate" url={docUrls.degree} />
                    <p style={{ margin: 0, fontSize: 11.5, color: SLATE }}>Links open in a new tab and expire in 10 minutes.</p>
                  </div>
                )}
              </div>

              {rejectOpen && (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Reason (the doctor will see this), e.g. Aadhaar photo is not clear"
                    style={{ ...inputSt, height: 80, resize: "none" }}
                    autoFocus
                  />
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => setRejectOpen(false)} style={btn("#fff", SLATE, `1px solid ${LINE}`)}>Cancel</button>
                    <button
                      disabled={busy || reason.trim().length < 5}
                      onClick={() => run("reject_doctor", { p_doctor_id: open.id, p_reason: reason.trim() }, "Doctor rejected")}
                      style={{ ...btn(ROSE, "#fff"), opacity: busy || reason.trim().length < 5 ? 0.5 : 1 }}
                    >
                      Confirm reject
                    </button>
                  </div>
                </div>
              )}
            </div>

            {!rejectOpen && (
              <div style={{ padding: 18, borderTop: `1px solid ${LINE}`, display: "flex", gap: 10 }}>
                {(statusOf(open) === "pending" || statusOf(open) === "rejected" || statusOf(open) === "suspended") && (
                  <button
                    disabled={busy}
                    onClick={() => run("approve_doctor", { p_doctor_id: open.id }, statusOf(open) === "suspended" ? "Doctor reactivated" : "Doctor approved")}
                    style={btn(GREEN, "#fff")}
                  >
                    {statusOf(open) === "suspended" ? "Reactivate" : "Approve doctor"}
                  </button>
                )}
                {statusOf(open) === "pending" && (
                  <button disabled={busy} onClick={() => setRejectOpen(true)} style={btn(ROSE_BG, ROSE, "1px solid #F0B8B3")}>
                    Reject…
                  </button>
                )}
                {statusOf(open) === "approved" && (
                  <button
                    disabled={busy}
                    onClick={() => {
                      if (confirm(`Suspend ${open.name}? They will lose access to their dashboard.`)) run("suspend_doctor", { p_doctor_id: open.id }, "Doctor suspended");
                    }}
                    style={btn("#fff", ROSE, "1px solid #F0B8B3")}
                  >
                    Suspend
                  </button>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}