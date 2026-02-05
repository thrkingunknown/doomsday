import React, { useState, useEffect } from "react";
import StockPrediction from "./StockPrediction";
// import { motion } from "framer-motion";
import {
  User,
  MapPin,
  Activity,
  AlertCircle,
  Stethoscope,
  ClipboardList,
  Calendar as CalendarIcon,
  Clock,
  LayoutGrid,
  TrendingUp,
} from "lucide-react";

export default function DoctorDashboard() {
  const [patients, setPatients] = useState([]);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("appointments");

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const response = await fetch(`/api/appointments`);
        if (response.ok) {
          const data = await response.json();
          console.log("Fetched patients:", data);
          const formattedData = data.map((pt) => ({
            id: pt._id || pt.id,
            name: pt.name,
            age: pt.age,
            gender: pt.gender,
            address: pt.address,
            summary: pt.summary,
            appointment_date: pt.appointment_date,
            appointment_time: pt.appointment_time,
            priority: pt.priority,
            disease: pt.disease,
            symptoms: Array.isArray(pt.aiSymptoms)
              ? pt.aiSymptoms
              : Array.isArray(pt.ai_symptoms)
                ? pt.ai_symptoms
                : [],
          }));
          setPatients(formattedData);
        } else {
          console.error("Failed to fetch patients");
          setError("Failed to fetch patients");
        }
      } catch (error) {
        console.error("Error fetching patients:", error);
        setError(error.message);
      }
    };

    fetchPatients();
  }, []);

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
        {error && (
          <div
            className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4"
            role="alert"
          >
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setActiveTab("appointments")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === "appointments"
                ? "bg-blue-600 text-white shadow-md"
                : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200"
            }`}
          >
            <LayoutGrid size={18} />
            Appointments
          </button>
          <button
            onClick={() => setActiveTab("stock")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === "stock"
                ? "bg-teal-600 text-white shadow-md"
                : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200"
            }`}
          >
            <TrendingUp size={18} />
            Pharmacy Forecast
          </button>
        </div>

        {activeTab === "stock" ? (
          <StockPrediction />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {patients.length === 0 && !error ? (
              <p className="text-slate-500 col-span-full text-center">
                No appointments found.
              </p>
            ) : (
              patients.map((patient) => (
                <div
                  key={patient.id}
                  className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-lg transition-all"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                        <User size={20} />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800">
                          {patient.name}
                        </h3>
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
                      <p className="text-sm text-slate-700">
                        {patient.summary}
                      </p>
                    </div>

                    {patient.appointment_date && (
                      <div className="flex gap-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 w-full">
                          <CalendarIcon size={14} className="text-blue-500" />
                          <span className="font-semibold">
                            {patient.appointment_date}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-600 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 w-full">
                          <Clock size={14} className="text-blue-500" />
                          <span className="font-semibold">
                            {patient.appointment_time}
                          </span>
                        </div>
                      </div>
                    )}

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
                          {patient.symptoms.length > 0
                            ? patient.symptoms.join(", ")
                            : "None"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
