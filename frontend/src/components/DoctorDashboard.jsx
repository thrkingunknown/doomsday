import React from "react";
import { motion } from "framer-motion";
import {
  User,
  MapPin,
  Activity,
  AlertCircle,
  Stethoscope,
  ClipboardList,
} from "lucide-react";

export default function DoctorDashboard() {
  const patients = [
    {
      id: 1,
      name: "Ramesh Kumar",
      age: 45,
      gender: "Male",
      address: "Village Kotla, Nabha",
      summary: "Persistent cough and high fever for 3 days",
      priority: "High",
      disease: "Viral Infection",
      symptoms: ["Cough", "Fever", "Fatigue"],
    },
    {
      id: 2,
      name: "Sita Devi",
      age: 62,
      gender: "Female",
      address: "Village Alhoran, Nabha",
      summary: "Joint pain and difficulty walking",
      priority: "Medium",
      disease: "Arthritis",
      symptoms: ["Joint Pain", "Swelling"],
    },
    {
      id: 3,
      name: "Gurfateh Singh",
      age: 28,
      gender: "Male",
      address: "Nabha Main Road",
      summary: "Severe headaches and nausea",
      priority: "Low",
      disease: "Migraine",
      symptoms: ["Headache", "Nausea", "Sensitivity to Light"],
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-slate-900 text-white px-6 py-8 shadow-lg">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Stethoscope className="text-blue-400" size={32} />
            Doctor's Dashboard
          </h1>
          <p className="text-slate-400 mt-2">
            Overview of patient records and diagnostics
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {patients.map((patient) => (
            <motion.div
              key={patient.id}
              variants={itemVariants}
              className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-lg transition-all"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                    <User size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">{patient.name}</h3>
                    <p className="text-xs text-slate-500">
                      {patient.gender}, {patient.age} years
                    </p>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    patient.priority === "High"
                      ? "bg-red-100 text-red-700"
                      : patient.priority === "Medium"
                        ? "bg-orange-100 text-orange-700"
                        : "bg-green-100 text-green-700"
                  }`}
                >
                  {patient.priority} Priority
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-2 text-sm text-slate-600">
                  <MapPin size={16} className="mt-0.5 text-slate-400" />
                  <span>{patient.address}</span>
                </div>

                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <p className="text-xs font-semibold text-slate-500 uppercase mb-1">
                    Summary
                  </p>
                  <p className="text-sm text-slate-700">{patient.summary}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-blue-50 p-2 rounded-lg">
                    <p className="text-xs font-semibold text-blue-600 mb-1 flex items-center gap-1">
                      <AlertCircle size={12} /> Disease
                    </p>
                    <p className="text-sm text-slate-800 font-medium">
                      {patient.disease}
                    </p>
                  </div>
                  <div className="bg-purple-50 p-2 rounded-lg">
                    <p className="text-xs font-semibold text-purple-600 mb-1 flex items-center gap-1">
                      <Activity size={12} /> Symptoms
                    </p>
                    <p className="text-sm text-slate-800 font-medium truncate">
                      {patient.symptoms.join(", ")}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
