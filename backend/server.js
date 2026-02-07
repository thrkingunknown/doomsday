const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });
const express = require("express");
const { createClient } = require("@supabase/supabase-js");
const cors = require("cors");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { exec } = require("child_process");

const app = express();

// Middleware
app.use(express.json());

app.use(
  cors({
    origin: [
      ...(process.env.ALLOWED_ORIGINS
        ? process.env.ALLOWED_ORIGINS.split(",")
        : []),
      process.env.FRONTEND_URL,
    ].filter((url) => url && url !== "undefined"),
    credentials: true,
  }),
);

// Supabase Connection
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const geminiApiKey = process.env.GEMINI_API_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Error: SUPABASE_URL and SUPABASE_KEY are required in .env");
}

const supabase = createClient(supabaseUrl, supabaseKey);
const genAI = new GoogleGenerativeAI(geminiApiKey);

console.log("Supabase Client Initialized");

// Routes

// GET: Fetch booked slots for calendar
app.get("/api/booked-slots", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("appointments")
      .select("appointment_date, appointment_time");

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching slots", error: err.message });
  }
});

// GET: Fetch all appointments (For Doctor Dashboard)
app.get("/api/appointments", async (req, res) => {
  try {
    const { data: appointments, error } = await supabase
      .from("appointments")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Supabase GET Error:", error);
      if (error.code === "42P01" || error.code === "PGRST205") {
        return res.status(500).json({
          message:
            "Table 'appointments' not found in Supabase. Please run the SQL script.",
        });
      }
      throw error;
    }

    const compatibilityAppointments = appointments.map((appt) => ({
      ...appt,
      _id: appt.id,
      aiSymptoms: appt.ai_symptoms,
    }));

    res.json(compatibilityAppointments);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching appointments", error: err.message });
  }
});

// POST: Create a new appointment (For Patient Dashboard)
app.post("/api/appointments", async (req, res) => {
  try {
    console.log("------------------------------------------------");
    console.log(
      "Received Appointment Request:",
      JSON.stringify(req.body, null, 2),
    );

    const {
      name,
      age,
      gender,
      address,
      symptoms,
      appointmentDate,
      appointmentTime,
    } = req.body;

    // Basic validation
    if (!name || !age || !gender || !address || !symptoms) {
      console.warn("Missing required fields");
      return res.status(400).json({ message: "All fields are required" });
    }

    let aiAnalysis = {
      priority: 5,
      disease: "Pending Diagnosis",
      summary: "AI analysis pending/failed.",
      symptoms: [],
    };

    if (geminiApiKey) {
      try {
        const model = genAI.getGenerativeModel({
          model: "gemini-3-flash-preview",
          generationConfig: {
            responseMimeType: "application/json",
          },
        });

        const prompt = `For medical purpose, if i tell you the symptoms can you assign a priority from 1-10 where 10 is immediate medical assistance needed and 1 is the common cold. There should be a short summary, suspected disease and Symptoms.

        Patient Symptoms: ${symptoms}
        Patient Age: ${age}
        Patient Gender: ${gender}

        Respond using this JSON schema:
        {
          "priority_score": "integer (1-10)",
          "summary": "string",
          "suspected_disease": "string",
          "symptoms": ["list", "of", "strings"]
        }`;

        const result = await model.generateContent(prompt);
        const responseText = result.response.text();
        const aiData = JSON.parse(responseText);

        aiAnalysis = {
          priority: aiData.priority_score || 5,
          disease: aiData.suspected_disease || "Unknown",
          summary: aiData.summary || "No summary available.",
          symptoms: aiData.symptoms || [],
        };
      } catch (aiError) {
        console.error("Gemini AI Error:", aiError);
        // Fallback to basic processing if AI fails
        aiAnalysis.symptoms = symptoms.split(",").map((s) => s.trim());
      }
    } else {
      // Fallback if no API key
      console.warn("Gemini API Key missing. Skipping AI analysis.");
      aiAnalysis.symptoms = symptoms.split(",").map((s) => s.trim());
    }

    const newAppointment = {
      name,
      age: parseInt(age),
      gender,
      address,
      symptoms,
      ai_symptoms: aiAnalysis.symptoms,
      priority: parseInt(aiAnalysis.priority), // Ensure it is an int
      disease: aiAnalysis.disease,
      summary: aiAnalysis.summary,
      appointment_date: appointmentDate || null,
      appointment_time: appointmentTime || null,
    };

    console.log(
      "Inserting into Supabase:",
      JSON.stringify(newAppointment, null, 2),
    );

    const { data, error } = await supabase
      .from("appointments")
      .insert([newAppointment])
      .select();

    if (error) {
      console.error("Supabase POST Error:", error);
      if (error.code === "42P01" || error.code === "PGRST205") {
        return res.status(500).json({
          message:
            "Table 'appointments' not found in Supabase. Please run the SQL script.",
        });
      }
      throw error;
    }

    const savedAppointment = data[0];
    savedAppointment._id = savedAppointment.id;
    savedAppointment.aiSymptoms = savedAppointment.ai_symptoms;

    res.status(201).json(savedAppointment);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error creating appointment", error: err.message });
  }
});

// GET: Stock Prediction
app.get("/api/predict-stock", (req, res) => {
  const pythonScriptPath = path.join(__dirname, "Order pred", "pred.py");

  exec(`python "${pythonScriptPath}"`, (error, stdout, stderr) => {
    if (error) {
      console.error(`exec error: ${error}`);
      return res.status(500).json({
        message: "Error running prediction model",
        error: error.message,
      });
    }
    if (stderr) {
      console.error(`stderr: ${stderr}`);
      // Some warnings might appear in stderr, so we don't necessarily fail here
    }

    try {
      const predictions = JSON.parse(stdout);
      res.json(predictions);
    } catch (parseError) {
      console.error("Error parsing Python output:", parseError);
      res
        .status(500)
        .json({ message: "Error parsing prediction results", output: stdout });
    }
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
