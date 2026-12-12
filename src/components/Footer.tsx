
import { Link } from "react-router-dom";
import {
  Phone,
  Mail,
  MapPin,
  Facebook,
  Instagram,
  Linkedin,
  ArrowUpRight,
} from "lucide-react";
import logo from "../assets/doctor-home-logo-cropped.png";

const quickLinks = [
  { name: "Home", path: "/" },
  { name: "About Us", path: "/about" },
  { name: "Our Services", path: "/services" },
  { name: "Our Doctors", path: "/doctors" },
  { name: "Book Appointment", path: "/appointment" },
  { name: "Contact Us", path: "/contact" },
];

const services = [
  "Doctor Consultation",
  "Nursing Care",
  "Injection & IV Drip",
  "ECG at Home",
  "Blood Sample Collection",
  "Elderly Care",
  "Medicine Delivery",
];

const locations = [
  "Bhopal Hospital and Research Center, Shree Ram Colony, Hoshangabad Road, Bhopal",
  "MP Nagar Zone 2, Bhopal, Madhya Pradesh",
  "Shubh Business Zone, Ayodhya Bypass, Bhopal",
];

const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-200 text-slate-600">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10 pt-12 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-9 lg:gap-8">

          {/* Brand Section */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-flex items-center">
              <img
                src={logo}
                alt="Doctor At Home"
                className="h-[70px] w-auto object-contain"
              />
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-7 text-slate-600">
              Quality healthcare, delivered to your doorstep. Get access to
              trusted doctors and professional healthcare services at home
              in Bhopal.
            </p>

            {/* Social Media */}
            <div className="mt-6">
              <h4 className="mb-3 text-xs font-semibold tracking-wide text-[#17365D]">
                FOLLOW US
              </h4>

              <div className="flex items-center gap-5">
                <a
                  href="https://www.facebook.com/people/Doctor-At-Home-Bhopal/61589456907901/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="text-[#1877F2] transition-all duration-200 hover:scale-110 hover:opacity-75"
                >
                  <Facebook size={21} strokeWidth={2.2} />
                </a>

                <a
                  href="https://www.instagram.com/doctor_at_home_bhopal/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="text-[#E4405F] transition-all duration-200 hover:scale-110 hover:opacity-75"
                >
                  <Instagram size={21} strokeWidth={2.2} />
                </a>

                <a
                  href="https://www.linkedin.com/company/doctorathome-bhopal?trk=feed-detail_main-feed-card_feed-actor-name"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="text-[#0A66C2] transition-all duration-200 hover:scale-110 hover:opacity-75"
                >
                  <Linkedin size={21} strokeWidth={2.2} />
                </a>

                <a
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  aria-label="X"
                  title="X account link coming soon"
                  className="text-black transition-all duration-200 hover:scale-110 hover:opacity-60"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="21"
                    height="21"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M18.9 2H22l-6.78 7.75L23.2 22h-6.25l-4.9-7.4L5.58 22H2.46l7.25-8.3L1.8 2h6.4l4.43 6.78L18.9 2Zm-1.1 18h1.73L7.27 3.9H5.41L17.8 20Z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-5 text-sm font-bold text-[#17365D]">
              Quick Links
            </h3>

            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className="text-sm text-slate-600 transition-colors duration-200 hover:text-[#0D9488]"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="mb-5 text-sm font-bold text-[#17365D]">
              Our Services
            </h3>

            <ul className="space-y-3">
              {services.map((service) => (
                <li key={service}>
                  <Link
                    to="/services"
                    className="text-sm text-slate-600 transition-colors duration-200 hover:text-[#0D9488]"
                  >
                    {service}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="mb-5 text-sm font-bold text-[#17365D]">
              Contact Us
            </h3>

            <div className="space-y-4">
              <a
                href="tel:+919203634407"
                className="flex items-start gap-3 text-sm text-slate-600 transition-colors hover:text-[#0D9488]"
              >
                <Phone size={17} className="mt-0.5 shrink-0 text-[#0D9488]" />
                <span>+91 9203634407</span>
              </a>

              <a
                href="mailto:doctorathome@gmail.com"
                className="flex items-start gap-3 text-sm text-slate-600 transition-colors hover:text-[#0D9488]"
              >
                <Mail size={17} className="mt-0.5 shrink-0 text-[#0D9488]" />
                <span className="break-all">doctorathome@gmail.com</span>
              </a>
            </div>
          </div>
        </div>

        {/* Our Locations */}
        <div className="mt-10 border-t border-slate-200 pt-7">
          <h3 className="mb-5 text-sm font-bold text-[#17365D]">
            Our Locations
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {locations.map((location, index) => (
              <div key={index} className="flex items-start gap-3">
                <MapPin
                  size={17}
                  className="mt-0.5 shrink-0 text-[#0D9488]"
                />
                <p className="text-sm leading-6 text-slate-600">
                  {location}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-8 border-t border-slate-200 pt-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-slate-500 text-center md:text-left">
              © {new Date().getFullYear()} Doctor At Home. All rights reserved.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
              <Link
                to="/privacy-policy"
                className="text-xs text-slate-500 hover:text-[#0D9488] transition-colors"
              >
                Privacy Policy
              </Link>

              <Link
                to="/terms"
                className="text-xs text-slate-500 hover:text-[#0D9488] transition-colors"
              >
                Terms of Service
              </Link>

              <Link
                to="/refund-policy"
                className="text-xs text-slate-500 hover:text-[#0D9488] transition-colors"
              >
                Refund Policy
              </Link>

              <Link
                to="/admin"
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-[#0D9488] transition-colors"
              >
                Admin Login
                <ArrowUpRight size={12} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Space for mobile fixed Call / WhatsApp bar */}
      <div
        className="md:hidden"
        style={{ height: "calc(96px + env(safe-area-inset-bottom, 0px))" }}
      />
    </footer>
  );
};

export default Footer;
