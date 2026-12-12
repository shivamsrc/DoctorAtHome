
import { useState } from "react";
import { motion } from "framer-motion";
import Layout from "@/components/Layout";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  HeartPulse,
  Users,
  GraduationCap,
  Stethoscope,
  UserRoundCheck,
  MapPin,
  MessageCircle,
  CheckCircle2,
  Clock3,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const WHATSAPP_NUMBER = "919203634407";

const opportunities = [
  {
    icon: Stethoscope,
    title: "Doctors",
    description:
      "Join our healthcare network and provide quality medical care to patients at their homes.",
  },
  {
    icon: HeartPulse,
    title: "Nursing Staff",
    description:
      "Help patients with professional nursing care, clinical support and compassionate service.",
  },
  {
    icon: UserRoundCheck,
    title: "Physiotherapists",
    description:
      "Support patients in recovery, rehabilitation and improving their quality of life.",
  },
  {
    icon: BriefcaseBusiness,
    title: "Healthcare Assistants",
    description:
      "Be part of our patient care team and make healthcare more accessible.",
  },
  {
    icon: GraduationCap,
    title: "Lab Technicians",
    description:
      "Contribute to reliable diagnostic services and home sample collection.",
  },
  {
    icon: Users,
    title: "Operations & Coordination",
    description:
      "Help coordinate appointments, support patients and manage daily operations.",
  },
];

const benefits = [
  {
    icon: HeartPulse,
    title: "Meaningful Work",
    description:
      "Make a real difference in people's lives through healthcare.",
  },
  {
    icon: Users,
    title: "Supportive Team",
    description:
      "Work with a team that values collaboration and respect.",
  },
  {
    icon: GraduationCap,
    title: "Growth Opportunities",
    description:
      "Develop your skills and grow with our healthcare network.",
  },
  {
    icon: Clock3,
    title: "Flexible Opportunities",
    description:
      "Explore opportunities based on your role and availability.",
  },
];

const applicationSteps = [
  {
    number: "01",
    title: "Share Your Details",
    description:
      "Tell us about yourself, your education and professional experience.",
  },
  {
    number: "02",
    title: "Connect on WhatsApp",
    description:
      "Your application details will be prepared in a WhatsApp message.",
  },
  {
    number: "03",
    title: "Send Your Resume",
    description:
      "Attach your updated resume in PDF format and send your application.",
  },
];

const reveal = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0 },
};

export default function WorkWithUs() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    position: "",
    qualification: "",
    experience: "",
    location: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const message = `Hello Doctor At Home Team,

I am interested in joining Doctor At Home, Bhopal.

Application Details:

Full Name: ${form.name}
Contact Number: ${form.phone}
Position Applying For: ${form.position}
Educational Qualification: ${form.qualification}
Work Experience: ${form.experience}
Current Location: ${form.location}

I would like to share my updated resume for your consideration.

Thank you.`;

    const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      message
    )}`;

    window.open(whatsappURL, "_blank", "noopener,noreferrer");
  };

  return (
    <Layout>
      <div className="min-h-screen overflow-hidden bg-[#F7F9FC] text-[#173B59]">

        {/* HERO */}
        <section className="relative px-5 pb-16 pt-14 md:px-10 md:pb-24 md:pt-20">
          <div className="mx-auto max-w-7xl">
            <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">

              <motion.div
                initial="hidden"
                animate="visible"
                variants={reveal}
                transition={{ duration: 0.7 }}
              >
                <div className="inline-flex items-center gap-2 rounded-full bg-[#E4F7F3] px-4 py-2 text-xs font-bold tracking-wide text-[#119D91] md:text-sm">
                  <HeartPulse size={16} />
                  CAREERS AT DOCTOR AT HOME 247
                </div>

                <h1 className="mt-7 font-['Manrope'] text-[42px] font-extrabold leading-[1.12] tracking-[-0.055em] text-[#173B59] sm:text-5xl lg:text-[66px]">
                  Grow with us.
                  <br />
                  Make a difference
                  <span className="text-[#16B5A4]"> together.</span>
                </h1>

                <p className="mt-7 max-w-xl text-base leading-8 text-[#718392] md:text-lg">
                  Be part of a team that believes in making healthcare more
                  accessible, personal and convenient. Bring your skills,
                  passion and compassion to Doctor At Home 247.
                </p>

                <div className="mt-9 flex flex-wrap gap-4">
                  <a
                    href="#apply"
                    className="inline-flex items-center gap-3 rounded-full bg-[#16B5A4] px-7 py-4 font-bold text-white shadow-lg shadow-[#16B5A4]/20 transition-all duration-300 hover:-translate-y-1 hover:bg-[#119D91]"
                  >
                    Explore Opportunities
                    <ArrowUpRight size={19} />
                  </a>

                  <a
                    href="#opportunities"
                    className="inline-flex items-center gap-2 rounded-full border border-[#DCE6EC] bg-white px-7 py-4 font-semibold text-[#173B59] transition-all hover:border-[#16B5A4]"
                  >
                    View Roles
                    <ArrowRight size={17} />
                  </a>
                </div>

                <div className="mt-10 flex items-center gap-3 text-sm text-[#718392]">
                  <MapPin size={18} className="text-[#16B5A4]" />
                  Opportunities in Bhopal, Madhya Pradesh
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8 }}
                className="relative"
              >
                <div className="absolute -right-5 -top-5 h-32 w-32 rounded-full bg-[#D9F5EF] blur-2xl" />

                <div className="relative overflow-hidden rounded-[30px] border border-[#E5EDF0] bg-white p-2 shadow-[0_20px_60px_rgba(23,59,89,0.10)]">
                  <img
                    src="https://images.unsplash.com/photo-1551601651-2a8555f1a136?auto=format&fit=crop&w=1100&q=85"
                    alt="Healthcare professionals working together"
                    className="h-[340px] w-full rounded-[24px] object-cover md:h-[470px]"
                  />

                  <div className="absolute inset-2 rounded-[24px] bg-gradient-to-t from-[#173B59]/65 via-transparent to-transparent" />

                  <div className="absolute bottom-7 left-7 right-7 text-white md:bottom-10 md:left-10">
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#B9F1E6]">
                      Together, we care
                    </span>
                    <h2 className="mt-3 font-['Manrope'] text-2xl font-bold md:text-3xl">
                      Be part of something meaningful.
                    </h2>
                    <p className="mt-2 text-sm text-white/80">
                      Your skills can help bring care closer to every home.
                    </p>
                  </div>
                </div>

                <div className="absolute -bottom-5 -left-3 flex items-center gap-3 rounded-2xl border border-[#E7EFF1] bg-white px-5 py-4 shadow-xl md:-left-7">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E4F7F3]">
                    <HeartPulse size={23} className="text-[#16B5A4]" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#173B59]">
                      People first
                    </p>
                    <p className="mt-1 text-xs text-[#82909B]">
                      A team that cares
                    </p>
                  </div>
                </div>
              </motion.div>

            </div>
          </div>
        </section>

        {/* INTRODUCTION */}
        <section className="bg-white px-5 py-20 md:px-10 md:py-28">
          <div className="mx-auto max-w-4xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#16B5A4]">
              Be Part of Our Journey
            </span>

            <h2 className="mt-5 font-['Manrope'] text-3xl font-extrabold tracking-[-0.04em] md:text-5xl">
              Great care begins with great people.
            </h2>

            <p className="mx-auto mt-6 max-w-3xl text-base leading-8 text-[#718392] md:text-lg">
              At Doctor At Home 247, we believe that every healthcare
              professional has the power to make a difference. We welcome
              dedicated individuals who want to contribute to a more
              accessible and thoughtful healthcare experience.
            </p>
          </div>
        </section>

        {/* WHY JOIN US */}
        <section className="px-5 py-20 md:px-10 md:py-28">
          <div className="mx-auto max-w-7xl">

            <div className="mb-14 max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#16B5A4]">
                Why join us
              </span>

              <h2 className="mt-5 font-['Manrope'] text-3xl font-extrabold tracking-[-0.04em] md:text-5xl">
                Work with purpose.
                <span className="text-[#16B5A4]"> Grow with people.</span>
              </h2>

              <p className="mt-5 leading-7 text-[#718392]">
                Be part of a healthcare team where your contribution matters
                and your work has a meaningful impact.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {benefits.map((item, index) => {
                const Icon = item.icon;

                return (
                  <motion.div
                    key={item.title}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={reveal}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="group rounded-[24px] border border-[#E5EDF0] bg-white p-7 shadow-[0_5px_25px_rgba(23,59,89,0.035)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(23,59,89,0.09)]"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E4F7F3] transition-colors group-hover:bg-[#16B5A4]">
                      <Icon
                        size={25}
                        className="text-[#16B5A4] transition-colors group-hover:text-white"
                      />
                    </div>

                    <h3 className="mt-7 font-['Manrope'] text-lg font-bold">
                      {item.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-[#718392]">
                      {item.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* OPPORTUNITIES */}
        <section
          id="opportunities"
          className="scroll-mt-24 bg-white px-5 py-20 md:px-10 md:py-28"
        >
          <div className="mx-auto max-w-7xl">

            <div className="mx-auto mb-14 max-w-2xl text-center">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#16B5A4]">
                Explore Opportunities
              </span>

              <h2 className="mt-5 font-['Manrope'] text-3xl font-extrabold tracking-[-0.04em] md:text-5xl">
                Find your place with us.
              </h2>

              <p className="mt-5 leading-7 text-[#718392]">
                We welcome passionate professionals across healthcare and
                support roles. Explore the opportunities below.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {opportunities.map((item, index) => {
                const Icon = item.icon;

                return (
                  <motion.div
                    key={item.title}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={reveal}
                    transition={{ duration: 0.5, delay: index * 0.08 }}
                    className="group rounded-[24px] border border-[#E5EDF0] bg-[#F7F9FC] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#BCE8DF] hover:bg-white hover:shadow-[0_18px_40px_rgba(23,59,89,0.09)]"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E4F7F3] transition-colors group-hover:bg-[#16B5A4]">
                        <Icon
                          size={25}
                          className="text-[#16B5A4] transition-colors group-hover:text-white"
                        />
                      </div>

                      <span className="text-xs font-bold tracking-widest text-[#A5B5BF]">
                        0{index + 1}
                      </span>
                    </div>

                    <h3 className="mt-7 font-['Manrope'] text-xl font-bold text-[#173B59]">
                      {item.title}
                    </h3>

                    <p className="mt-4 min-h-[72px] text-sm leading-7 text-[#718392]">
                      {item.description}
                    </p>

                    <a
                      href="#apply"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          position: item.title,
                        }))
                      }
                      className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#119D91] transition-all hover:gap-4"
                    >
                      Apply for this role
                      <ArrowRight size={17} />
                    </a>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* APPLICATION PROCESS */}
        <section className="px-5 py-20 md:px-10 md:py-28">
          <div className="mx-auto max-w-7xl">

            <div className="mb-14 text-center">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#16B5A4]">
                Getting Started
              </span>

              <h2 className="mt-5 font-['Manrope'] text-3xl font-extrabold tracking-[-0.04em] md:text-5xl">
                A simple way to get started.
              </h2>

              <p className="mx-auto mt-5 max-w-2xl leading-7 text-[#718392]">
                Our application process is simple. Share your details and
                connect with our team directly.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {applicationSteps.map((step, index) => (
                <motion.div
                  key={step.number}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={reveal}
                  transition={{ duration: 0.5, delay: index * 0.12 }}
                  className="rounded-[24px] border border-[#E5EDF0] bg-white p-8 shadow-[0_5px_25px_rgba(23,59,89,0.035)]"
                >
                  <span className="font-['Manrope'] text-4xl font-extrabold text-[#16B5A4]/35">
                    {step.number}
                  </span>

                  <h3 className="mt-6 font-['Manrope'] text-xl font-bold">
                    {step.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#718392]">
                    {step.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* APPLICATION FORM */}
        <section
          id="apply"
          className="scroll-mt-20 bg-white px-5 py-20 md:px-10 md:py-28"
        >
          <div className="mx-auto grid max-w-7xl items-start gap-12 lg:grid-cols-12 lg:gap-16">

            <div className="lg:col-span-5 lg:pt-8">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#16B5A4]">
                Start Your Journey
              </span>

              <h2 className="mt-5 font-['Manrope'] text-3xl font-extrabold leading-tight tracking-[-0.04em] md:text-5xl">
                Take the first step towards your next opportunity.
              </h2>

              <p className="mt-6 text-base leading-8 text-[#718392]">
                Interested in working with Doctor At Home 247? Share your
                details with us and our team will be able to connect with you.
              </p>

              <div className="mt-9 space-y-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E4F7F3]">
                    <CheckCircle2 size={21} className="text-[#16B5A4]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#173B59]">
                      Share your professional details
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-[#718392]">
                      Tell us about your qualification and experience.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E4F7F3]">
                    <MessageCircle size={21} className="text-[#16B5A4]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#173B59]">
                      Connect with our team
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-[#718392]">
                      Your application will be prepared in WhatsApp.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E4F7F3]">
                    <ShieldCheck size={21} className="text-[#16B5A4]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-[#173B59]">
                      Share your updated resume
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-[#718392]">
                      Attach your resume in PDF format before sending.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-9 flex items-center gap-3 text-sm text-[#718392]">
                <MapPin size={18} className="text-[#16B5A4]" />
                Bhopal, Madhya Pradesh
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-[28px] border border-[#E5EDF0] bg-[#F7F9FC] p-6 shadow-[0_12px_40px_rgba(23,59,89,0.06)] sm:p-9">

                <div className="mb-8">
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#16B5A4]">
                    Application Form
                  </span>

                  <h3 className="mt-3 font-['Manrope'] text-2xl font-extrabold text-[#173B59] md:text-3xl">
                    Tell us about yourself.
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#718392]">
                    Fill in the details below to get started.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">

                    <div>
                      <label className="mb-2 block text-sm font-bold text-[#173B59]">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        required
                        className="w-full rounded-xl border border-[#DCE6EC] bg-white px-4 py-3.5 text-sm text-[#173B59] outline-none transition placeholder:text-[#A5B5BF] focus:border-[#16B5A4] focus:ring-4 focus:ring-[#16B5A4]/10"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-bold text-[#173B59]">
                        Contact Number *
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="Enter mobile number"
                        pattern="[0-9+\-\s]{10,15}"
                        required
                        className="w-full rounded-xl border border-[#DCE6EC] bg-white px-4 py-3.5 text-sm text-[#173B59] outline-none transition placeholder:text-[#A5B5BF] focus:border-[#16B5A4] focus:ring-4 focus:ring-[#16B5A4]/10"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-bold text-[#173B59]">
                        Position Applying For *
                      </label>
                      <select
                        name="position"
                        value={form.position}
                        onChange={handleChange}
                        required
                        className="w-full rounded-xl border border-[#DCE6EC] bg-white px-4 py-3.5 text-sm text-[#173B59] outline-none transition focus:border-[#16B5A4] focus:ring-4 focus:ring-[#16B5A4]/10"
                      >
                        <option value="">Select a position</option>
                        {opportunities.map((item) => (
                          <option key={item.title} value={item.title}>
                            {item.title}
                          </option>
                        ))}
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-bold text-[#173B59]">
                        Educational Qualification *
                      </label>
                      <input
                        type="text"
                        name="qualification"
                        value={form.qualification}
                        onChange={handleChange}
                        placeholder="e.g. MBBS, B.Sc Nursing"
                        required
                        className="w-full rounded-xl border border-[#DCE6EC] bg-white px-4 py-3.5 text-sm text-[#173B59] outline-none transition placeholder:text-[#A5B5BF] focus:border-[#16B5A4] focus:ring-4 focus:ring-[#16B5A4]/10"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-bold text-[#173B59]">
                        Work Experience *
                      </label>
                      <select
                        name="experience"
                        value={form.experience}
                        onChange={handleChange}
                        required
                        className="w-full rounded-xl border border-[#DCE6EC] bg-white px-4 py-3.5 text-sm text-[#173B59] outline-none transition focus:border-[#16B5A4] focus:ring-4 focus:ring-[#16B5A4]/10"
                      >
                        <option value="">Select experience</option>
                        <option value="Fresher">Fresher</option>
                        <option value="Less than 1 year">Less than 1 year</option>
                        <option value="1–3 years">1–3 years</option>
                        <option value="3–5 years">3–5 years</option>
                        <option value="More than 5 years">
                          More than 5 years
                        </option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-bold text-[#173B59]">
                        Current Location *
                      </label>
                      <input
                        type="text"
                        name="location"
                        value={form.location}
                        onChange={handleChange}
                        placeholder="Enter your city or area"
                        required
                        className="w-full rounded-xl border border-[#DCE6EC] bg-white px-4 py-3.5 text-sm text-[#173B59] outline-none transition placeholder:text-[#A5B5BF] focus:border-[#16B5A4] focus:ring-4 focus:ring-[#16B5A4]/10"
                      />
                    </div>

                  </div>

                  {/* RESUME INSTRUCTION */}
                  <div className="flex items-start gap-4 rounded-2xl border border-[#D8F0E9] bg-[#EAF8F5] p-5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white">
                      <MessageCircle size={21} className="text-[#16B5A4]" />
                    </div>

                    <div>
                      <h4 className="font-bold text-[#173B59]">
                        One last step: Your resume
                      </h4>
                      <p className="mt-2 text-sm leading-7 text-[#718392]">
                        After WhatsApp opens, attach your updated resume in
                        PDF format and press Send to submit your application.
                      </p>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-3 rounded-full bg-[#16B5A4] px-7 py-4 font-bold text-white shadow-lg shadow-[#16B5A4]/20 transition-all duration-300 hover:-translate-y-1 hover:bg-[#119D91]"
                  >
                    <MessageCircle size={19} />
                    Submit Application via WhatsApp
                    <ArrowUpRight size={19} />
                  </button>

                  <p className="text-center text-xs leading-6 text-[#82909B]">
                    Your details will be prepared in WhatsApp. You must press
                    Send there to submit your application.
                  </p>
                </form>
              </div>
            </div>

          </div>
        </section>

        {/* FINAL CTA */}
        <section className="px-5 py-20 md:px-10 md:py-24">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[30px] bg-[#173B59] md:rounded-[38px]">

            <div className="absolute -right-20 -top-32 h-[420px] w-[420px] rounded-full border border-white/10" />
            <div className="absolute -right-5 -top-20 h-[290px] w-[290px] rounded-full border border-white/10" />
            <div className="absolute -bottom-48 -left-20 h-[350px] w-[350px] rounded-full bg-[#16B5A4]/10 blur-3xl" />

            <div className="relative z-10 grid items-center gap-10 px-8 py-14 md:px-14 md:py-20 lg:grid-cols-12 lg:px-16">

              <div className="lg:col-span-8">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#71D8C8]">
                  <Sparkles size={16} />
                  Your next chapter starts here
                </div>

                <h2 className="mt-6 max-w-3xl font-['Manrope'] text-3xl font-extrabold leading-[1.15] tracking-[-0.045em] text-white md:text-5xl lg:text-[54px]">
                  Let's make healthcare better, together.
                </h2>

                <p className="mt-6 max-w-xl text-base leading-8 text-white/70 md:text-lg">
                  Have questions about joining our team? Connect with us
                  directly and take the next step in your professional journey.
                </p>
              </div>

              <div className="flex flex-col gap-4 sm:flex-row lg:col-span-4 lg:flex-col">
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                    "Hello Doctor At Home Team, I would like to know more about career opportunities."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-3 rounded-full bg-[#16B5A4] px-7 py-4 font-bold text-white shadow-lg transition-all hover:-translate-y-1 hover:bg-[#119D91]"
                >
                  Talk to Our Team
                  <ArrowUpRight size={19} />
                </a>

                <a
                  href="#apply"
                  className="inline-flex items-center justify-center gap-3 rounded-full border border-white/25 px-7 py-4 font-semibold text-white transition-all hover:bg-white/10"
                >
                  Apply Now
                  <ArrowRight size={18} />
                </a>
              </div>

            </div>
          </div>
        </section>

      </div>
    </Layout>
  );
}
