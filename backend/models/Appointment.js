const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  age: {
    type: Number,
    required: true,
  },
  gender: {
    type: String,
    enum: ["male", "female", "other"],
    required: true,
  },
  address: {
    type: String,
    required: true,
  },
  symptoms: {
    type: String, // Kept as string to match form input
    required: true,
  },
  // Fields for Doctor's Dashboard (Mock/AI generated later)
  priority: {
    type: String,
    enum: ["High", "Medium", "Low"],
    default: "Medium",
  },
  disease: {
    type: String,
    default: "Pending Diagnosis",
  },
  summary: {
    type: String,
    default: "No summary available.",
  },
  aiSymptoms: {
    type: [String], // Array of strings for processed symptoms
    default: [],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Appointment", appointmentSchema);
