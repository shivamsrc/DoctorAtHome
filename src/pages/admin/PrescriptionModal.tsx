import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { X, Trash2, Plus, FileText } from "lucide-react";
import {
  COLORS, FONT_HEADING, NAVY, TEAL,
  inputSt, labelSt, quickPickSt,
  drawDocHeader, drawDocBanner, drawAllFooters, drawSectionHeader,
  fmtDate, withDr, BANNER_Y, CONTENT_TOP,
  type Appointment,
} from "./pdfShared";

// Standard advice checkboxes shown on every prescription
export const ADVICE_OPTIONS = [
  "Take a balanced diet and adequate fluids",
  "Get proper rest and sleep",
  "Do light physical activity as tolerated",
  "Maintain a positive mindset and stay connected with family and friends",
  "Follow up if symptoms persist or worsen",
  "Avoid self-medication",
  "Stay hydrated, drink plenty of water",
  "Maintain hygiene at the injection/wound site",
];

// Common chief complaints doctors can tick instead of typing
export const COMMON_COMPLAINTS = [
  "Fever", "Body ache", "Headache", "Cough", "Cold",
  "Vomiting", "Loose motions", "Weakness", "Breathlessness", "Abdominal pain",
];

// Quick-pick medicine names (autocomplete suggestions, doctor can still type any name)
export const COMMON_MEDICINES = [
  "Tab. Paracetamol 650mg", "Tab. Pantop 40mg", "Tab. Zerodol-SP", "Tab. Azithromycin 500mg",
  "Tab. Cetirizine 10mg", "Tab. Metrogyl 400mg", "Tab. Zincovit", "Syrup Ascoril",
];

export const DOSE_OPTIONS = [
  "1 tablet OD", "1 tablet BD", "1 tablet TDS", "1 tablet QID",
  "2 tablets OD", "1 tablet SOS", "1 capsule BD", "5ml syrup TDS",
];

export const DURATION_OPTIONS = ["1 day", "2 days", "3 days", "5 days", "7 days", "10 days", "15 days", "1 month"];

export const ROUTE_OPTIONS = [
  "After food", "Before food", "Empty stomach, 30 min before food",
  "With water", "At bedtime", "SOS (as needed)",
];

export const FOLLOWUP_OPTIONS = [
  "Review after 3 days or earlier if symptoms worsen",
  "Review after 5 days",
  "Review after 7 days",
  "No follow-up needed unless symptoms worsen",
];

// Vitals field -> unit shown inside the input
export const VITALS_UNITS: Record<string, string> = { rbs: "mg/dL", bp: "mmHg", pr: "/min", spo2: "%", temp: "°F" };

export const WARNING_SIGNS = [
  "High grade fever",
  "Severe or worsening body pain",
  "Persistent vomiting",
  "Breathing difficulty",
  "Severe weakness or inability to carry out daily activities",
  "Worsening mood, suicidal thoughts or self-harm ideation",
  "Any other concerning symptoms",
];

export interface Medicine {
  name: string;
  dose: string;
  duration: string;
  notes: string;
}

export interface DoctorInfo {
  name?: string | null;
  qualification?: string | null;
  specialization?: string | null;
}

export interface PrescriptionForm {
  patientName: string;
  ageSex: string;
  address: string;
  date: string;
  doctorName: string;
  doctorQualification: string;
  chiefComplaints: string;
  clinicalAssessment: string;
  rbs: string;
  bp: string;
  pr: string;
  spo2: string;
  temp: string;
  pastHistory: string;
  cns: string;
  cvs: string;
  rs: string;
  pa: string;
  othersExam: string;
  medicines: Medicine[];
  investigations: string;
  adviceChecked: string[];
  adviceCustom: string;
  followUp: string;
}

// `doctor` = the doctor creating this prescription (doctor dashboard passes it).
// If not given, the doctor assigned to the booking is used.
export const emptyPrescriptionForm = (a: Appointment, doctor?: DoctorInfo): PrescriptionForm => ({
  patientName: a.patient_name || "",
  ageSex: "",
  address: a.address || "",
  date: new Date().toISOString().slice(0, 10),
  doctorName: withDr(doctor?.name || a.assigned_doctor || ""),
  doctorQualification: [doctor?.qualification, doctor?.specialization].filter(Boolean).join(" · "),
  chiefComplaints: "",
  clinicalAssessment: "",
  rbs: "",
  bp: "",
  pr: "",
  spo2: "",
  temp: "",
  pastHistory: "No significant past history mentioned.",
  cns: "Conscious",
  cvs: "S1 S2 +",
  rs: "NAD",
  pa: "Soft, Non-tender",
  othersExam: "No abnormality detected",
  medicines: [{ name: "", dose: "", duration: "", notes: "" }],
  investigations: "As clinically indicated",
  adviceChecked: [],
  adviceCustom: "",
  followUp: "Review after 3 days or earlier if symptoms worsen",
});

// Sample data used by the "Fill Sample Data" button (sirf localhost / dev build mein dikhta hai)
export const samplePrescriptionData = (prev: PrescriptionForm): PrescriptionForm => ({
  ...prev,
  ageSex: "45 Years / Male",
  chiefComplaints: "Fever since 2 days\nBody ache\nMild headache",
  clinicalAssessment: "Likely viral fever, no signs of complication",
  rbs: "110 mg/dL",
  bp: "120/80 mmHg",
  pr: "82/min",
  spo2: "98%",
  temp: "99.2°F",
  pastHistory: "No significant past history mentioned.",
  cns: "Conscious",
  cvs: "S1 S2 +",
  rs: "NAD",
  pa: "Soft, Non-tender",
  othersExam: "No abnormality detected",
  medicines: [
    { name: "Tab. Paracetamol 650mg", dose: "1 tablet TDS", duration: "3 days", notes: "After food" },
    { name: "Tab. Pantop 40mg", dose: "1 tablet OD", duration: "3 days", notes: "Empty stomach, 30 min before food" },
  ],
  adviceChecked: [ADVICE_OPTIONS[0], ADVICE_OPTIONS[1], ADVICE_OPTIONS[4]],
  followUp: "Review after 3 days or earlier if symptoms worsen",
});

// Adds the unit to a vitals value only if the doctor did not type one already
const withUnit = (key: string, val: string) => {
  const v = (val || "").trim();
  if (!v) return "-";
  return /[a-z%°]/i.test(v) ? v : `${v} ${VITALS_UNITS[key]}`;
};

// Draws the prescription once at scale `k` (1 = normal size, smaller = more compact)
const renderPrescription = (form: PrescriptionForm, logoDataUrl: string, k: number) => {
  const doc = new jsPDF();
  doc.setLineHeightFactor(1.18);

  const pageWidth = 210;
  const marginL = 12;
  const marginR = 198;
  const fullW = marginR - marginL;
  const colGap = 4;
  const colW = (fullW - colGap) / 2;
  const col2X = marginL + colW + colGap;

  const MM = 0.3528 * 1.18; // mm per pt of line pitch
  const LABEL = 10.5 * k;
  const BODY = 10 * k;
  const SMALL = 8.8 * k;
  const LH = BODY * MM;
  const SLH = SMALL * MM;
  const GAP = 5 * k;
  const PAGE_BOTTOM = 278;

  let y = CONTENT_TOP;

  // Starts a new page (with header) only if the block really does not fit
  const ensure = (h: number) => {
    if (y + h > PAGE_BOTTOM) {
      doc.addPage();
      drawDocHeader(doc, logoDataUrl, marginL, marginR);
      y = BANNER_Y + 4;
    }
  };

  // ── Header + banner ──
  drawDocHeader(doc, logoDataUrl, marginL, marginR);
  drawDocBanner(doc, "PRESCRIPTION");

  // ── Patient info box ──
  doc.setFont("helvetica", "normal");
  doc.setFontSize(BODY);
  const addrLines: string[] = form.address ? doc.splitTextToSize(`Address: ${form.address}`, fullW - 8) : [];
  const r1 = 6.5 * k;
  const r2 = r1 + 6 * k;
  const r3 = r2 + 5.6 * k;
  const patientBoxH = addrLines.length ? r3 + (addrLines.length - 1) * LH + 3.5 : r2 + 4;
  ensure(patientBoxH + GAP);
  doc.setDrawColor(205, 213, 224);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(marginL, y, fullW, patientBoxH, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(LABEL);
  doc.setTextColor(10, 37, 88);
  doc.text(`Patient Name: ${form.patientName}`, marginL + 4, y + r1);
  doc.text(`Date: ${fmtDate(form.date)}`, marginR - 4, y + r1, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(BODY);
  doc.setTextColor(40, 40, 40);
  doc.text(`Age / Sex: ${form.ageSex || "-"}`, marginL + 4, y + r2);
  if (form.doctorName.trim()) {
    doc.setFont("helvetica", "bold");
    doc.setTextColor(10, 37, 88);
    doc.text(`Doctor: ${form.doctorName.trim()}`, marginR - 4, y + r2, { align: "right" });
    doc.setFont("helvetica", "normal");
    doc.setTextColor(40, 40, 40);
  }
  if (addrLines.length) doc.text(addrLines, marginL + 4, y + r3);
  y += patientBoxH + GAP;

  // ── Chief Complaints | Clinical Assessment ──
  doc.setFont("helvetica", "normal");
  doc.setFontSize(BODY);
  const complaintLines: string[][] = (form.chiefComplaints || "-")
    .split("\n").filter(Boolean)
    .map((l) => doc.splitTextToSize(`• ${l}`, colW - 8));
  const complaintTotal = complaintLines.reduce((a, l) => a + l.length, 0) || 1;
  const assessLines: string[] = doc.splitTextToSize(form.clinicalAssessment || "-", colW - 8);
  const boxH = Math.max(complaintTotal, assessLines.length) * LH + 12 + 3;

  ensure(boxH + GAP);
  let cy = drawSectionHeader(doc, marginL, y, colW, boxH, "Chief Complaints");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(BODY);
  doc.setTextColor(30, 30, 30);
  complaintLines.forEach((lines) => {
    doc.text(lines, marginL + 4, cy);
    cy += lines.length * LH;
  });

  const ay = drawSectionHeader(doc, col2X, y, colW, boxH, "Clinical Assessment");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(BODY);
  doc.setTextColor(30, 30, 30);
  doc.text(assessLines, col2X + 4, ay);
  y += boxH + GAP;

  // ── Vitals strip (5 equal cells across the full width) ──
  const vh = 13 * k;
  ensure(vh + GAP);
  doc.setDrawColor(20, 184, 166);
  doc.setFillColor(240, 253, 250);
  doc.roundedRect(marginL, y, fullW, vh, 2, 2, "FD");
  const vitals: [string, string, string][] = [
    ["RBS", "rbs", form.rbs],
    ["BP", "bp", form.bp],
    ["PULSE", "pr", form.pr],
    ["SpO2", "spo2", form.spo2],
    ["TEMP", "temp", form.temp],
  ];
  const cellW = fullW / vitals.length;
  vitals.forEach(([label, key, val], i) => {
    const cx = marginL + cellW * i + cellW / 2;
    if (i > 0) {
      doc.setDrawColor(190, 230, 222);
      doc.setLineWidth(0.2);
      doc.line(marginL + cellW * i, y + 2.5 * k, marginL + cellW * i, y + vh - 2.5 * k);
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7 * k);
    doc.setTextColor(15, 118, 110);
    doc.text(label, cx, y + 5 * k, { align: "center" });
    doc.setFontSize(9.3 * k);
    doc.setTextColor(10, 37, 88);
    doc.text(withUnit(key, val), cx, y + 10.2 * k, { align: "center" });
  });
  y += vh + GAP;

  // ── Past History | Examination ──
  doc.setFont("helvetica", "normal");
  doc.setFontSize(BODY);
  const histLines: string[] = doc.splitTextToSize(form.pastHistory || "-", colW - 8);
  const examText = [
    `CNS: ${form.cns || "-"}`,
    `CVS: ${form.cvs || "-"}`,
    `RS: ${form.rs || "-"}`,
    `P/A: ${form.pa || "-"}`,
    `Others: ${form.othersExam || "-"}`,
  ].join("   |   ");
  const examLines: string[] = doc.splitTextToSize(examText, colW - 8);
  const boxH2 = Math.max(histLines.length, examLines.length) * LH + 12 + 2.5;

  ensure(boxH2 + GAP);
  const hy = drawSectionHeader(doc, marginL, y, colW, boxH2, "Past History");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(BODY);
  doc.setTextColor(30, 30, 30);
  doc.text(histLines, marginL + 4, hy);
  const ey = drawSectionHeader(doc, col2X, y, colW, boxH2, "Examination");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(BODY);
  doc.setTextColor(30, 30, 30);
  doc.text(examLines, col2X + 4, ey);
  y += boxH2 + GAP + 1;

  // ── Rx + medicines table ──
  ensure(28);
  doc.setFont("helvetica", "bolditalic");
  doc.setFontSize(17 * k);
  doc.setTextColor(10, 37, 88);
  doc.text("Rx", marginL, y + 5 * k);
  doc.setDrawColor(20, 184, 166);
  doc.setLineWidth(0.5);
  doc.line(marginL + 11, y + 4 * k, marginR, y + 4 * k);
  y += 8 * k;

  const medRows = form.medicines
    .filter((m) => m.name.trim())
    .map((m, i) => [String(i + 1), m.name, m.dose, m.duration, m.notes]);
  const startPage = doc.getNumberOfPages();
  autoTable(doc, {
    startY: y,
    head: [["Sr.", "Medicine", "Dose & Frequency", "Duration", "Route / Notes"]],
    body: medRows.length ? medRows : [["-", "-", "-", "-", "-"]],
    headStyles: { fillColor: [10, 37, 88], textColor: 255, fontSize: 9.5 * k, fontStyle: "bold", halign: "left" },
    bodyStyles: { fontSize: 9.3 * k, textColor: [30, 30, 30] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    styles: { lineColor: [226, 232, 240], lineWidth: 0.2, cellPadding: Math.max(1.3, 2.6 * k) },
    columnStyles: { 0: { cellWidth: 12, halign: "center" }, 1: { fontStyle: "bold" } },
    margin: { left: marginL, right: marginL, top: BANNER_Y + 4, bottom: 22 },
    theme: "grid",
    didDrawPage: (data: any) => {
      if (data.pageNumber > startPage) drawDocHeader(doc, logoDataUrl, marginL, marginR);
    },
  });
  y = (doc as any).lastAutoTable.finalY + 4 * k;

  ensure(8);
  doc.setFont("helvetica", "italic");
  doc.setFontSize(8.3 * k);
  doc.setTextColor(100, 116, 139);
  doc.text("Note: Take medicines as advised. Do not stop without consulting the doctor.", marginL, y);
  y += 6 * k;

  // ── Investigations ──
  doc.setFont("helvetica", "normal");
  doc.setFontSize(BODY);
  const investLines: string[] = doc.splitTextToSize(form.investigations || "As clinically indicated", fullW - 52);
  ensure(investLines.length * LH + 5);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(LABEL);
  doc.setTextColor(10, 37, 88);
  doc.text("Investigations Advised:", marginL, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(BODY);
  doc.setTextColor(30, 30, 30);
  doc.text(investLines, marginL + 48, y);
  y += investLines.length * LH + 4 * k;

  // ── Warning Signs (left) | Advice + Follow-up (right) ──
  doc.setFont("helvetica", "normal");
  doc.setFontSize(SMALL);
  const warnLines: string[][] = WARNING_SIGNS.map((w) => doc.splitTextToSize(`• ${w}`, colW - 10));
  const warnTotal = warnLines.reduce((a, l) => a + l.length, 0);
  const warnBoxH = 12 + warnTotal * SLH + 3;

  const advicePoints = [...form.adviceChecked, ...(form.adviceCustom.trim() ? [form.adviceCustom.trim()] : [])];
  const adviceLines: string[][] = (advicePoints.length ? advicePoints : ["-"]).map((pt) =>
    doc.splitTextToSize(`• ${pt}`, colW - 8)
  );
  const adviceTotal = adviceLines.reduce((a, l) => a + l.length, 0);
  const adviceBoxH = 12 + adviceTotal * SLH + 3;

  const followLines: string[] = doc.splitTextToSize(`• ${form.followUp || "-"}`, colW - 8);
  const followBoxH = 12 + followLines.length * SLH + 3;

  const bottomRowH = Math.max(warnBoxH, adviceBoxH + followBoxH + 3);
  ensure(bottomRowH + 3);

  // Warning box (left)
  doc.setDrawColor(220, 38, 38);
  doc.setFillColor(254, 242, 242);
  doc.roundedRect(marginL, y, colW, warnBoxH, 2, 2, "FD");
  doc.setTextColor(185, 28, 28);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5 * k);
  doc.text("Warning Signs - Seek Immediate Attention", marginL + 4, y + 6.5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(SMALL);
  let wy = y + 12;
  warnLines.forEach((lines) => {
    doc.text(lines, marginL + 5, wy);
    wy += lines.length * SLH;
  });

  // Advice box (right, top)
  doc.setDrawColor(20, 184, 166);
  doc.setFillColor(240, 253, 250);
  doc.roundedRect(col2X, y, colW, adviceBoxH, 2, 2, "FD");
  doc.setTextColor(15, 118, 110);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5 * k);
  doc.text("Advice", col2X + 4, y + 6.5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(SMALL);
  doc.setTextColor(30, 30, 30);
  let advY = y + 12;
  adviceLines.forEach((lines) => {
    doc.text(lines, col2X + 4, advY);
    advY += lines.length * SLH;
  });

  // Follow-up box (right, below advice)
  const followY = y + adviceBoxH + 3;
  doc.setDrawColor(10, 37, 88);
  doc.setFillColor(240, 246, 255);
  doc.roundedRect(col2X, followY, colW, followBoxH, 2, 2, "FD");
  doc.setTextColor(10, 37, 88);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5 * k);
  doc.text("Follow-up", col2X + 4, followY + 6.5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(SMALL);
  doc.setTextColor(30, 30, 30);
  doc.text(followLines, col2X + 4, followY + 12);

  y += bottomRowH + 4 * k;

  // ── Doctor name + qualification above the signature line ──
  const sigName = form.doctorName.trim() || "Doctor at Home";
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.3 * k);
  const sigQualLines: string[] = form.doctorQualification.trim()
    ? doc.splitTextToSize(form.doctorQualification.trim(), 70)
    : [];
  ensure(18 * k + 6 + sigQualLines.length * 4);
  const sigLineY = y + 10 * k;
  doc.setDrawColor(150, 160, 175);
  doc.setLineWidth(0.3);
  doc.line(marginR - 62, sigLineY, marginR, sigLineY);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10 * k);
  doc.setTextColor(10, 37, 88);
  doc.text(sigName, marginR, sigLineY + 4.8 * k, { align: "right" });
  if (sigQualLines.length) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.3 * k);
    doc.setTextColor(71, 85, 105);
    doc.text(sigQualLines, marginR, sigLineY + 4.8 * k + 4.2 * k, { align: "right" });
  }

  // ── Footer on every page ──
  drawAllFooters(doc);

  return doc;
};

// Builds the prescription PDF. Tries normal size first; if it spills onto a 2nd page,
// it shrinks spacing/fonts step by step until everything fits on a single page.
export const buildPrescriptionPdf = (form: PrescriptionForm, logoDataUrl: string) => {
  let doc = renderPrescription(form, logoDataUrl, 1);
  for (const k of [0.95, 0.9, 0.85, 0.8, 0.76, 0.72]) {
    if (doc.getNumberOfPages() === 1) break;
    doc = renderPrescription(form, logoDataUrl, k);
  }
  return doc;
};

interface PrescriptionModalProps {
  form: PrescriptionForm;
  setForm: React.Dispatch<React.SetStateAction<PrescriptionForm | null>>;
  onClose: () => void;
  onGenerate: () => void;
  submitting: boolean;
  title?: string;
  submitLabel?: string;
}

// The prescription form modal — all field editing lives here via setForm
export const PrescriptionModal = ({ form, setForm, onClose, onGenerate, submitting, title = "Generate Prescription", submitLabel = "Send for Review" }: PrescriptionModalProps) => {
  const updateField = (field: keyof PrescriptionForm, value: any) => {
    setForm((prev) => prev ? { ...prev, [field]: value } : prev);
  };

  const updateMedicine = (index: number, field: keyof Medicine, value: string) => {
    setForm((prev) => {
      if (!prev) return prev;
      const meds = [...prev.medicines];
      meds[index] = { ...meds[index], [field]: value };
      return { ...prev, medicines: meds };
    });
  };

  const addMedicineRow = () => {
    setForm((prev) => prev ? { ...prev, medicines: [...prev.medicines, { name: "", dose: "", duration: "", notes: "" }] } : prev);
  };

  const removeMedicineRow = (index: number) => {
    setForm((prev) => {
      if (!prev) return prev;
      const meds = prev.medicines.filter((_, i) => i !== index);
      return { ...prev, medicines: meds.length ? meds : [{ name: "", dose: "", duration: "", notes: "" }] };
    });
  };

  const toggleAdviceOption = (option: string) => {
    setForm((prev) => {
      if (!prev) return prev;
      const checked = prev.adviceChecked.includes(option)
        ? prev.adviceChecked.filter((o) => o !== option)
        : [...prev.adviceChecked, option];
      return { ...prev, adviceChecked: checked };
    });
  };

  // Toggles a common complaint in/out of the chiefComplaints textarea (one per line)
  const toggleComplaint = (item: string) => {
    setForm((prev) => {
      if (!prev) return prev;
      const lines = prev.chiefComplaints.split("\n").map((l) => l.trim()).filter(Boolean);
      const exists = lines.includes(item);
      const newLines = exists ? lines.filter((l) => l !== item) : [...lines, item];
      return { ...prev, chiefComplaints: newLines.join("\n") };
    });
  };

  const fillSampleData = () => setForm((prev) => prev ? samplePrescriptionData(prev) : prev);

  return (
    <>
      <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)", zIndex: 60 }} />
      <div style={{
        position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
        width: "94%", maxWidth: 640, maxHeight: "90vh", background: COLORS.surface, borderRadius: 16,
        zIndex: 70, boxShadow: "0 24px 64px rgba(15,23,42,0.25)", display: "flex", flexDirection: "column",
      }}>
        <div style={{ padding: "18px 22px", borderBottom: `1px solid ${COLORS.border}`, display: "flex", justifyContent: "space-between", alignItems: "center", background: `linear-gradient(135deg, ${COLORS.navy}, #0d3a8a)`, borderRadius: "16px 16px 0 0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <FileText size={18} color="#fff" />
            <p style={{ margin: 0, fontSize: 15.5, fontWeight: 700, color: "#fff", fontFamily: FONT_HEADING }}>{title}</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {/* Sirf localhost (dev) pe dikhta hai, production site pe nahi */}
            {import.meta.env.DEV && (
              <button
                onClick={fillSampleData}
                style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: 7, color: "#fff", fontSize: 11.5, fontWeight: 600, padding: "6px 10px", cursor: "pointer" }}
              >
                Fill Sample Data
              </button>
            )}
            <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#fff", padding: 4 }}>
              <X size={20} />
            </button>
          </div>
        </div>

        <div style={{ padding: 22, overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: 18 }}>

          {/* Patient info */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label style={labelSt}>Patient Name</label>
              <input style={inputSt} value={form.patientName} onChange={(e) => updateField("patientName", e.target.value)} />
            </div>
            <div>
              <label style={labelSt}>Age / Sex</label>
              <input style={inputSt} placeholder="e.g. 45 Years / Male" value={form.ageSex} onChange={(e) => updateField("ageSex", e.target.value)} />
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={labelSt}>Address</label>
              <input style={inputSt} value={form.address} onChange={(e) => updateField("address", e.target.value)} />
            </div>
            <div>
              <label style={labelSt}>Date</label>
              <input type="date" style={inputSt} value={form.date} onChange={(e) => updateField("date", e.target.value)} />
            </div>
            <div>
              <label style={labelSt}>Doctor Name</label>
              <input style={inputSt} placeholder="e.g. Dr. Mohit Saad" value={form.doctorName} onChange={(e) => updateField("doctorName", e.target.value)} />
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={labelSt}>Doctor Qualification</label>
              <input style={inputSt} placeholder="e.g. MBBS · General Physician" value={form.doctorQualification} onChange={(e) => updateField("doctorQualification", e.target.value)} />
            </div>
          </div>

          <div style={{ height: 1, background: COLORS.border }} />

          {/* Chief complaints */}
          <div>
            <label style={labelSt}>Chief Complaints</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
              {COMMON_COMPLAINTS.map((item) => {
                const active = form.chiefComplaints.split("\n").map((l) => l.trim()).includes(item);
                return (
                  <button
                    key={item}
                    onClick={() => toggleComplaint(item)}
                    style={{
                      padding: "5px 12px", borderRadius: 999, fontSize: 12, fontWeight: 600, cursor: "pointer",
                      border: `1.5px solid ${active ? COLORS.teal : COLORS.border}`,
                      background: active ? "#F0FDFA" : "#fff",
                      color: active ? "#0F766E" : COLORS.textSecondary,
                    }}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
            <textarea
              style={{ ...inputSt, minHeight: 50, resize: "vertical" }}
              placeholder="Ticked items appear here — add more, one per line"
              value={form.chiefComplaints}
              onChange={(e) => updateField("chiefComplaints", e.target.value)}
            />
          </div>

          {/* Clinical assessment */}
          <div>
            <label style={labelSt}>Clinical Assessment</label>
            <textarea style={{ ...inputSt, minHeight: 44, resize: "vertical" }} value={form.clinicalAssessment} onChange={(e) => updateField("clinicalAssessment", e.target.value)} />
          </div>

          {/* Vitals */}
          <div>
            <label style={labelSt}>Vitals</label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8 }}>
              {(["rbs", "bp", "pr", "spo2", "temp"] as const).map((key) => (
                <div key={key} style={{ position: "relative" }}>
                  <input
                    style={{ ...inputSt, paddingRight: 40, textTransform: "uppercase" as const }}
                    placeholder={key.toUpperCase()}
                    value={form[key]}
                    onChange={(e) => updateField(key, e.target.value)}
                  />
                  <span style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", fontSize: 10.5, color: COLORS.textMuted, fontWeight: 600, pointerEvents: "none" }}>
                    {VITALS_UNITS[key]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Past history */}
          <div>
            <label style={labelSt}>Past History</label>
            <textarea style={{ ...inputSt, minHeight: 40, resize: "vertical" }} value={form.pastHistory} onChange={(e) => updateField("pastHistory", e.target.value)} />
          </div>

          {/* Examination */}
          <div>
            <label style={labelSt}>Examination</label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8 }}>
              <input style={inputSt} placeholder="CNS" value={form.cns} onChange={(e) => updateField("cns", e.target.value)} />
              <input style={inputSt} placeholder="CVS" value={form.cvs} onChange={(e) => updateField("cvs", e.target.value)} />
              <input style={inputSt} placeholder="RS" value={form.rs} onChange={(e) => updateField("rs", e.target.value)} />
              <input style={inputSt} placeholder="P/A" value={form.pa} onChange={(e) => updateField("pa", e.target.value)} />
              <input style={inputSt} placeholder="Others" value={form.othersExam} onChange={(e) => updateField("othersExam", e.target.value)} />
            </div>
            <p style={{ fontSize: 11, color: COLORS.textMuted, marginTop: 4 }}>Pre-filled with normal values — edit any field if different.</p>
          </div>

          <div style={{ height: 1, background: COLORS.border }} />

          {/* Medicines */}
          <div>
            <label style={labelSt}>Medicines</label>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {form.medicines.map((med, i) => (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 0.8fr 1.2fr auto", gap: 6, alignItems: "start", padding: 8, background: "#FAFBFC", borderRadius: 8, border: `1px solid ${COLORS.border}` }}>
                  <div>
                    <input
                      style={inputSt} placeholder="Medicine name" value={med.name}
                      list="common-medicines-list"
                      onChange={(e) => updateMedicine(i, "name", e.target.value)}
                    />
                  </div>
                  <div>
                    <select style={quickPickSt} value="" onChange={(e) => { if (e.target.value) updateMedicine(i, "dose", e.target.value); }}>
                      <option value="">Quick pick...</option>
                      {DOSE_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                    <input style={inputSt} placeholder="Dose & freq." value={med.dose} onChange={(e) => updateMedicine(i, "dose", e.target.value)} />
                  </div>
                  <div>
                    <select style={quickPickSt} value="" onChange={(e) => { if (e.target.value) updateMedicine(i, "duration", e.target.value); }}>
                      <option value="">Quick pick...</option>
                      {DURATION_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                    <input style={inputSt} placeholder="Duration" value={med.duration} onChange={(e) => updateMedicine(i, "duration", e.target.value)} />
                  </div>
                  <div>
                    <select style={quickPickSt} value="" onChange={(e) => { if (e.target.value) updateMedicine(i, "notes", e.target.value); }}>
                      <option value="">Quick pick...</option>
                      {ROUTE_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                    <input style={inputSt} placeholder="Route / notes" value={med.notes} onChange={(e) => updateMedicine(i, "notes", e.target.value)} />
                  </div>
                  <button onClick={() => removeMedicineRow(i)} style={{ background: "none", border: "none", cursor: "pointer", color: "#DC2626", padding: 4, marginTop: 8 }}>
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
            <datalist id="common-medicines-list">
              {COMMON_MEDICINES.map((m) => <option key={m} value={m} />)}
            </datalist>
            <button
              onClick={addMedicineRow}
              style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8, padding: "6px 12px", borderRadius: 7, border: `1px dashed ${COLORS.teal}`, background: "none", color: "#0F766E", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}
            >
              <Plus size={13} /> Add Medicine
            </button>
          </div>

          {/* Investigations */}
          <div>
            <label style={labelSt}>Investigations Advised</label>
            <input style={inputSt} value={form.investigations} onChange={(e) => updateField("investigations", e.target.value)} />
          </div>

          {/* Advice */}
          <div>
            <label style={labelSt}>Advice</label>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {ADVICE_OPTIONS.map((opt) => (
                <label key={opt} style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: 13, color: COLORS.textPrimary, cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={form.adviceChecked.includes(opt)}
                    onChange={() => toggleAdviceOption(opt)}
                    style={{ marginTop: 2 }}
                  />
                  {opt}
                </label>
              ))}
            </div>
            <input
              style={{ ...inputSt, marginTop: 8 }}
              placeholder="+ Add a custom advice point (optional)"
              value={form.adviceCustom}
              onChange={(e) => updateField("adviceCustom", e.target.value)}
            />
          </div>

          {/* Follow-up */}
          <div>
            <label style={labelSt}>Follow-up</label>
            <select
              style={quickPickSt}
              value=""
              onChange={(e) => { if (e.target.value) updateField("followUp", e.target.value); }}
            >
              <option value="">Quick pick...</option>
              {FOLLOWUP_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
            <input style={inputSt} placeholder="e.g. Review after 3 days or earlier if symptoms worsen" value={form.followUp} onChange={(e) => updateField("followUp", e.target.value)} />
          </div>
        </div>

        <div style={{ padding: 18, borderTop: `1px solid ${COLORS.border}`, display: "flex", gap: 10 }}>
          <button
            onClick={onClose}
            style={{ flex: 1, padding: "11px", borderRadius: 9, border: `1px solid ${COLORS.border}`, background: "#fff", color: COLORS.textSecondary, fontSize: 13.5, fontWeight: 700, cursor: "pointer" }}
          >
            Cancel
          </button>
          <button
            onClick={onGenerate}
            disabled={submitting}
            style={{ flex: 2, padding: "11px", borderRadius: 9, border: "none", background: `linear-gradient(135deg, ${COLORS.navy}, ${COLORS.teal})`, color: "#fff", fontSize: 13.5, fontWeight: 700, cursor: "pointer", opacity: submitting ? 0.7 : 1 }}
          >
            {submitting ? "Please wait..." : submitLabel}
          </button>
        </div>
      </div>
    </>
  );
};