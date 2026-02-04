import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar as CalendarIcon,
  Clock,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

// Helper to generate slots
const TOTAL_SLOTS = 24; // 9:00 to 17:00 (20 min intervals)

function getDaySlots(dateStr, bookedData) {
  // bookedData is array of { appointment_date: 'YYYY-MM-DD', appointment_time: 'HH:MM' }
  const slots = new Array(TOTAL_SLOTS).fill(false);

  if (!bookedData) return slots;

  const daysBookings = bookedData.filter((b) => b.appointment_date === dateStr);

  daysBookings.forEach((booking) => {
    // Convert time '09:20' back to index
    if (booking.appointment_time) {
      const [hh, mm] = booking.appointment_time.split(":").map(Number);
      // 9:00 is index 0. (hh * 60 + mm - 540) / 20
      const minutesSince9 = hh * 60 + mm - 9 * 60;
      const index = Math.floor(minutesSince9 / 20);
      if (index >= 0 && index < TOTAL_SLOTS) {
        slots[index] = true;
      }
    }
  });

  return slots;
}

export default function Calendar({ onSlotSelect, isEmbedded = false }) {
  const [today] = useState(new Date());
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [bookedData, setBookedData] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);

  useEffect(() => {
    fetch("/api/booked-slots")
      .then((res) => res.json())
      .then((data) => {
        console.log("Booked slots fetched:", data);
        setBookedData(data);
      })
      .catch((err) => console.error("Failed to fetch slots", err));
  }, []);

  const firstDay = new Date(year, month, 1);
  const startWeekday = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  // Helper styles for status colors
  const getDayStatus = (day) => {
    if (!day) return null;
    // Format YYYY-MM-DD
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const slots = getDaySlots(dateStr, bookedData);
    const filled = slots.filter(Boolean).length;
    const ratio = filled / TOTAL_SLOTS;

    if (ratio >= 1.0) return "bg-red-500 hover:bg-red-600 focus:ring-red-400";
    if (ratio >= 0.5)
      return "bg-yellow-500 hover:bg-yellow-600 focus:ring-yellow-400";
    return "bg-green-500 hover:bg-green-600 focus:ring-green-400";
  };

  const containerClass = isEmbedded
    ? "w-full flex gap-8 flex-col lg:flex-row items-start relative z-10"
    : "min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:px-6 lg:px-8 relative overflow-hidden";

  const content = (
    <div
      className={
        isEmbedded
          ? "w-full"
          : "relative z-10 w-full max-w-5xl flex gap-8 flex-col lg:flex-row items-start"
      }
    >
      {/* Calendar Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex-1 w-full bg-white rounded-2xl shadow-xl border border-slate-100 p-6 sm:p-8"
      >
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <CalendarIcon className="text-blue-600" />
            {new Date(year, month).toLocaleString(undefined, {
              month: "long",
            })}{" "}
            {year}
          </h2>

          <div className="flex gap-2">
            <button
              onClick={() => {
                if (month === 0) {
                  setMonth(11);
                  setYear((y) => y - 1);
                } else {
                  setMonth((m) => m - 1);
                }
              }}
              className="p-2 hover:bg-slate-100 rounded-full"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => {
                if (month === 11) {
                  setMonth(0);
                  setYear((y) => y + 1);
                } else {
                  setMonth((m) => m + 1);
                }
              }}
              className="p-2 hover:bg-slate-100 rounded-full"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 sm:gap-4 mb-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div
              key={d}
              className="text-center font-semibold text-slate-400 text-xs sm:text-sm uppercase tracking-wider mb-2"
            >
              {d}
            </div>
          ))}

          {cells.map((day, idx) => (
            <div key={idx} className="aspect-square">
              {day ? (
                <button
                  onClick={() => setSelectedDay(day)}
                  className={`w-full h-full rounded-xl flex items-center justify-center text-sm sm:text-base font-bold text-white shadow-sm transition-all transform hover:scale-105 focus:outline-none focus:ring-4 ring-offset-2 ${getDayStatus(day)}`}
                >
                  {day}
                </button>
              ) : (
                <div className="w-full h-full" />
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-center gap-4 text-xs sm:text-sm font-medium text-slate-500">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-green-500" /> Open
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" /> Fast
            Filling
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Full
          </div>
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {selectedDay ? (
          <DaySlotsPanel
            key={selectedDay}
            year={year}
            month={month}
            day={selectedDay}
            bookedData={bookedData}
            onClose={() => setSelectedDay(null)}
            onConfirm={(time) => {
              if (onSlotSelect) {
                const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(selectedDay).padStart(2, "0")}`;
                onSlotSelect(dateStr, time);
              }
            }}
          />
        ) : (
          <div className="hidden lg:flex w-80 min-h-[400px] h-full items-center justify-center bg-white/50 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400 text-center p-8">
            <div className="space-y-4">
              <CalendarIcon size={32} className="mx-auto text-slate-300" />
              <p>Select a date to see times</p>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );

  if (isEmbedded) return content;

  return (
    <div className={containerClass}>
      {/* Background Blobs */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-blue-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-[-10%] left-[-5%] w-96 h-96 bg-green-200/30 rounded-full blur-3xl" />
      </div>
      {content}
    </div>
  );
}

function formatTime(slotIndex) {
  // slotIndex 0 => 9:00, each step is 20 minutes
  const totalMinutes = 9 * 60 + slotIndex * 20;
  const hh = Math.floor(totalMinutes / 60);
  const mm = totalMinutes % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function DaySlotsPanel({ year, month, day, bookedData, onClose, onConfirm }) {
  const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const slots = getDaySlots(dateStr, bookedData);
  const [selectedSlotIndex, setSelectedSlotIndex] = useState(null);

  // If clicked a booked slot, ignore
  // If clicked an available slot, select it

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="w-full lg:w-96 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden"
    >
      <div className="bg-slate-900 px-6 py-4 flex items-center justify-between">
        <h3 className="text-white font-bold flex items-center gap-2">
          <Clock size={18} className="text-blue-400" />
          {day}{" "}
          {new Date(year, month).toLocaleString("default", { month: "short" })}
        </h3>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white transition-colors bg-white/10 hover:bg-white/20 p-1.5 rounded-lg"
        >
          <X size={18} />
        </button>
      </div>

      <div className="p-4 max-h-[400px] overflow-y-auto custom-scrollbar">
        <div className="grid grid-cols-2 gap-3">
          {slots.map((booked, i) => (
            <div
              key={i}
              onClick={() => !booked && setSelectedSlotIndex(i)}
              className={`
                        p-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all
                        ${
                          booked
                            ? "bg-slate-50 border-slate-100 opacity-60 cursor-not-allowed"
                            : selectedSlotIndex === i
                              ? "bg-blue-600 border-blue-600 text-white cursor-pointer shadow-md transform scale-105"
                              : "bg-white border-blue-100 hover:border-blue-400 cursor-pointer shadow-sm hover:shadow-md hover:bg-blue-50/50"
                        }
                    `}
            >
              <div
                className={`text-lg font-bold ${booked ? "text-slate-400" : selectedSlotIndex === i ? "text-white" : "text-slate-800"}`}
              >
                {formatTime(i)}
              </div>
              <div
                className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  booked
                    ? "bg-red-100 text-red-600"
                    : selectedSlotIndex === i
                      ? "bg-white/20 text-white"
                      : "bg-green-100 text-green-700"
                }`}
              >
                {booked ? "Booked" : "Available"}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 border-t border-slate-100 bg-slate-50">
        <button
          disabled={selectedSlotIndex === null}
          onClick={() =>
            selectedSlotIndex !== null &&
            onConfirm(formatTime(selectedSlotIndex))
          }
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl shadow-md hover:shadow-lg transition-all"
        >
          Confirm Time
        </button>
      </div>
    </motion.div>
  );
}
