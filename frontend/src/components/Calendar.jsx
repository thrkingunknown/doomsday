import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  X,
  Clock,
  Calendar as CalendarIcon,
} from "lucide-react";

function getDaySlots(year, month, day) {
  // returns array of 24 booleans representing 20-minute slots from 9:00 to 16:40
  const slots = [];
  const seed = year * 10000 + (month + 1) * 100 + day;
  // deterministic pseudo-random booking pattern
  for (let i = 0; i < 24; i++) {
    const v = (seed * (i + 1) * 9301 + 49297) % 233280;
    // threshold varies per day to create variability
    const threshold = 0.25 + (seed % 7) / 28; // 0.25 .. ~0.5
    const booked = v / 233280 < threshold;
    slots.push(Boolean(booked));
  }
  return slots;
}

function statusFromSlots(slots) {
  const filled = slots.filter(Boolean).length;
  const ratio = filled / slots.length;
  if (ratio >= 0.8) return "red";
  if (ratio >= 0.4) return "yellow";
  return "green";
}

export default function Calendar() {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth(); // 0-indexed

  const firstDay = new Date(year, month, 1);
  const startWeekday = firstDay.getDay(); // 0 Sun - 6 Sat
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const [selected, setSelected] = useState(null);

  const cells = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const handleSelect = (day) => {
    setSelected(day);
  };

  // Helper styles for status colors
  const statusConfig = {
    green: {
      bg: "bg-green-500",
      ring: "focus:ring-green-400",
      badge: "bg-green-100 text-green-700",
    },
    yellow: {
      bg: "bg-yellow-500",
      ring: "focus:ring-yellow-400",
      badge: "bg-yellow-100 text-yellow-700",
    },
    red: {
      bg: "bg-red-500",
      ring: "focus:ring-red-400",
      badge: "bg-red-100 text-red-700",
    },
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Blobs similar to Home */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-blue-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-[-10%] left-[-5%] w-96 h-96 bg-green-200/30 rounded-full blur-3xl delay-1000" />
      </div>

      <div className="relative z-10 w-full max-w-5xl flex gap-8 flex-col lg:flex-row items-start">
        {/* Calendar Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex-1 w-full bg-white rounded-2xl shadow-xl border border-slate-100 p-6 sm:p-8"
        >
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <CalendarIcon className="text-blue-600" />
              {firstDay.toLocaleString(undefined, { month: "long" })} {year}
            </h2>

            {/* Legend */}
            <div className="hidden sm:flex items-center gap-4 text-sm font-medium text-slate-500">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-green-500" /> Free
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />{" "}
                Filling
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Busy
              </div>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 sm:gap-4 mb-2">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div
                key={d}
                className="text-center font-semibold text-slate-400 text-sm uppercase tracking-wider mb-2"
              >
                {d}
              </div>
            ))}

            {cells.map((day, idx) => {
              if (day == null)
                return <div key={idx} className="aspect-square" />;

              const slots = getDaySlots(year, month, day);
              const status = statusFromSlots(slots);
              const colors = statusConfig[status];
              const isSelected = selected === day;

              return (
                <motion.button
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  key={idx}
                  onClick={() => handleSelect(day)}
                  className={`relative aspect-square rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-1
                    ${
                      isSelected
                        ? "border-blue-600 bg-blue-50 ring-4 ring-blue-100 z-10"
                        : "border-slate-100 bg-white hover:border-blue-200 hover:shadow-md"
                    }
                  `}
                >
                  <span
                    className={`text-lg font-bold ${isSelected ? "text-blue-700" : "text-slate-700"}`}
                  >
                    {day}
                  </span>
                  {/* Status Indicator Bar */}
                  <div
                    className={`h-1.5 w-6 sm:w-8 rounded-full ${colors.bg} opacity-80`}
                  />
                </motion.button>
              );
            })}
          </div>

          <div className="mt-6 flex sm:hidden justify-center gap-4 text-sm font-medium text-slate-500">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-green-500" /> Free
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />{" "}
              Filling
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Busy
            </div>
          </div>
        </motion.div>

        {/* Slots Panel (Desktop: Side, Mobile: Bottom/Modal-ish look) */}
        <AnimatePresence mode="wait">
          {selected ? (
            <DaySlotsPanel
              key={selected}
              year={year}
              month={month}
              day={selected}
              onClose={() => setSelected(null)}
            />
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="hidden lg:flex w-80 h-full min-h-[400px] items-center justify-center bg-white/50 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400 text-center p-8"
            >
              <div className="space-y-4">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-300">
                  <Clock size={32} />
                </div>
                <p>Select a day to view available slots</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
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

function DaySlotsPanel({ year, month, day, onClose }) {
  const slots = getDaySlots(year, month, day);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.3 }}
      className="w-full lg:w-96 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden"
    >
      <div className="bg-slate-900 px-6 py-4 flex items-center justify-between">
        <h3 className="text-white font-bold flex items-center gap-2">
          <Clock size={18} className="text-blue-400" />
          Slots for {day}th
        </h3>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white transition-colors bg-white/10 hover:bg-white/20 p-1.5 rounded-lg"
        >
          <X size={18} />
        </button>
      </div>

      <div className="p-4 max-h-[500px] overflow-y-auto custom-scrollbar">
        <div className="grid grid-cols-2 gap-3">
          {slots.map((booked, i) => (
            <div
              key={i}
              className={`
                        p-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all
                        ${
                          booked
                            ? "bg-slate-50 border-slate-100 opacity-60 cursor-not-allowed"
                            : "bg-white border-blue-100 hover:border-blue-400 cursor-pointer shadow-sm hover:shadow-md hover:bg-blue-50/50"
                        }
                    `}
            >
              <div
                className={`text-lg font-bold ${booked ? "text-slate-400" : "text-slate-800"}`}
              >
                {formatTime(i)}
              </div>
              <div
                className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  booked
                    ? "bg-red-100 text-red-600"
                    : "bg-green-100 text-green-700"
                }`}
              >
                {booked ? "Booked" : "Available"}
              </div>
            </div>
          ))}
        </div>
        {slots.every((s) => s) && (
          <div className="text-center py-8 text-slate-500">
            No slots available for this day.
          </div>
        )}
      </div>

      <div className="p-4 border-t border-slate-100 bg-slate-50">
        <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-md hover:shadow-lg transition-all">
          Confirm Selected
        </button>
      </div>
    </motion.div>
  );
}
