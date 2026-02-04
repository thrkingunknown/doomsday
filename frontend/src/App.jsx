<<<<<<< Updated upstream
import { useState } from 'react'
import './App.css'
import Calendar from './Calendar'
import './Calendar.css'

function Home({ onOpenCalendar }) {
  return (
    <div>
      <div style={{display:'flex',gap:12,alignItems:'center'}}>
        <a href="https://vite.dev" target="_blank" rel="noreferrer">Vite</a>
        <a href="https://react.dev" target="_blank" rel="noreferrer">React</a>
=======
import React from "react";
import Form from "./components/Forms";
import Home from "./components/Home";
import Calendar from "./components/Calendar";
import Login from "./components/Login";
import DoctorDashboard from "./components/DoctorDashboard";
import PatientDashboard from "./components/PatientDashboard";
import ExternalRedirect from "./components/ExternalRedirect";
import "./App.css";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import { Routes, Route, Router } from "react-router-dom";
import { useState } from "react";

const theme = createTheme({
  typography: {
    fontFamily: [
      "-apple-system",
      "BlinkMacSystemFont",
      '"Segoe UI"',
      "Roboto",
      '"Helvetica Neue"',
      "Arial",
      "sans-serif",
      '"Apple Color Emoji"',
      '"Segoe UI Emoji"',
      '"Segoe UI Symbol"',
    ].join(","),
  },
  components: {
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: "8px",
          },
        },
      },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <div className="app-container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/forms" element={<Form />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/login" element={<Login />} />
          <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
          <Route path="/patient-dashboard" element={<PatientDashboard />} />
          <Route
            path="*"
            element={
              <ExternalRedirect to="https://something-bice-rho.vercel.app/" />
            }
          />
        </Routes>
>>>>>>> Stashed changes
      </div>
      <h1>Welcome</h1>
      <p className="read-the-docs">This demo contains a simple calendar for doctor slots.</p>
      <button onClick={onOpenCalendar} className="nav-link">Open Calendar</button>
    </div>
  )
}

<<<<<<< Updated upstream
function App() {
  const [route, setRoute] = useState('home')
  return (
    <div>
      <nav className="top-nav">
        <div className="nav-brand">Clinic</div>
        <button className={`nav-link ${route==='home' ? 'active' : ''}`} onClick={() => setRoute('home')}>Home</button>
        <button className={`nav-link ${route==='calendar' ? 'active' : ''}`} onClick={() => setRoute('calendar')}>Calendar</button>
      </nav>

      <main style={{padding:16}}>
        {route === 'home' ? (
          <Home onOpenCalendar={() => setRoute('calendar')} />
        ) : (
          <Calendar />
        )}
      </main>
    </div>
  )
}

export default App
=======
export default App;
>>>>>>> Stashed changes
