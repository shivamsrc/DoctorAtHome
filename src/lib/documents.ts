import { supabase } from "@/integrations/supabase/client";

export type DocKind = "prescription" | "invoice";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));

/**
 * Private prescription / invoice ko naye tab mein kholta hai.
 * Flow: edge function se 10 minute ka signed link -> PDF download (blob) -> naye tab mein dikhao.
 * Naye tab mein pehle "load ho raha hai" likha aata hai, aur kuch galat ho toh error bhi wahin likha aata hai.
 */
export async function openDocument(kind: DocKind, bookingId: string, token?: string | null) {
  // Tab pehle hi khol dete hain taaki popup blocker na roke
  const win = window.open("", "_blank");

  const show = (msg: string, isError = false) => {
    try {
      if (!win) return;
      win.document.open();
      win.document.write(
        `<title>${isError ? "Error" : "Loading…"}</title><body style="font-family:system-ui,sans-serif;padding:40px;color:${isError ? "#B91C1C" : "#0A2558"}"><p style="font-size:18px;font-weight:600">${esc(msg)}</p></body>`,
      );
      win.document.close();
    } catch {
      /* ignore */
    }
  };

  try {
    show("Document load ho raha hai, thoda ruko…");

    const { data, error } = await supabase.functions.invoke("get-document-link", {
      body: { kind, booking_id: bookingId, token: token ?? undefined },
    });
    if (error || !data?.url) {
      throw new Error(data?.error || error?.message || "Could not open the document");
    }

    const res = await fetch(data.url);
    const buf = await res.arrayBuffer();
    const head = new TextDecoder().decode(buf.slice(0, 5)); // PDF file "%PDF-" se shuru hoti hai
    console.log(`[documents] ${kind} status=${res.status} size=${buf.byteLength} type=${res.headers.get("content-type")} head=${head}`);

    if (!res.ok) {
      throw new Error(`Download failed (${res.status}): ${new TextDecoder().decode(buf.slice(0, 200))}`);
    }
    if (buf.byteLength < 100 || !head.startsWith("%PDF")) {
      throw new Error(`File PDF nahi hai (size ${buf.byteLength} bytes): ${new TextDecoder().decode(buf.slice(0, 120))}`);
    }

    const blobUrl = URL.createObjectURL(new Blob([buf], { type: "application/pdf" }));
    if (win) {
      win.location.href = blobUrl;
    } else {
      window.location.href = blobUrl;
    }
    setTimeout(() => URL.revokeObjectURL(blobUrl), 5 * 60 * 1000);
  } catch (e: any) {
    // Tab band nahi karte, error wahin dikhate hain taaki padh sako
    show("Error: " + (e?.message || "Unknown error"), true);
    throw e;
  }
}