import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Users,
  MapPin,
  Heart,
  Clock,
  Pill,
  Activity,
  ShieldPlus,
  Globe,
  Sun,
  Moon,
  ChevronDown,
} from "lucide-react";

export default function Home() {
  const navigate = useNavigate();
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [language, setLanguage] = useState("English");
  const [theme, setTheme] = useState("light");

  const fadeInUp = {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 },
  };

  const staggerContainer = {
    animate: {
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  return (
    <div className="w-full bg-slate-50 overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Language & Theme Controls */}
        <div className="absolute top-6 right-6 z-50 flex items-center gap-4">
          <button
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className="p-2 rounded-full bg-white/80 backdrop-blur-sm shadow-sm hover:shadow-md transition-all text-slate-700 hover:text-blue-600"
          >
            {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
          </button>

          <div className="relative">
            <button
              onClick={() => setIsLangOpen(!isLangOpen)}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 backdrop-blur-sm shadow-sm hover:shadow-md transition-all text-slate-700 font-medium"
            >
              <Globe size={18} />
              <span>{language}</span>
              <ChevronDown size={16} />
            </button>

            {isLangOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute right-0 mt-2 w-32 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden py-1"
              >
                {["English", "Hindi", "Punjabi"].map((lang) => (
                  <button
                    key={lang}
                    onClick={() => {
                      setLanguage(lang);
                      setIsLangOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition-colors"
                  >
                    {lang}
                  </button>
                ))}
              </motion.div>
            )}
          </div>
        </div>

        {/* Animated Background Elements */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-blue-200/30 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-[-10%] left-[-5%] w-96 h-96 bg-green-200/30 rounded-full blur-3xl animate-pulse delay-1000" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="inline-block py-1 px-3 rounded-full bg-blue-100 text-blue-700 text-sm font-semibold mb-6">
              Healthcare for Everyone
            </span>
            <img
              src="/logo.png"
              alt="Nabhya Logo"
              className="w-38 h-auto mx-auto mb-4"
            />
            <h1 className="text-5xl sm:text-7xl font-extrabold text-slate-900 mb-6 tracking-tight leading-tight">
              Nabhya
            </h1>
            <p className="text-xl sm:text-3xl text-slate-600 mb-8 font-light">
              Transforming Healthcare Access in{" "}
              <span className="text-blue-600 font-semibold">Rural Punjab</span>
            </p>
            <p className="text-lg text-slate-500 mb-10 max-w-2xl mx-auto leading-relaxed">
              Bridging the gap between rural communities and quality healthcare
              services through innovative solutions and dedicated support.
            </p>

            <motion.div
              className="flex flex-col sm:flex-row gap-4 justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <button
                onClick={() => navigate("/login")}
                className="group bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-full font-semibold flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-blue-500/30 transform hover:-translate-y-1"
              >
                Get Started
                <ArrowRight
                  className="group-hover:translate-x-1 transition-transform"
                  size={20}
                />
              </button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Stats/Quick Info Ribbon */}
      <div className="bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { number: "50%+", label: "Service Gap" },
              { number: "24/7", label: "Support Planned" },
              { number: "100+", label: "Villages Served" },
              { number: "1 Goal", label: "Better Health" },
            ].map((stat, idx) => (
              <div key={idx}>
                <div className="text-3xl font-bold text-blue-400">
                  {stat.number}
                </div>
                <div className="text-slate-400 text-sm uppercase tracking-wide mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Problem Statement Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white relative">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeInUp}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              The Challenge
            </h2>
            <p className="text-slate-500 max-w-2xl mx-auto">
              Rural areas around Nabha face critical healthcare infrastructure
              challenges.
            </p>
          </motion.div>

          <motion.div
            className="grid md:grid-cols-2 gap-8"
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            {[
              {
                icon: MapPin,
                color: "text-red-500",
                bg: "bg-red-50",
                title: "Limited Healthcare Access",
                desc: "Severe healthcare shortages with understaffed hospitals and patients traveling long distances.",
              },
              {
                icon: Clock,
                color: "text-orange-500",
                bg: "bg-orange-50",
                title: "Service Gaps",
                desc: "Staff capacity at less than 50%, specialist unavailability, and inconsistent medicine availability.",
              },
              {
                icon: Users,
                color: "text-blue-500",
                bg: "bg-blue-50",
                title: "Impact on Communities",
                desc: "Daily-wage workers lose income, and preventable complications increase significantly.",
              },
              {
                icon: Heart,
                color: "text-pink-500",
                bg: "bg-pink-50",
                title: "Health Outcomes",
                desc: "Lack of timely care leads to worsened health outcomes and increased financial strain.",
              },
            ].map((item, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                className="group bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl transition-all duration-300 hover:border-blue-100"
              >
                <div
                  className={`w-14 h-14 ${item.bg} rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}
                >
                  <item.icon className={item.color} size={28} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-4">
                  {item.title}
                </h3>
                <p className="text-slate-600 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Goals Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Our Goals
            </h2>
            <div className="h-1 w-20 bg-blue-600 mx-auto rounded-full" />
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            {[
              {
                icon: <Pill size={24} />,
                title: "Improve Healthcare Delivery",
                description:
                  "Enhance accessibility and quality of medical services across rural communities",
              },
              {
                icon: <Activity size={24} />,
                title: "Reduce Travel Burden",
                description:
                  "Minimize unnecessary patient travel and optimize hospital resource utilization",
              },
              {
                icon: <ShieldPlus size={24} />,
                title: "Support Stakeholders",
                description:
                  "Empower healthcare workers, pharmacies, and local institutions to serve better",
              },
              {
                icon: <Heart size={24} />,
                title: "Enhance Quality of Life",
                description:
                  "Enable preventive care and early intervention to improve overall well-being",
              },
            ].map((goal, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="flex gap-6 p-8 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="text-blue-600 flex-shrink-0 bg-blue-50 p-4 rounded-full h-fit">
                  {goal.icon}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">
                    {goal.title}
                  </h3>
                  <p className="text-slate-600">{goal.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Beneficiaries Circle Layout */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">
              Who We Serve
            </h2>
            <p className="text-slate-500">
              Connecting the entire healthcare ecosystem
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              "Rural Patients in Nabha",
              "Nabha Civil Hospital Staff",
              "Punjab Health Department",
              "Local Pharmacies",
              "Daily-Wage Workers",
              "Healthcare Beneficiaries",
            ].map((beneficiary, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.05 }}
                className="bg-gradient-to-br from-slate-50 to-white p-8 rounded-2xl shadow-sm border border-slate-100 text-center flex flex-col items-center justify-center min-h-[200px]"
              >
                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
                  <Users size={28} />
                </div>
                <p className="text-slate-900 font-bold text-lg">
                  {beneficiary}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Enhanced CTA Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-blue-600">
          {/* Texture overlay could go here */}
        </div>

        <div className="relative max-w-4xl mx-auto text-center text-white">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-bold mb-8"
          >
            Ready to Make a Difference?
          </motion.h2>
          <p className="text-xl mb-12 text-blue-100 max-w-2xl mx-auto">
            Join us in revolutionizing healthcare access for rural communities.
            Together we can build a healthier future.
          </p>
          <motion.button
            onClick={() => navigate("/forms")}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-blue-600 text-white hover:bg-blue-700 px-10 py-4 rounded-full font-bold text-lg shadow-xl inline-flex items-center gap-2 transition-colors"
          >
            Join the Movement <ArrowRight size={20} />
          </motion.button>
        </div>
        <a
          href={`${import.meta.env.VITE_MAIN_SITE_URL}/about`}
          className="absolute bottom-4 right-4 text-sm text-blue-100 hover:text-white transition-colors"
        >
          About Us
        </a>
      </section>
    </div>
  );
}
