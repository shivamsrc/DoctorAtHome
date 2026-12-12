
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  HeartHandshake,
  ShieldCheck,
  Clock3,
  Stethoscope,
  MapPin,
  HeartPulse,
  Target,
  Eye,
  Plus,
  Minus,
  MessageCircle,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import Layout from "@/components/Layout";

const founders = [
  {
    name: "Dr. Suraj Kumar",
    role: "Founder",
    image: "/images/suraj-kumar.png",
    description:
      "Committed to building a more accessible and convenient healthcare experience for individuals and families.",
  },
  {
    name: "Dr. Mohit Saad",
    role: "Founder",
    image: "/images/mohit-saad.png",
    description:
      "Believes in bringing a more personal approach to healthcare, where every individual feels valued and cared for.",
  },
];

const values = [
  {
    icon: HeartHandshake,
    number: "01",
    title: "Compassion first",
    description:
      "We believe every individual deserves to be treated with kindness, respect and genuine attention.",
  },
  {
    icon: ShieldCheck,
    number: "02",
    title: "Trust & transparency",
    description:
      "We aim to build lasting relationships through honest communication and responsible care.",
  },
  {
    icon: Clock3,
    number: "03",
    title: "Convenience matters",
    description:
      "We want to make accessing healthcare simpler and more comfortable for patients and their families.",
  },
];

const faqs = [
  {
    question: "What is Doctor at Home 247?",
    answer:
      "Doctor at Home 247 is a home healthcare service based in Bhopal. We aim to make healthcare more accessible by helping individuals and families connect with healthcare services at home.",
  },
  {
    question: "Which areas do you serve?",
    answer:
      "We currently focus on serving patients in Bhopal, Madhya Pradesh. Contact our team to confirm service availability in your particular area.",
  },
  {
    question: "How can I book a home healthcare service?",
    answer:
      "You can use the Book Appointment option on our website to submit your request. Our team will get in touch to discuss your requirement and confirm the next steps.",
  },
  {
    question: "Can I request a specific doctor?",
    answer:
      "You can share your preference while making an appointment request. Our team will check availability and guide you accordingly.",
  },
  {
    question: "How will I know if my booking is confirmed?",
    answer:
      "After receiving your request, our team will contact you to discuss availability and appointment details. Please wait for confirmation before assuming your appointment is scheduled.",
  },
  {
    question: "How can I contact Doctor at Home 247?",
    answer:
      "You can reach our team through the Contact Us page on our website. Our team can help you with appointment requests and service-related questions.",
  },
];

const reveal = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0 },
};

export default function About() {
  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  return (
    <Layout>
      <div className="min-h-screen bg-[#F7F9FC] text-[#173B59] overflow-hidden">

        {/* HERO */}
        <section className="relative pt-14 md:pt-20 pb-16 md:pb-24 px-5 md:px-10">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">

              <motion.div
                initial="hidden"
                animate="visible"
                variants={reveal}
                transition={{ duration: 0.7 }}
              >
                <div className="inline-flex items-center gap-2 rounded-full bg-[#E4F7F3] text-[#119D91] px-4 py-2 text-xs md:text-sm font-bold tracking-wide">
                  <HeartPulse size={16} />
                  ABOUT DOCTOR AT HOME 247
                </div>

                <h1 className="mt-7 font-['Manrope'] text-[42px] sm:text-5xl lg:text-[66px] leading-[1.12] font-extrabold tracking-[-0.055em] text-[#173B59]">
                  Healthcare that
                  <br />
                  comes closer
                  <span className="text-[#16B5A4]"> to you.</span>
                </h1>

                <p className="mt-7 max-w-xl text-[#667887] text-base md:text-lg leading-8">
                  We believe healthcare should be accessible, convenient
                  and centred around people. Our aim is to bring care
                  closer to you and your family.
                </p>

                <div className="mt-9 flex flex-wrap gap-4">
                  <Link
                    to="/appointment"
                    className="inline-flex items-center gap-3 rounded-full bg-[#16B5A4] px-7 py-4 text-white font-bold shadow-lg shadow-[#16B5A4]/20 hover:bg-[#119D91] hover:-translate-y-1 transition-all duration-300"
                  >
                    Book Appointment
                    <ArrowUpRight size={19} />
                  </Link>

                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 rounded-full border border-[#DCE6EC] bg-white px-7 py-4 font-semibold text-[#173B59] hover:border-[#16B5A4] transition-all"
                  >
                    Contact Us
                    <ArrowRight size={17} />
                  </Link>
                </div>

                <div className="mt-10 flex items-center gap-3 text-sm text-[#718392]">
                  <MapPin size={18} className="text-[#16B5A4]" />
                  Serving people in Bhopal
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8 }}
                className="relative"
              >
                <div className="absolute -top-5 -right-4 w-28 h-28 rounded-full bg-[#D9F5EF] blur-2xl" />

                <div className="relative rounded-[30px] overflow-hidden bg-white border border-[#E5EDF0] shadow-[0_20px_60px_rgba(23,59,89,0.10)]">
                  <img
                    src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1200&q=85"
                    alt="Healthcare professional caring for a patient"
                    className="w-full h-[340px] md:h-[470px] object-cover"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#173B59]/65 via-transparent to-transparent" />

                  <div className="absolute bottom-0 left-0 right-0 p-7 md:p-9 text-white">
                    <span className="text-xs uppercase tracking-[0.2em] text-[#B9F1E6] font-bold">
                      Our commitment
                    </span>
                    <h2 className="mt-3 text-2xl md:text-3xl font-bold font-['Manrope']">
                      Care at your doorstep.
                    </h2>
                    <p className="mt-2 text-sm text-white/80">
                      A more convenient way to access healthcare.
                    </p>
                  </div>
                </div>

                <div className="absolute -bottom-5 -left-3 md:-left-7 bg-white border border-[#E7EFF1] shadow-xl rounded-2xl px-5 py-4 flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-[#E4F7F3] flex items-center justify-center">
                    <HeartPulse className="text-[#16B5A4]" size={23} />
                  </div>
                  <div>
                    <p className="font-bold text-[#173B59] text-sm">
                      People first
                    </p>
                    <p className="text-xs text-[#82909B] mt-1">
                      Healthcare with compassion
                    </p>
                  </div>
                </div>
              </motion.div>

            </div>
          </div>
        </section>

        {/* WHO WE ARE */}
        <section className="py-20 md:py-28 px-5 md:px-10 bg-white">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-20">

            <div className="lg:col-span-4">
              <span className="text-[#16B5A4] font-bold uppercase tracking-[0.18em] text-xs">
                Who we are
              </span>

              <h2 className="mt-5 font-['Manrope'] text-3xl md:text-4xl font-extrabold leading-tight tracking-tight">
                Making healthcare feel closer to home.
              </h2>
            </div>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={reveal}
              transition={{ duration: 0.6 }}
              className="lg:col-span-8"
            >
              <p className="text-xl md:text-2xl leading-relaxed font-semibold text-[#244D69]">
                Healthcare is not just about treatment. It is about
                people, families, comfort and the confidence of knowing
                that care is within reach.
              </p>

              <p className="mt-7 text-[#718392] leading-8 text-base md:text-lg">
                Doctor at Home 247 was built around a simple idea:
                make accessing healthcare more convenient. We aim to
                connect individuals and families with home healthcare
                services while keeping their comfort and needs at the centre.
              </p>

              <p className="mt-5 text-[#718392] leading-8 text-base md:text-lg">
                Our focus is on creating a thoughtful experience for
                people seeking healthcare at home, with personal attention
                and a commitment to making care more accessible.
              </p>
            </motion.div>

          </div>
        </section>

        {/* MISSION & VISION */}
        <section className="py-20 md:py-28 px-5 md:px-10">
          <div className="max-w-7xl mx-auto">

            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-[#16B5A4] font-bold uppercase tracking-[0.18em] text-xs">
                Our purpose
              </span>
              <h2 className="mt-5 font-['Manrope'] text-3xl md:text-5xl font-extrabold tracking-[-0.04em]">
                What drives us forward.
              </h2>
              <p className="mt-5 text-[#718392] leading-7">
                A clear purpose and a shared vision shape the way we
                approach healthcare.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">

              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={reveal}
                transition={{ duration: 0.6 }}
                className="relative overflow-hidden rounded-[28px] bg-[#173B59] p-8 md:p-12 text-white min-h-[330px] flex flex-col justify-between"
              >
                <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full border border-white/10" />

                <div className="relative">
                  <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center">
                    <Target size={27} className="text-[#71D8C8]" />
                  </div>

                  <span className="block mt-7 text-xs uppercase tracking-[0.2em] text-[#71D8C8] font-bold">
                    Our Mission
                  </span>

                  <h3 className="mt-4 font-['Manrope'] text-2xl md:text-3xl font-bold leading-snug">
                    Making quality healthcare more accessible.
                  </h3>

                  <p className="mt-5 text-white/70 leading-8 text-sm md:text-base max-w-lg">
                    Our mission is to simplify access to healthcare by
                    bringing essential services closer to people, while
                    keeping compassion, convenience and patient needs
                    at the heart of every interaction.
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={reveal}
                transition={{ duration: 0.6, delay: 0.12 }}
                className="relative overflow-hidden rounded-[28px] bg-[#E4F7F3] p-8 md:p-12 text-[#173B59] min-h-[330px] flex flex-col justify-between"
              >
                <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full border border-[#16B5A4]/15" />

                <div className="relative">
                  <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center">
                    <Eye size={27} className="text-[#16B5A4]" />
                  </div>

                  <span className="block mt-7 text-xs uppercase tracking-[0.2em] text-[#119D91] font-bold">
                    Our Vision
                  </span>

                  <h3 className="mt-4 font-['Manrope'] text-2xl md:text-3xl font-bold leading-snug">
                    A future where care feels closer to everyone.
                  </h3>

                  <p className="mt-5 text-[#607A82] leading-8 text-sm md:text-base max-w-lg">
                    Our vision is to build a more connected and convenient
                    healthcare experience where individuals and families
                    can access the care they need with greater comfort
                    and confidence.
                  </p>
                </div>
              </motion.div>

            </div>
          </div>
        </section>

        {/* CORE VALUES */}
        <section className="py-20 md:py-28 px-5 md:px-10 bg-white">
          <div className="max-w-7xl mx-auto">

            <div className="max-w-2xl mb-14">
              <span className="text-[#16B5A4] font-bold uppercase tracking-[0.18em] text-xs">
                Our approach
              </span>

              <h2 className="mt-5 font-['Manrope'] text-3xl md:text-5xl font-extrabold tracking-[-0.04em]">
                The values behind our care.
              </h2>

              <p className="mt-5 text-[#718392] leading-7">
                The principles that guide the way we think about
                healthcare and the people we serve.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-5">
              {values.map((item, index) => {
                const Icon = item.icon;

                return (
                  <motion.div
                    key={item.number}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={reveal}
                    transition={{ duration: 0.5, delay: index * 0.12 }}
                    className="group border border-[#E5EDF0] rounded-[24px] p-7 md:p-9 shadow-[0_5px_25px_rgba(23,59,89,0.035)] hover:shadow-[0_18px_40px_rgba(23,59,89,0.09)] hover:-translate-y-1 transition-all duration-300"
                  >
                    <div className="flex justify-between items-center">
                      <div className="w-14 h-14 rounded-2xl bg-[#E4F7F3] flex items-center justify-center group-hover:bg-[#16B5A4] transition-colors">
                        <Icon
                          size={25}
                          className="text-[#16B5A4] group-hover:text-white transition-colors"
                        />
                      </div>
                      <span className="text-sm font-bold text-[#A5B5BF]">
                        {item.number}
                      </span>
                    </div>

                    <h3 className="mt-9 text-xl font-bold font-['Manrope']">
                      {item.title}
                    </h3>

                    <p className="mt-4 text-[#718392] leading-7 text-sm md:text-base">
                      {item.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FOUNDERS */}
        <section className="py-20 md:py-28 px-5 md:px-10">
          <div className="max-w-7xl mx-auto">

            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-[#16B5A4] font-bold uppercase tracking-[0.18em] text-xs">
                The people behind the vision
              </span>

              <h2 className="mt-5 font-['Manrope'] text-3xl md:text-5xl font-extrabold tracking-[-0.04em]">
                Meet our founders.
              </h2>

              <p className="mt-5 text-[#718392] leading-7">
                United by a shared vision to make healthcare more
                accessible, personal and convenient.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-7 max-w-5xl mx-auto">
              {founders.map((founder, index) => (
                <motion.article
                  key={founder.name}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={reveal}
                  transition={{ duration: 0.6, delay: index * 0.15 }}
                  className="group bg-white rounded-[26px] border border-[#E5EDF0] p-3 shadow-[0_8px_30px_rgba(23,59,89,0.06)] hover:shadow-[0_18px_45px_rgba(23,59,89,0.12)] transition-all duration-300"
                >
                  <div className="relative h-[310px] sm:h-[370px] overflow-hidden rounded-[20px] bg-[#F0F3F5]">
                    <img
                      src={founder.image}
                      alt={founder.name}
                      className="w-full h-full object-cover object-top group-hover:scale-[1.035] transition-transform duration-700"
                    />

                    <div className="absolute top-4 left-4 rounded-full bg-[#16B5A4] text-white px-4 py-2 text-xs font-bold shadow-lg flex items-center gap-2">
                      <Stethoscope size={14} />
                      Founder
                    </div>
                  </div>

                  <div className="px-4 pt-5 pb-6">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-['Manrope'] text-xl md:text-2xl font-extrabold tracking-tight text-[#173B59]">
                        {founder.name}
                      </h3>

                      <CheckCircle2
                        size={21}
                        className="shrink-0 text-[#16B5A4]"
                      />
                    </div>

                    <p className="mt-3 text-sm md:text-base leading-7 text-[#718392]">
                      {founder.description}
                    </p>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-20 md:py-28 px-5 md:px-10 bg-white">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 lg:gap-20">

            <div className="lg:col-span-4">
              <span className="text-[#16B5A4] font-bold uppercase tracking-[0.18em] text-xs">
                FAQs
              </span>

              <h2 className="mt-5 font-['Manrope'] text-3xl md:text-5xl font-extrabold tracking-[-0.045em] leading-tight">
                Questions?
                <span className="text-[#16B5A4]"> We've got answers.</span>
              </h2>

              <p className="mt-6 text-[#718392] leading-8">
                Find answers to some common questions about Doctor at
                Home 247 and how to get in touch with our team.
              </p>

              <div className="mt-9 rounded-2xl bg-[#EAF8F5] p-6">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
                  <MessageCircle size={23} className="text-[#16B5A4]" />
                </div>

                <h3 className="mt-5 font-bold text-lg">
                  Still have questions?
                </h3>

                <p className="mt-2 text-sm text-[#718392] leading-6">
                  Our team can help you with your queries and appointment
                  requests.
                </p>

                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 mt-5 text-[#119D91] font-bold text-sm hover:gap-4 transition-all"
                >
                  Contact our team
                  <ArrowRight size={17} />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="border-t border-[#E5EDF0]">
                {faqs.map((faq, index) => {
                  const isOpen = activeFaq === index;

                  return (
                    <div
                      key={faq.question}
                      className="border-b border-[#E5EDF0]"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setActiveFaq(isOpen ? null : index)
                        }
                        aria-expanded={isOpen}
                        className="w-full flex items-center justify-between gap-5 py-6 text-left group"
                      >
                        <span
                          className={`font-semibold text-base md:text-lg transition-colors ${
                            isOpen
                              ? "text-[#119D91]"
                              : "text-[#173B59]"
                          }`}
                        >
                          {faq.question}
                        </span>

                        <span
                          className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center transition-all ${
                            isOpen
                              ? "bg-[#16B5A4] text-white"
                              : "bg-[#EAF0F3] text-[#173B59] group-hover:bg-[#DDF5EF]"
                          }`}
                        >
                          {isOpen ? <Minus size={17} /> : <Plus size={17} />}
                        </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25 }}
                            className="overflow-hidden"
                          >
                            <p className="pb-6 pr-10 text-[#718392] text-sm md:text-base leading-7 max-w-2xl">
                              {faq.answer}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </section>

        {/* FINAL CTA */}
        <section className="px-5 md:px-10 py-20 md:py-24">
          <div className="max-w-7xl mx-auto relative overflow-hidden rounded-[30px] md:rounded-[38px] bg-[#173B59]">

            <div className="absolute -right-20 -top-32 w-[420px] h-[420px] rounded-full border border-white/10" />
            <div className="absolute -right-5 -top-20 w-[290px] h-[290px] rounded-full border border-white/10" />
            <div className="absolute -left-20 -bottom-48 w-[350px] h-[350px] rounded-full bg-[#16B5A4]/10 blur-3xl" />

            <div className="relative z-10 grid lg:grid-cols-12 gap-10 items-center px-8 md:px-14 lg:px-16 py-14 md:py-20">

              <div className="lg:col-span-8">
                <div className="inline-flex items-center gap-2 text-[#71D8C8] text-xs uppercase tracking-[0.2em] font-bold">
                  <Sparkles size={16} />
                  Your care, our commitment
                </div>

                <h2 className="mt-6 text-white font-['Manrope'] text-3xl md:text-5xl lg:text-[54px] font-extrabold tracking-[-0.045em] leading-[1.15] max-w-3xl">
                  Because your health deserves to come first.
                </h2>

                <p className="mt-6 text-white/70 text-base md:text-lg leading-8 max-w-xl">
                  Whenever you need healthcare support, take the first
                  step towards a more convenient care experience with
                  Doctor at Home 247.
                </p>
              </div>

              <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-4 lg:items-start">
                <Link
                  to="/appointment"
                  className="w-full sm:w-auto lg:w-full inline-flex items-center justify-center gap-3 bg-[#16B5A4] text-white px-7 py-4 rounded-full font-bold hover:bg-[#119D91] hover:-translate-y-1 transition-all shadow-lg shadow-black/10"
                >
                  Book an Appointment
                  <ArrowUpRight size={19} />
                </Link>

                <Link
                  to="/contact"
                  className="w-full sm:w-auto lg:w-full inline-flex items-center justify-center gap-3 border border-white/25 text-white px-7 py-4 rounded-full font-semibold hover:bg-white/10 transition-all"
                >
                  Talk to Our Team
                  <ArrowRight size={18} />
                </Link>
              </div>

            </div>
          </div>
        </section>

      </div>
    </Layout>
  );
}
