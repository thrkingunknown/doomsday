import { useState } from 'react'
import './Calendar.css'

function getDaySlots(year, month, day) {
  // returns array of 24 booleans representing 20-minute slots from 9:00 to 16:40
  const slots = []
  const seed = year * 10000 + (month + 1) * 100 + day
  // deterministic pseudo-random booking pattern
  for (let i = 0; i < 24; i++) {
    const v = (seed * (i + 1) * 9301 + 49297) % 233280
    // threshold varies per day to create variability
    const threshold = 0.25 + ((seed % 7) / 28) // 0.25 .. ~0.5
    const booked = (v / 233280) < threshold
    slots.push(Boolean(booked))
  }
  return slots
}

function statusFromSlots(slots) {
  const filled = slots.filter(Boolean).length
  const ratio = filled / slots.length
  if (ratio >= 0.8) return 'red'
  if (ratio >= 0.4) return 'yellow'
  return 'green'
}

export default function Calendar() {
  const today = new Date()
  const year = today.getFullYear()
  const month = today.getMonth() // 0-indexed

  const firstDay = new Date(year, month, 1)
  const startWeekday = firstDay.getDay() // 0 Sun - 6 Sat
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const [selected, setSelected] = useState(null)

  const cells = []
  for (let i = 0; i < startWeekday; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  const handleSelect = (day) => {
    setSelected(day)
  }

  return (
    <div className="calendar-root">
      <div className="calendar-header">
        <h2>
          {firstDay.toLocaleString(undefined, { month: 'long' })} {year}
        </h2>
        <div className="calendar-legend">
          <div className="legend-item"><span className="dot green"/>Free</div>
          <div className="legend-item"><span className="dot yellow"/>Filling</div>
          <div className="legend-item"><span className="dot red"/>Busy</div>
        </div>
      </div>

      <div className="calendar-grid">
        {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d) => (
          <div key={d} className="calendar-weekday">{d}</div>
        ))}

        {cells.map((day, idx) => {
          if (day == null) return <div key={idx} className="calendar-cell empty" />
          const slots = getDaySlots(year, month, day)
          const status = statusFromSlots(slots)
          return (
            <button
              key={idx}
              className={`calendar-cell day ${status} ${selected===day ? 'selected' : ''}`}
              onClick={() => handleSelect(day)}
              title={`Day ${day} — ${status}`}
            >
              <div className="day-number">{day}</div>
              <div className="day-indicator" />
            </button>
          )
        })}
      </div>

      <div className="calendar-footer">
        {selected ? (
          <DaySlotsPanel year={year} month={month} day={selected} onClose={() => setSelected(null)} />
        ) : (
          <div className="selected-info">Click a day to see 20-minute slots (9:00–17:00)</div>
        )}
      </div>
    </div>
  )
}

function formatTime(slotIndex) {
  // slotIndex 0 => 9:00, each step is 20 minutes
  const totalMinutes = 9 * 60 + slotIndex * 20
  const hh = Math.floor(totalMinutes / 60)
  const mm = totalMinutes % 60
  return `${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}`
}

function DaySlotsPanel({ year, month, day, onClose }) {
  const slots = getDaySlots(year, month, day)
  return (
    <div className="slot-panel">
      <div className="slot-panel-header">
        <strong>Slots for {day}/{month+1}/{year}</strong>
        <button className="close-btn" onClick={onClose}>Close</button>
      </div>
      <div className="slots-list">
        {slots.map((booked, i) => (
          <div key={i} className={`slot ${booked ? 'booked' : 'open'}`}>
            <div className="slot-time">{formatTime(i)}</div>
            <div className="slot-status">{booked ? 'Booked' : 'Available'}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
