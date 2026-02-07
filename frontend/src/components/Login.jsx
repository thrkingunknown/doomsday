import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Phone, ArrowRight, ShieldCheck, Lock } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const [step, setStep] = useState("phone"); // 'phone' | 'otp'
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);

  const handlePhoneSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      setStep("otp");
    }, 1000);
  };

  const handleOtpSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    const enteredOtp = otp.join("");

    // Simulate verification
    setTimeout(() => {
      setIsLoading(false);

      if (phoneNumber === "+91 99999 99999" && enteredOtp === "123456") {
        navigate("/doctor-dashboard");
      } else if (phoneNumber === "+91 88888 88888" && enteredOtp === "123456") {
        navigate("/patient-dashboard");
      } else {
        alert(
          "Invalid Login.\nUse:\nDoctor: +91 99999 99999 (OTP: 123456)\nPatient: +91 88888 88888 (OTP: 123456)",
        );
      }
    }, 1000);
  };

  const handleOtpChange = (element, index) => {
    if (isNaN(element.value)) return false;

    setOtp([...otp.map((d, idx) => (idx === index ? element.value : d))]);

    // Focus next input
    if (element.nextSibling && element.value !== "") {
      element.nextSibling.focus();
    }
  };

  const inputClasses =
    "w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-700 placeholder:text-slate-400";
  const labelClasses = "block text-sm font-medium text-slate-700 mb-2 ml-1";

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Blobs */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-200/30 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-green-200/30 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
          <div className="bg-slate-900 px-8 py-8 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-blue-600/10 z-0"></div>
            <div className="relative z-10">
              <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-900/50 transform rotate-3">
                <ShieldCheck className="text-white" size={32} />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">
                Welcome Back
              </h2>
              <p className="text-blue-100 text-sm">
                Validating access for authorized personnel
              </p>
            </div>
          </div>

          <div className="p-8">
            <AnimatePresence mode="wait">
              {step === "phone" ? (
                <motion.form
                  key="phone-form"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  onSubmit={handlePhoneSubmit}
                  className="space-y-6"
                >
                  <div>
                    <label className={labelClasses}>Phone Number</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <Phone size={18} />
                      </div>
                      <input
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        className={inputClasses}
                        placeholder="+91 98765 43210"
                        required
                        autoFocus
                      />
                    </div>
                    <p className="text-xs text-slate-400 mt-2 ml-1">
                      We'll send you a one-time password.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-500/30 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        Get OTP <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                </motion.form>
              ) : (
                <motion.form
                  key="otp-form"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  onSubmit={handleOtpSubmit}
                  className="space-y-6"
                >
                  <div className="text-center mb-6">
                    <p className="text-slate-600 text-sm">
                      Enter the code sent to
                    </p>
                    <p className="font-semibold text-slate-900">
                      {phoneNumber}
                    </p>
                    <button
                      type="button"
                      onClick={() => setStep("phone")}
                      className="text-xs text-blue-600 hover:text-blue-700 font-medium mt-1"
                    >
                      Change number
                    </button>
                  </div>

                  <div>
                    <label className={labelClasses + " text-center"}>
                      One-Time Password
                    </label>
                    <div className="flex justify-between gap-2">
                      {otp.map((data, index) => (
                        <input
                          key={index}
                          type="text"
                          name="otp"
                          maxLength="1"
                          value={data}
                          onChange={(e) => handleOtpChange(e.target, index)}
                          onFocus={(e) => e.target.select()}
                          className="w-10 h-12 sm:w-12 sm:h-14 text-center text-xl font-bold bg-slate-50 border border-slate-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                        />
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-green-500/30 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        Verify & Login <Lock size={18} />
                      </>
                    )}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>

          {/* Footer area */}
          <div className="px-8 py-4 bg-slate-50 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-400">
              By logging in, you agree to our{" "}
              <a
                href={`${import.meta.env.VITE_MAIN_SITE_URL}/terms`}
                className="text-slate-600 hover:text-blue-600"
              >
                Terms of Service
              </a>{" "}
              and{" "}
              <a
                href={`${import.meta.env.VITE_MAIN_SITE_URL}/privacy`}
                className="text-slate-600 hover:text-blue-600"
              >
                Privacy Policy
              </a>
              .
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
