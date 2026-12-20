
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  Plus,
  Minus,
  CalendarCheck,
  Stethoscope,
  FileText,
  HeartHandshake,
  ShieldCheck,
  Clock3,
} from "lucide-react";
import Layout from "@/components/Layout";
import teamPhoto from "@/assets/team-photo.jpg";

const founders = [
  {
    name: "Dr. Suraj Kumar",
    role: "Founder",
    image: "/images/suraj-kumar.png",
    description:
      "Committed to building a more accessible and convenient healthcare experience, helping individuals and families receive care with greater comfort and confidence.",
  },
  {
    name: "Dr. Mohit Saad",
    role: "Founder",
    image: "/images/mohit-saad.png",
    description:
      "Believes in making healthcare more personal and approachable, where every individual feels valued, respected and supported.",
  },
];

const steps = [
  {
    icon: CalendarCheck,
    number: "01",
    title: "Book Your Service",
    description:
      "Submit your appointment request through our website with your details, location and healthcare requirements.",
  },
  {
    icon: Stethoscope,
    number: "02",
    title: "We Connect With You",
    description:
      "Our team contacts you to understand your needs, discuss availability and coordinate your requested service.",
  },
  {
    icon: FileText,
    number: "03",
    title: "Receive Care at Home",
    description:
      "Once your appointment is confirmed, the assigned healthcare professional visits you at home. Relevant appointment records are shared as applicable.",
  },
];

const promise = [
  {
    title: "Our Mission",
    text:
      "To simplify access to healthcare by bringing essential healthcare services closer to people. We put compassion, convenience and individual needs at the heart of every interaction.",
  },
  {
    title: "Our Vision",
    text:
      "To create a more connected and accessible healthcare experience where individuals and families can find convenient care solutions with greater comfort and confidence.",
  },
  {
    title: "Our Values",
    text:
      "Compassion, trust, respect and convenience guide everything we do. We believe every individual deserves to be treated with kindness, dignity and honest communication.",
  },
];

const highlights = [
  {
    icon: HeartHandshake,
    title: "People First",
    description:
      "We put individual needs, comfort and dignity at the centre of our approach.",
  },
  {
    icon: Clock3,
    title: "Convenience",
    description:
      "We make accessing healthcare services easier from the comfort of home.",
  },
  {
    icon: ShieldCheck,
    title: "Trust & Transparency",
    description:
      "We value clear communication and a straightforward service experience.",
  },
  {
    icon: Stethoscope,
    title: "Connected Care",
    description:
      "We help individuals and families connect with suitable healthcare services.",
  },
];

const faqs = [
  {
    question: "What is Doctor at Home 247?",
    answer:
      "Doctor at Home 247 is a home healthcare service based in Bhopal, Madhya Pradesh. We aim to make healthcare more accessible by helping individuals and families connect with healthcare services at home.",
  },
  {
    question: "Which areas do you serve?",
    answer:
      "We currently focus on serving patients in Bhopal, Madhya Pradesh. Contact our team to confirm service availability in your particular area.",
  },
  {
    question: "What services are available through DoctorAtHome?",
    answer:
      "Our services include doctor home visits, nursing and elder care, physiotherapy at home and lab tests at home. Availability may vary depending on your location and requirements.",
  },
  {
    question: "How can I book a home healthcare service?",
    answer:
      "Visit our website and select the Book Appointment option. Submit your details and service requirements. Our team will contact you to discuss availability and the next steps.",
  },
  {
    question: "How will I know if my booking is confirmed?",
    answer:
      "After receiving your request, our team will contact you to discuss availability and appointment details. Your booking is confirmed only after receiving confirmation from our team.",
  },
  {
    question: "Can I contact your team before booking?",
    answer:
      "Yes. You can contact our team through the contact details available on our website to discuss your requirements and ask about service availability.",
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

        {/* HERO SECTION */}
        <section className="pt-14 md:pt-24 pb-16 md:pb-28 px-5 md:px-10">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">

              <motion.div
                initial="hidden"
                animate="visible"
                variants={reveal}
                transition={{ duration: 0.7 }}
              >
                <span className="inline-flex items-center gap-2 rounded-full bg-[#E4F7F3] px-4 py-2 text-sm font-bold text-[#119D91]">
                  <span className="w-2 h-2 rounded-full bg-[#16B5A4]" />
                  ABOUT DOCTOR AT HOME 247
                </span>

                <h1 className="mt-7 font-['Manrope'] text-[40px] sm:text-5xl lg:text-[64px] leading-[1.1] font-extrabold tracking-[-0.055em] text-[#173B59]">
                  Healthcare that
                  <br />
                  comes closer
                  <span className="text-[#16B5A4]"> to you.</span>
                </h1>

                <p className="mt-7 max-w-xl text-[#667887] text-base md:text-lg leading-8">
                  We believe healthcare should be accessible, convenient and
                  centred around people. Our aim is to bring care closer to you
                  and your family, in the comfort of your home.
                </p>

                <div className="mt-8 flex items-center gap-3 text-sm md:text-base text-[#718392]">
                  <MapPin size={20} className="text-[#16B5A4]" />
                  Serving individuals and families in Bhopal
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8 }}
              >
                <div className="rounded-[26px] md:rounded-[32px] overflow-hidden bg-white border border-[#E5EDF0] p-2 md:p-3 shadow-[0_20px_60px_rgba(23,59,89,0.10)]">
                  <img
                    src={teamPhoto}
                    alt="The Doctor at Home 247 team"
                    className="w-full aspect-[4/3] object-cover object-[50%_55%] rounded-[20px] md:rounded-[24px]"
                  />
                </div>
              </motion.div>

            </div>
          </div>
        </section>

        {/* WHO WE ARE */}
        <section className="py-20 md:py-28 px-5 md:px-10 bg-white">
          <div className="max-w-5xl mx-auto text-center">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={reveal}
              transition={{ duration: 0.6 }}
            >
              <span className="text-sm font-bold tracking-[0.16em] uppercase text-[#16B5A4]">
                WHO WE ARE
              </span>

              <h2 className="mt-5 font-['Manrope'] text-2xl md:text-4xl leading-snug md:leading-[1.35] font-bold tracking-tight text-[#173B59]">
                Healthcare is not just about treatment. It is about people,
                families, comfort and the confidence of knowing that care is
                within reach.
              </h2>

              <p className="mt-8 max-w-3xl mx-auto text-[#718392] leading-8 text-base md:text-lg">
                Doctor at Home 247 was built around a simple idea: make
                accessing healthcare more convenient. We connect individuals
                and families with home healthcare services while keeping their
                comfort and needs at the centre.
              </p>

              <p className="mt-5 max-w-3xl mx-auto text-[#718392] leading-8 text-base md:text-lg">
                From doctor home visits to nursing support, physiotherapy and
                lab tests, we aim to simplify the way people access healthcare
                in their everyday lives.
              </p>
            </motion.div>
          </div>
        </section>

        {/* OUR APPROACH */}
        <section className="py-20 md:py-24 px-5 md:px-10">
          <div className="max-w-7xl mx-auto">

            <div className="max-w-2xl mb-12">
              <span className="text-sm font-bold tracking-[0.16em] uppercase text-[#16B5A4]">
                THE WAY WE WORK
              </span>

              <h2 className="mt-4 font-['Manrope'] text-3xl md:text-5xl font-extrabold tracking-[-0.04em]">
                Care built around people.
              </h2>

              <p className="mt-5 text-[#718392] leading-8 text-base md:text-lg">
                Every family has different healthcare needs. Our approach is
                designed to make finding and accessing care a simpler
                experience.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {highlights.map((item, index) => {
                const Icon = item.icon;

                return (
                  <motion.div
                    key={item.title}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={reveal}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="bg-white border border-[#E5EDF0] rounded-[24px] p-7 shadow-[0_5px_25px_rgba(23,59,89,0.035)] hover:shadow-[0_18px_40px_rgba(23,59,89,0.09)] hover:-translate-y-1 transition-all duration-300"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-[#E4F7F3] flex items-center justify-center">
                      <Icon size={25} className="text-[#16B5A4]" />
                    </div>

                    <h3 className="mt-7 text-xl font-bold font-['Manrope']">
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

        {/* HOW IT WORKS */}
        <section className="py-20 md:py-28 px-5 md:px-10 bg-white">
          <div className="max-w-7xl mx-auto">

            <div className="max-w-2xl mb-12 md:mb-16">
              <span className="text-sm font-bold tracking-[0.16em] uppercase text-[#16B5A4]">
                SIMPLE & CONVENIENT
              </span>

              <h2 className="mt-4 font-['Manrope'] text-3xl md:text-5xl font-extrabold tracking-[-0.04em]">
                How it works.
              </h2>

              <p className="mt-5 text-[#718392] leading-7 md:text-lg">
                Getting healthcare at home should be simple. Here is how we
                help you get started.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-5">
              {steps.map((step, index) => {
                const Icon = step.icon;

                return (
                  <motion.div
                    key={step.number}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={reveal}
                    transition={{ duration: 0.5, delay: index * 0.12 }}
                    className="group bg-[#F7F9FC] border border-[#E5EDF0] rounded-[24px] p-7 md:p-9 shadow-[0_5px_25px_rgba(23,59,89,0.035)] hover:shadow-[0_18px_40px_rgba(23,59,89,0.09)] hover:-translate-y-1 transition-all duration-300"
                  >
                    <div className="flex justify-between items-center">
                      <div className="w-14 h-14 rounded-2xl bg-[#E4F7F3] flex items-center justify-center group-hover:bg-[#16B5A4] transition-colors">
                        <Icon
                          size={25}
                          className="text-[#16B5A4] group-hover:text-white transition-colors"
                        />
                      </div>

                      <span className="text-sm font-bold text-[#A5B5BF]">
                        {step.number}
                      </span>
                    </div>

                    <h3 className="mt-9 text-xl font-bold font-['Manrope']">
                      {step.title}
                    </h3>

                    <p className="mt-4 text-[#718392] leading-7 text-sm md:text-base">
                      {step.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* MISSION, VISION & VALUES */}
        <section className="px-5 md:px-10 py-20 md:py-28">
          <div className="max-w-7xl mx-auto relative overflow-hidden rounded-[28px] md:rounded-[36px] bg-[#173B59]">

            <div className="absolute -right-24 -top-28 w-[380px] h-[380px] rounded-full border border-white/10" />

            <div className="absolute -left-24 -bottom-44 w-[340px] h-[340px] rounded-full bg-[#16B5A4]/10 blur-3xl" />

            <div className="relative z-10 px-7 md:px-14 py-12 md:py-16">

              <span className="text-sm font-bold tracking-[0.16em] uppercase text-[#71D8C8]">
                WHAT DEFINES US
              </span>

              <h2 className="mt-4 font-['Manrope'] text-3xl md:text-5xl font-extrabold tracking-[-0.04em] text-white max-w-2xl leading-[1.12]">
                What drives us forward.
              </h2>

              <p className="mt-5 text-white/70 leading-8 text-base md:text-lg max-w-2xl">
                Our purpose goes beyond providing convenience. It is about
                creating a healthcare experience built on compassion,
                accessibility and trust.
              </p>

              <div className="mt-10 md:mt-14 grid md:grid-cols-3 gap-8 md:gap-0">
                {promise.map((item, index) => (
                  <motion.div
                    key={item.title}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={reveal}
                    transition={{ duration: 0.6, delay: index * 0.12 }}
                    className={`md:px-8 ${
                      index === 0 ? "md:pl-0" : "md:border-l md:border-white/15"
                    } ${index === promise.length - 1 ? "md:pr-0" : ""}`}
                  >
                    <h3 className="font-['Manrope'] text-xl md:text-2xl font-bold text-[#71D8C8]">
                      {item.title}
                    </h3>

                    <p className="mt-4 text-white/75 leading-8 text-sm md:text-base">
                      {item.text}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FOUNDERS */}
        <section className="py-20 md:py-28 px-5 md:px-10 bg-white">
          <div className="max-w-7xl mx-auto">

            <div className="text-center max-w-2xl mx-auto mb-12 md:mb-14">
              <span className="text-sm font-bold tracking-[0.16em] uppercase text-[#16B5A4]">
                THE PEOPLE BEHIND THE VISION
              </span>

              <h2 className="mt-4 font-['Manrope'] text-3xl md:text-5xl font-extrabold tracking-[-0.04em]">
                Meet our founders.
              </h2>

              <p className="mt-5 text-[#718392] leading-7 md:text-lg">
                United by a shared vision to make healthcare more accessible,
                personal and convenient for individuals and families.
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
                  className="group bg-[#F7F9FC] rounded-[26px] border border-[#E5EDF0] p-3 shadow-[0_8px_30px_rgba(23,59,89,0.06)] hover:shadow-[0_18px_45px_rgba(23,59,89,0.12)] transition-all duration-300"
                >
                  <div className="h-[310px] sm:h-[370px] overflow-hidden rounded-[20px] bg-[#F0F3F5]">
                    <img
                      src={founder.image}
                      alt={founder.name}
                      loading="lazy"
                      className="w-full h-full object-cover object-top group-hover:scale-[1.035] transition-transform duration-700"
                    />
                  </div>

                  <div className="px-4 pt-5 pb-6">
                    <h3 className="font-['Manrope'] text-xl md:text-2xl font-extrabold tracking-tight text-[#173B59]">
                      {founder.name}
                    </h3>

                    <p className="mt-1 text-sm font-semibold text-[#16B5A4]">
                      {founder.role}
                    </p>

                    <p className="mt-4 text-sm md:text-base leading-7 text-[#718392]">
                      {founder.description}
                    </p>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-20 md:py-28 px-5 md:px-10">
          <div className="max-w-4xl mx-auto">

            <div className="text-center">
              <span className="text-sm font-bold tracking-[0.16em] uppercase text-[#16B5A4]">
                NEED TO KNOW MORE?
              </span>

              <h2 className="mt-4 font-['Manrope'] text-3xl md:text-5xl font-extrabold tracking-[-0.045em] leading-tight text-center">
                Common questions.
              </h2>

              <p className="mt-5 text-[#718392] leading-7 text-base md:text-lg">
                Find answers to some of the most common questions about our
                services and booking process.
              </p>
            </div>

            <div className="mt-12 border-t border-[#E5EDF0]">
              {faqs.map((faq, index) => {
                const isOpen = activeFaq === index;

                return (
                  <div key={faq.question} className="border-b border-[#E5EDF0]">
                    <button
                      type="button"
                      onClick={() => setActiveFaq(isOpen ? null : index)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-5 py-6 text-left group"
                    >
                      <span
                        className={`font-semibold text-base md:text-lg transition-colors ${
                          isOpen ? "text-[#119D91]" : "text-[#173B59]"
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
        </section>

        {/* CLOSING CTA */}
        <section className="px-5 md:px-10 py-20 md:py-28 bg-white">
          <div className="max-w-5xl mx-auto text-center">

            <span className="text-sm font-bold tracking-[0.16em] uppercase text-[#16B5A4]">
              DOCTOR AT HOME 247
            </span>

            <h2 className="mt-5 font-['Manrope'] text-3xl md:text-6xl font-extrabold tracking-[-0.045em] leading-[1.12] text-[#173B59]">
              Because your health deserves
              <span className="text-[#16B5A4]"> to come first.</span>
            </h2>

            <p className="mt-6 text-[#718392] text-base md:text-lg leading-8 max-w-xl mx-auto">
              Making healthcare more accessible, convenient and closer to
              home. Let us help you take the next step towards better care.
            </p>

            <a
              href="/appointment"
              className="inline-flex items-center justify-center mt-9 px-8 py-4 rounded-xl bg-[#16B5A4] text-white font-bold text-base shadow-[0_10px_25px_rgba(22,181,164,0.20)] hover:bg-[#119D91] hover:-translate-y-1 transition-all duration-300"
            >
              Book an Appointment
              <span className="ml-3 text-xl">→</span>
            </a>

            <div className="mt-8 flex items-center justify-center gap-2 text-sm md:text-base text-[#718392]">
              <MapPin size={17} className="text-[#16B5A4]" />
              Bhopal, Madhya Pradesh
            </div>

          </div>
        </section>

      </div>
    </Layout>
  );
}
