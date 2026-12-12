
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import Layout from "@/components/Layout";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Award,
  Stethoscope,
  CheckCircle2,
  HeartPulse,
} from "lucide-react";

const Doctors = () => {
  const { data: doctors, isLoading } = useQuery({
    queryKey: ["doctors"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("doctors")
        .select("*")
        .order("created_at");

      if (error) throw error;
      return data;
    },
  });

  return (
    <Layout>
      <div className="min-h-screen bg-[#F7F9FC] text-[#173B59]">

        {/* Doctors Section */}
        <section className="py-16 md:py-24">
          <div className="max-w-[1280px] mx-auto px-6 md:px-8">

            {/* Heading */}
            <div className="mb-12 md:mb-16">
              <div className="inline-flex items-center gap-2 text-[#16B5A4] font-bold uppercase tracking-[0.18em] text-xs">
                <HeartPulse className="w-4 h-4" />
                Our Medical Team
              </div>

              <h1 className="mt-5 font-['Manrope'] text-[42px] sm:text-5xl lg:text-[60px] leading-[1.12] font-extrabold tracking-[-0.055em] text-[#173B59]">
                Meet Our{" "}
                <span className="text-[#16B5A4]">Doctors.</span>
              </h1>

              <p className="mt-5 text-[#718392] text-base md:text-lg leading-8 max-w-2xl">
                Meet our dedicated medical professionals committed to
                delivering reliable, compassionate and quality healthcare
                right at your doorstep.
              </p>
            </div>

            {/* Loading Skeleton */}
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-[26px] p-3 border border-[#E5EDF0]"
                  >
                    <Skeleton className="w-full h-80 rounded-2xl" />
                    <div className="p-4 space-y-3">
                      <Skeleton className="h-6 w-4/5" />
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-4 w-full" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Doctors Grid */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                {doctors?.map((doc, i) => (
                  <motion.article
                    key={doc.id}
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{
                      delay: (i % 3) * 0.08,
                      duration: 0.5,
                    }}
                    className="group bg-white rounded-[26px] overflow-hidden border border-[#E5EDF0] hover:border-[#16B5A4]/40 shadow-sm hover:shadow-xl hover:shadow-[#173B59]/[0.06] transition-all duration-300"
                  >

                    {/* Doctor Image */}
                    <div className="relative m-3 h-[320px] overflow-hidden rounded-[20px] bg-[#EEF3F6]">
                      <img
                        src={
                          doc.image ||
                          "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=600&h=700&fit=crop"
                        }
                        alt={doc.name}
                        loading="lazy"
                        className="w-full h-full object-cover object-top group-hover:scale-[1.04] transition-transform duration-500"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-[#173B59]/30 to-transparent" />

                      {/* Doctor Badge */}
                      <div className="absolute top-4 left-4">
                        <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/95 backdrop-blur-sm text-[#173B59] text-xs font-bold shadow-sm">
                          <Stethoscope className="w-3.5 h-3.5 text-[#16B5A4]" />
                          Doctor
                        </span>
                      </div>

                      {/* Experience */}
                      {doc.experience != null && (
                        <div className="absolute top-4 right-4">
                          <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/95 backdrop-blur-sm text-[#173B59] text-xs font-bold shadow-sm">
                            <Award className="w-3.5 h-3.5 text-[#16B5A4]" />
                            {doc.experience} Years
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Doctor Details */}
                    <div className="px-5 pt-3 pb-6">

                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-['Manrope'] font-extrabold text-xl tracking-tight text-[#173B59]">
                          {doc.name}
                        </h2>

                        <CheckCircle2 className="w-[18px] h-[18px] text-[#16B5A4] flex-shrink-0" />
                      </div>

                      {/* Founder Designation */}
                      <div className="mt-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E4F7F3] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#119D91]">
                          <HeartPulse className="w-3.5 h-3.5" />
                          Founder
                        </span>
                      </div>

                      {/* Specialization */}
                      <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-[#16B5A4]">
                        <Stethoscope className="w-4 h-4 flex-shrink-0" />
                        {doc.specialization || "Medical Professional"}
                      </div>

                      {/* Bio */}
                      {doc.bio && (
                        <p className="mt-3 text-[#718392] text-sm leading-7 line-clamp-3">
                          {doc.bio}
                        </p>
                      )}

                      <div className="mt-5 pt-4 border-t border-[#E5EDF0]">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#718392]">
                          <CheckCircle2 className="w-4 h-4 text-[#16B5A4]" />
                          Doctor At Home
                        </span>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}

            {/* Empty State */}
            {!isLoading && (!doctors || doctors.length === 0) && (
              <div className="bg-white border border-[#E5EDF0] rounded-[26px] text-center py-20 px-6">
                <div className="mx-auto w-16 h-16 rounded-2xl bg-[#E4F7F3] flex items-center justify-center">
                  <Stethoscope className="w-8 h-8 text-[#16B5A4]" />
                </div>

                <h3 className="mt-5 font-['Manrope'] text-xl font-extrabold text-[#173B59]">
                  Doctors coming soon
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
