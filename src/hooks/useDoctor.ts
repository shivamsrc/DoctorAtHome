import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

// The new doctor columns / doctor_private table are not in the generated
// Supabase types yet, so the doctor pages use this untyped handle.
export const db = supabase as any;

export type DoctorStatus = "pending" | "approved" | "rejected" | "suspended";

export type DoctorRow = {
  id: string;
  user_id: string;
  name: string;
  specialization: string;
  qualification: string | null;
  experience: number;
  languages: string | null;
  city: string | null;
  bio: string | null;
  image: string | null;
  status: DoctorStatus;
  rejection_reason: string | null;
};

export function useDoctor() {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [doctor, setDoctor] = useState<DoctorRow | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    const s = data.session;
    setSession(s);
    if (!s) {
      setDoctor(null);
      setLoading(false);
      return;
    }
    // RLS lets a doctor read only their own row
    const { data: row } = await db
      .from("doctors")
      .select("*")
      .eq("user_id", s.user.id)
      .maybeSingle();
    setDoctor((row as DoctorRow) ?? null);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      // never await Supabase calls directly inside this callback
      setTimeout(load, 0);
    });
    return () => subscription.unsubscribe();
  }, [load]);

  return { loading, session, doctor, reload: load };
}