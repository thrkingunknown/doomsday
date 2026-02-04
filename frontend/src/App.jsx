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
      </div>
      <h1>Welcome</h1>
      <p className="read-the-docs">This demo contains a simple calendar for doctor slots.</p>
      <button onClick={onOpenCalendar} className="nav-link">Open Calendar</button>
    </div>
  )
}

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
