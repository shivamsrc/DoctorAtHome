import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import Layout from "@/components/Layout";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Award,
  GraduationCap,
  Stethoscope,
  BadgeCheck,
  HeartPulse,
} from "lucide-react";

// Order here = order of the sections on the page. Change names here if needed.
const SECTIONS: { key: string; title: string }[] = [
  { key: "Advisory Board", title: "Advisory Board" },
  { key: "Chief Consultant", title: "Chief Consultants" },
  { key: "Medical Coordinator", title: "Medical Coordinators" },
  { key: "Nursing Coordinator", title: "Nursing Coordinators" },
];

const Doctors = () => {
  const { data: doctors, isLoading } = useQuery({
    queryKey: ["doctors"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("doctors")
        .select("*")
        .eq("status", "approved")
        .not("website_category", "is", null)
        .order("created_at");

      if (error) throw error;
      return data;
    },
  });

  const groups = SECTIONS.map((s) => ({
    ...s,
    items: (doctors ?? []).filter((d: any) => d.website_category === s.key),
  })).filter((g) => g.items.length > 0);

  return (
    <Layout>
      <div className="min-h-screen bg-[#F7F9FC] text-[#173B59]">

        <section className="py-14 md:py-20">
          <div className="max-w-[1200px] mx-auto px-6 md:px-8">

            {/* Heading */}
            <div className="mb-12 md:mb-14">
              <div className="inline-flex items-center gap-2 text-[#16B5A4] font-bold uppercase tracking-[0.18em] text-xs">
                <HeartPulse className="w-4 h-4" />
                Our Medical Team
              </div>

              <h1 className="mt-5 font-['Manrope'] text-[42px] sm:text-5xl lg:text-[56px] leading-[1.12] font-extrabold tracking-[-0.055em] text-[#173B59]">
                Meet Our{" "}
                <span className="text-[#16B5A4]">Team.</span>
              </h1>

              <p className="mt-5 text-[#718392] text-base md:text-lg leading-8 max-w-2xl">
                Meet our dedicated medical professionals committed to
                delivering reliable, compassionate and quality healthcare
                right at your doorstep.
              </p>
            </div>

            {/* Loading Skeleton */}
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-3xl p-3 border border-[#E5EDF0]"
                  >
                    <Skeleton className="w-full h-60 rounded-2xl" />
                    <div className="p-3 space-y-3">
                      <Skeleton className="h-5 w-4/5" />
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-4 w-full" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-14 md:space-y-16">
                {groups.map((group) => (
                  <div key={group.key}>
                    {/* Section heading */}
                    <div className="mb-7 flex items-center gap-4">
                      <h2 className="font-['Manrope'] text-2xl md:text-[28px] font-extrabold tracking-tight text-[#173B59]">
                        {group.title}
                      </h2>
                      <div className="h-px flex-1 bg-[#E5EDF0]" />
                    </div>

                    {/* Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {group.items.map((doc: any, i: number) => (
                        <motion.article
                          key={doc.id}
                          initial={{ opacity: 0, y: 22 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, margin: "-40px" }}
                          transition={{
                            delay: (i % 4) * 0.07,
                            duration: 0.45,
                          }}
                          className="group flex flex-col bg-white rounded-3xl p-3 border border-[#E5EDF0] hover:border-[#16B5A4]/40 shadow-sm hover:shadow-xl hover:shadow-[#173B59]/[0.07] hover:-translate-y-1 transition-all duration-300"
                        >

                          {/* Photo (clean, nothing on top) */}
                          <div className="h-[250px] overflow-hidden rounded-2xl bg-[#EEF3F6]">
                            <img
                              src={
                                doc.image ||
                                "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=600&h=700&fit=crop"
                              }
                              alt={doc.name}
                              loading="lazy"
                              className="w-full h-full object-cover object-top group-hover:scale-[1.04] transition-transform duration-500"
                            />
                          </div>

                          {/* Details */}
                          <div className="flex flex-1 flex-col px-2 pt-4 pb-2">

                            <div className="flex items-start gap-1.5">
                              <h3 className="font-['Manrope'] font-extrabold text-[17px] leading-snug tracking-tight text-[#173B59]">
                                {doc.name}
                              </h3>
                              <BadgeCheck className="mt-0.5 w-[18px] h-[18px] text-[#16B5A4] flex-shrink-0" />
                            </div>

                            <p className="mt-1 text-[13px] font-semibold text-[#16B5A4]">
                              {doc.specialization || "Medical Professional"}
                            </p>

                            {/* Qualification + Experience */}
                            {(doc.qualification || doc.experience != null) && (
                              <div className="mt-3.5 flex flex-wrap gap-2">
                                {doc.qualification && (
                                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF3F6] px-2.5 py-1.5 text-[11.5px] font-bold text-[#173B59]">
                                    <GraduationCap className="w-3.5 h-3.5 text-[#16B5A4]" />
                                    {doc.qualification}
                                  </span>
                                )}
                                {doc.experience != null && (
                                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E4F7F3] px-2.5 py-1.5 text-[11.5px] font-bold text-[#119D91]">
                                    <Award className="w-3.5 h-3.5" />
                                    {doc.experience} Yrs Experience
                                  </span>
                                )}
                              </div>
                            )}

                            {/* Bio */}
                            {doc.bio && (
                              <p className="mt-3 text-[#718392] text-[13px] leading-6 line-clamp-2">
                                {doc.bio}
                              </p>
                            )}
                          </div>
                        </motion.article>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Empty State */}
            {!isLoading && groups.length === 0 && (
              <div className="bg-white border border-[#E5EDF0] rounded-3xl text-center py-20 px-6">
                <div className="mx-auto w-16 h-16 rounded-2xl bg-[#E4F7F3] flex items-center justify-center">
                  <Stethoscope className="w-8 h-8 text-[#16B5A4]" />
                </div>

                <h3 className="mt-5 font-['Manrope'] text-xl font-extrabold text-[#173B59]">
                  Our team is coming soon
                </h3>

                <p className="mt-2 text-[#718392] text-sm">
                  Our medical team profiles will be available here shortly.
                </p>
              </div>
            )}

          </div>
        </section>
      </div>
    </Layout>
  );
};

export default Doctors;