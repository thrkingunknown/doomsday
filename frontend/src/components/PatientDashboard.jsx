import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Calendar from "./Calendar";
import {
  Calendar as CalendarIcon,
  User,
  MapPin,
  Activity,
  Send,
  ArrowRight,
  Clipboard,
  CheckCircle,
  Loader2,
  AlertTriangle,
  XCircle,
  Video,
  Pill,
} from "lucide-react";
import VoiceBooking from "./VoiceBooking";

export default function PatientDashboard() {
  const [showForm, setShowForm] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorDetails, setErrorDetails] = useState(null);
  const [resultMessage, setResultMessage] = useState({
    title: "",
    message: "",
    icon: null,
  });

  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "female",
    address: "",
    symptoms: "",
    appointmentDate: "",
    appointmentTime: "",
  });

  // Handler for Calendar callback
  const handleSlotSelect = (date, time) => {
    setFormData((prev) => ({
      ...prev,
      appointmentDate: date,
      appointmentTime: time,
    }));
    setShowCalendar(false);
    setShowForm(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorDetails(null);

    console.log("Submitting formData:", formData);

    try {
      const response = await fetch(`/api/appointments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        let title = "Appointment Booked!";
        let message = `Your request for ${formData.appointmentDate} at ${formData.appointmentTime} has been received.`;
        let icon = <CheckCircle size={40} className="text-green-600" />;

        // Priority Logic
        const priority =
          typeof data.priority === "number"
            ? data.priority
            : parseInt(data.priority || 5);

        if (priority <= 2) {
          title = "Medicines Dispatching";
          message =
            "Based on our AI analysis, medicines will be delivered to your registered address shortly.";
          icon = <Pill size={40} className="text-green-600" />;
        } else if (priority <= 4) {
          title = "Centre Visit Recommended";
          message =
            "Please visit your nearest healthcare centre for an immediate video conference with an expert.";
          icon = <Video size={40} className="text-blue-600" />;
        }

        setResultMessage({ title, message, icon });
        // Add a small delay to show the spinner briefly if response is too fast, for UX
        setTimeout(() => {
          setIsLoading(false);
          setIsSubmitted(true);
          window.scrollTo(0, 0);
        }, 800);
      } else {
        setErrorDetails(data.message || "Failed to submit appointment.");
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Error submitting appointment:", error);
      setErrorDetails(
        "Error submitting appointment. Please check your network connection.",
      );
      setIsLoading(false);
    }
  };

  const inputClasses =
    "w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-700 placeholder:text-slate-400";
  const labelClasses = "block text-sm font-medium text-slate-700 mb-2 ml-1";

  return (
    <div className="min-h-screen bg-slate-50 relative">
      {/* Loading / Error Pop-up Overlay */}
      <AnimatePresence>
        {(isLoading || errorDetails) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-8 max-w-sm w-full shadow-2xl text-center"
            >
              {isLoading ? (
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4">
                    <Loader2 size={32} className="animate-spin" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">
                    Processing Request
                  </h3>
                  <p className="text-slate-500 text-sm">
                    Analyzing symptoms and booking appointment...
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mb-4">
                    <AlertTriangle size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">
                    Error
                  </h3>
                  <p className="text-slate-500 text-sm mb-6">{errorDetails}</p>
                  <button
                    onClick={() => setErrorDetails(null)}
                    className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 rounded-xl transition-all"
                  >
                    Close
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {isSubmitted ? (
        <div className="min-h-screen flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md w-full bg-white rounded-2xl p-8 text-center shadow-xl border border-blue-50"
          >
            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
              {resultMessage.icon}
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              {resultMessage.title}
            </h2>
            <p className="text-slate-500 mb-8">{resultMessage.message}</p>
            <button
              onClick={() => {
                setIsSubmitted(false);
                setShowForm(false);
                setFormData({
                  name: "",
                  age: "",
                  gender: "female",
                  address: "",
                  symptoms: "",
                  appointmentDate: "",
                  appointmentTime: "",
                });
              }}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all"
            >
              Book Another
            </button>
          </motion.div>
        </div>
      ) : (
        <>
          {/* Header */}
          <div className="bg-white border-b border-slate-200 sticky top-0 z-30">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
              <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Clipboard className="text-blue-600" /> Patient Portal
              </h1>
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm font-bold">
                P
              </div>
            </div>
          </div>

          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <AnimatePresence mode="wait">
              {/* State 1: Calendar View */}
              {showCalendar ? (
                <motion.div
                  key="calendar"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <button
                    onClick={() => setShowCalendar(false)}
                    className="mb-4 flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors"
                  >
                    <ArrowRight className="rotate-180" /> Back
                  </button>
                  <h2 className="text-2xl font-bold text-slate-900 mb-4 px-4">
                    Select Date & Time
                  </h2>
                  <Calendar onSlotSelect={handleSlotSelect} isEmbedded={true} />
                </motion.div>
              ) : !showForm ? (
                // State 0: Welcome Screen
                <motion.div
                  key="hero"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="text-center py-20"
                >
                  <div className="w-24 h-24 bg-blue-100 rounded-3xl rotate-12 mx-auto mb-8 flex items-center justify-center shadow-lg transform hover:rotate-6 transition-all duration-300">
                    <CalendarIcon className="text-blue-600" size={40} />
                  </div>
                  <h2 className="text-4xl font-bold text-slate-900 mb-6">
                    Need Medical Attention?
                  </h2>
                  <p className="text-xl text-slate-500 mb-10 max-w-xl mx-auto">
                    Book an appointment with our specialists quickly and easily.
                    Get started by choosing a convenient time.
                  </p>
                  <div className="flex flex-col gap-6 items-center justify-center">
                    <button
                      onClick={() => setShowCalendar(true)}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-lg font-bold py-4 px-10 rounded-full shadow-lg shadow-blue-500/30 transition-all flex items-center justify-center gap-2 mx-auto hover:gap-4 w-full max-w-sm"
                    >
                      Select Appointment Time <ArrowRight size={20} />
                    </button>

                    <div className="flex items-center gap-4 w-full max-w-sm">
                      <div className="h-px bg-slate-300 flex-1"></div>
                      <span className="text-slate-400 text-sm font-medium">
                        OR
                      </span>
                      <div className="h-px bg-slate-300 flex-1"></div>
                    </div>

                    <VoiceBooking />
                  </div>
                </motion.div>
              ) : (
                // State 2: Patient Details Form
                <motion.div
                  key="form"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden"
                >
                  <div className="bg-slate-900 px-8 py-6 flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-white mb-1">
                        Patient Details
                      </h2>
                      <p className="text-slate-400 text-sm">
                        For Appointment on{" "}
                        <span className="text-white font-semibold">
                          {formData.appointmentDate}
                        </span>{" "}
                        at{" "}
                        <span className="text-white font-semibold">
                          {formData.appointmentTime}
                        </span>
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setShowForm(false);
                        setShowCalendar(true); // Go back to calendar if cancelled
                      }}
                      className="text-slate-400 hover:text-white px-3 py-1 text-sm border border-slate-700 rounded-lg hover:border-slate-500 transition-all"
                    >
                      Change Time
                    </button>
                  </div>

                  <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    <div className="grid gap-6">
                      {/* Name */}
                      <div>
                        <label className={labelClasses}>Full Name</label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                            <User size={18} />
                          </div>
                          <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className={inputClasses}
                            placeholder="e.g. Rahul Sharma"
                            required
                          />
                        </div>
                      </div>

                      {/* Age and Gender */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                          <label className={labelClasses}>Age</label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                              <span className="font-bold text-xs border border-slate-400 rounded px-0.5">
                                12
                              </span>
                            </div>
                            <input
                              type="number"
                              name="age"
                              value={formData.age}
                              onChange={handleChange}
                              className={inputClasses}
                              placeholder="25"
                              min="0"
                              max="120"
                              required
                            />
                          </div>
                        </div>

                        <div>
                          <label className={labelClasses}>Gender</label>
                          <select
                            name="gender"
                            value={formData.gender}
                            onChange={handleChange}
                            className={`${inputClasses} appearance-none cursor-pointer`}
                          >
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
                          </select>
                        </div>
                      </div>

                      {/* Address */}
                      <div>
                        <label className={labelClasses}>Address</label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 pt-3 pointer-events-none text-slate-400">
                            <MapPin size={18} />
                          </div>
                          <textarea
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            className={`${inputClasses} pl-10 h-24 resize-none`}
                            placeholder="Enter your full address"
                            required
                          />
                        </div>
                      </div>

                      {/* Symptoms */}
                      <div>
                        <label className={labelClasses}>Symptoms</label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 pt-3 pointer-events-none text-slate-400">
                            <Activity size={18} />
                          </div>
                          <textarea
                            name="symptoms"
                            value={formData.symptoms}
                            onChange={handleChange}
                            className={`${inputClasses} pl-10 h-24 resize-none`}
                            placeholder="Describe your symptoms (e.g. fever, cough, headache)"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      type="submit"
                      disabled={isLoading}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-500/30 transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      Confirm Appointment <Send size={18} />
                    </motion.button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </>
      )}
    </div>
  );
}
