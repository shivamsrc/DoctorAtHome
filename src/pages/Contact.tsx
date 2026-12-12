
import {
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  Facebook,
  Instagram,
  Linkedin,
  ArrowUpRight,
  Clock3,
  Headphones,
  X,
  HeartPulse,
} from "lucide-react";
import Layout from "@/components/Layout";

const contactDetails = [
  {
    icon: Phone,
    label: "Call our team",
    value: "+91 92036 34407",
    description: "Speak directly with our team for assistance.",
    link: "tel:+919203634407",
    action: "Call Now",
  },
  {
    icon: MessageCircle,
    label: "WhatsApp us",
    value: "Chat with our team",
    description: "Send us your enquiry or appointment request.",
    link: "https://wa.me/919203634407",
    action: "Start Chat",
  },
  {
    icon: Mail,
    label: "Email us",
    value: "doctorathome@gmail.com",
    description: "For enquiries, partnerships and other questions.",
    link: "mailto:doctorathome@gmail.com",
    action: "Send Email",
  },
];

const socialLinks = [
  {
    icon: Facebook,
    name: "Facebook",
    link: "https://www.facebook.com/people/Doctor-At-Home-Bhopal/61589456907901/",
  },
  {
    icon: Instagram,
    name: "Instagram",
    link: "https://www.instagram.com/doctor_at_home_bhopal/",
  },
  {
    icon: Linkedin,
    name: "LinkedIn",
    link: "https://www.linkedin.com/company/doctorathome-bhopal",
  },
  {
    icon: X,
    name: "X",
    link: "https://x.com/doctorathome247",
  },
];

export default function Contact() {
  return (
    <Layout>
      <div className="min-h-screen bg-[#F7F9FC] text-[#173B59] overflow-hidden">

        {/* HERO */}
        <section className="relative pt-14 md:pt-20 pb-16 md:pb-24 px-5 md:px-10">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">

              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-[#E4F7F3] text-[#119D91] px-4 py-2 text-xs md:text-sm font-bold tracking-wide">
                  <HeartPulse size={16} />
                  CONTACT DOCTOR AT HOME 247
                </div>

                <h1 className="mt-7 font-['Manrope'] text-[42px] sm:text-5xl lg:text-[66px] leading-[1.12] font-extrabold tracking-[-0.055em] text-[#173B59]">
                  We're here
                  <br />
                  to help
                  <span className="text-[#16B5A4]"> you.</span>
                </h1>

                <p className="mt-7 max-w-xl text-[#667887] text-base md:text-lg leading-8">
                  Have a question or need healthcare assistance?
                  Get in touch with our team for appointments,
                  home visits and general enquiries. We're just
                  a call or message away.
                </p>

                <div className="mt-9 flex flex-wrap gap-4">
                  <a
                    href="tel:+919203634407"
                    className="inline-flex items-center gap-3 rounded-full bg-[#16B5A4] px-7 py-4 text-white font-bold shadow-lg shadow-[#16B5A4]/20 hover:bg-[#119D91] hover:-translate-y-1 transition-all duration-300"
                  >
                    <Phone size={18} />
                    Call Our Team
                    <ArrowUpRight size={19} />
                  </a>

                  <a
                    href="https://wa.me/919203634407"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#DCE6EC] bg-white px-7 py-4 font-semibold text-[#173B59] hover:border-[#16B5A4] transition-all"
                  >
                    <MessageCircle size={18} />
                    WhatsApp Us
                  </a>
                </div>

                <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 text-sm text-[#718392]">
                  <div className="flex items-center gap-3">
                    <Clock3 size={18} className="text-[#16B5A4]" />
                    Available 24/7
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin size={18} className="text-[#16B5A4]" />
                    Serving people in Bhopal
                  </div>
                </div>
              </div>

              {/* HERO IMAGE */}
              <div className="relative">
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
                      We're always here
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
              </div>

            </div>
          </div>
        </section>

        {/* CONTACT DETAILS */}
        <section className="py-20 md:py-28 px-5 md:px-10 bg-white">
          <div className="max-w-7xl mx-auto">

            <div className="max-w-2xl mb-14">
              <span className="text-[#16B5A4] font-bold uppercase tracking-[0.18em] text-xs">
                Get in touch
              </span>

              <h2 className="mt-5 font-['Manrope'] text-3xl md:text-5xl font-extrabold tracking-[-0.04em]">
                Reach us directly.
              </h2>

              <p className="mt-5 text-[#718392] leading-7">
                Choose the way that works best for you.
                Our team is ready to assist with your enquiries
                and healthcare requirements.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-5">
              {contactDetails.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="group border border-[#E5EDF0] rounded-[24px] p-7 md:p-9 shadow-[0_5px_25px_rgba(23,59,89,0.035)] hover:shadow-[0_18px_40px_rgba(23,59,89,0.09)] hover:-translate-y-1 transition-all duration-300"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-[#E4F7F3] flex items-center justify-center group-hover:bg-[#16B5A4] transition-colors">
                      <Icon
                        size={25}
                        className="text-[#16B5A4] group-hover:text-white transition-colors"
                      />
                    </div>

                    <p className="mt-8 text-[#718392] text-sm font-semibold">
                      {item.label}
                    </p>

                    <h3 className="mt-3 text-xl md:text-2xl font-bold font-['Manrope'] tracking-tight text-[#173B59] break-words">
                      {item.value}
                    </h3>

                    <p className="mt-4 text-[#718392] leading-7 text-sm md:text-base min-h-[56px]">
                      {item.description}
                    </p>

                    <a
                      href={item.link}
                      target={item.link.startsWith("http") ? "_blank" : undefined}
                      rel={item.link.startsWith("http") ? "noreferrer" : undefined}
                      className="inline-flex items-center gap-2 mt-7 text-[#119D91] font-bold text-sm hover:gap-4 transition-all"
                    >
                      {item.action}
                      <ArrowUpRight size={17} />
                    </a>
                  </div>
                );
              })}
            </div>

            {/* SOCIAL MEDIA */}
            <div className="mt-14 border-t border-[#E5EDF0] pt-9 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
              <div>
                <h3 className="font-['Manrope'] font-bold text-xl">
                  Connect with us.
                </h3>
                <p className="mt-2 text-sm text-[#718392]">
                  Follow Doctor At Home on social media.
                </p>
              </div>

              <div className="flex items-center gap-3">
                {socialLinks.map((social) => {
                  const Icon = social.icon;

                  return (
                    <a
                      key={social.name}
                      href={social.link}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={social.name}
                      title={social.name}
                      className="w-12 h-12 rounded-xl border border-[#E5EDF0] bg-white flex items-center justify-center text-[#173B59] hover:bg-[#E4F7F3] hover:text-[#16B5A4] hover:border-[#16B5A4] hover:-translate-y-1 transition-all duration-300"
                    >
                      <Icon size={20} />
                    </a>
                  );
                })}
              </div>
            </div>

          </div>
        </section>

        {/* LOCATION */}
        <section className="py-20 md:py-28 px-5 md:px-10">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">

            <div className="lg:col-span-4">
              <span className="text-[#16B5A4] font-bold uppercase tracking-[0.18em] text-xs">
                Find us
              </span>

              <h2 className="mt-5 font-['Manrope'] text-3xl md:text-4xl font-extrabold leading-tight tracking-tight">
                Visit our
                <span className="text-[#16B5A4]"> location.</span>
              </h2>

              <p className="mt-6 text-[#718392] leading-8 text-base md:text-lg">
                Connect with Doctor At Home in Bhopal.
                Find our location and get directions through Google Maps.
              </p>

              <div className="mt-9 flex items-start gap-4">
                <div className="w-12 h-12 shrink-0 rounded-xl bg-[#E4F7F3] flex items-center justify-center">
                  <MapPin size={23} className="text-[#16B5A4]" />
                </div>

                <div>
                  <h3 className="font-['Manrope'] font-bold text-lg">
                    Doctor At Home
                  </h3>
                  <p className="mt-2 text-[#718392] leading-7 text-sm md:text-base">
                    Shubh Business Zone,
                    <br />
                    Ayodhya Bypass, Bhopal,
                    <br />
                    Madhya Pradesh, India.
                  </p>
                </div>
              </div>

              <a
                href="https://maps.app.goo.gl/wjN7cM2s2jqfngTx9"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-3 mt-9 rounded-full bg-[#16B5A4] px-7 py-4 text-white font-bold shadow-lg shadow-[#16B5A4]/20 hover:bg-[#119D91] hover:-translate-y-1 transition-all duration-300"
              >
                Get Directions
                <ArrowUpRight size={19} />
              </a>
            </div>

            <div className="lg:col-span-8">
              <div className="rounded-[28px] overflow-hidden bg-white border border-[#E5EDF0] p-2 shadow-[0_20px_60px_rgba(23,59,89,0.10)]">
                <iframe
                  title="Doctor At Home Bhopal Location"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3664.555422618888!2d77.42349709999999!3d23.2955985!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x397c69347fe59ebd%3A0x3d5533f81e6a9987!2sDoctor_at_Home%20_Bhopal!5e0!3m2!1sen!2sin!4v1773353258744!5m2!1sen!2sin"
                  width="100%"
                  height="440"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="rounded-[22px]"
                />
              </div>
            </div>

          </div>
        </section>

      </div>
    </Layout>
  );
}
