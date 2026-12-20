
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";


import Index from "./pages/Index";
import Services from "./pages/Services";
import Doctors from "./pages/Doctors";
import Appointment from "./pages/Appointment";
import Contact from "./pages/Contact";
import About from "./pages/About";

import AdminCRM from "./pages/admin/AdminCRM";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import MyAppointments from "./pages/MyAppointments";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import WorkWithUs from "./pages/WorkWithUs";
import DoctorLogin from "./pages/doctor/DoctorLogin";
import DoctorSetup from "./pages/doctor/DoctorSetup";
import DoctorDashboard from "./pages/doctor/DoctorDashboard";
import DoctorEditProfile from "./pages/doctor/DoctorEditProfile";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />

      <BrowserRouter>
      <ScrollToTop />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/services" element={<Services />} />
          <Route path="/doctors" element={<Doctors />} />
          <Route path="/about" element={<About />} />
          <Route path="/appointment" element={<Appointment />} />
          <Route path="/contact" element={<Contact />} />

          <Route path="/admin" element={<AdminCRM />} />
          <Route path="/login" element={<Login />} />
          <Route path="/my-appointments" element={<MyAppointments />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/work-with-us" element={<WorkWithUs />} />

          <Route path="/doctor" element={<Navigate to="/doctor/dashboard" replace />} />
          <Route path="/doctor/login" element={<Navigate to="/login" replace />} />
          <Route path="/doctor/join" element={<DoctorLogin />} />
          <Route path="/doctor/setup" element={<DoctorSetup />} />
          <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
          <Route path="/doctor/profile" element={<DoctorEditProfile />} />
          <Route path="/doctor/profile" element={<DoctorEditProfile />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
