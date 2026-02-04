import React from 'react';
import Form from '../components/Forms';
import Home from '../components/Home';
import Calendar from './Calendar';
import './App.css';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import { Routes, Route, Router } from 'react-router-dom';
import { useState } from 'react';

const theme = createTheme({
  typography: {
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
      '"Apple Color Emoji"',
      '"Segoe UI Emoji"',
      '"Segoe UI Symbol"',
    ].join(','),
  },
  components: {
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: '8px',
          }
        }
      }
    }
  }
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <div className="app-container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/forms" element={<Form />} />
        </Routes>
      </div>
    </ThemeProvider>
  );
}

export default App;