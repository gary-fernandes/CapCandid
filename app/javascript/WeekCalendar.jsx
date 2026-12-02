import React, {useMemo, useState} from "react";
import {Icon, dateFr, editEntretien} from "./ui";
import useEntrance from "./useEntrance";

const weekdays = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

// Shift civil dates in UTC so daylight-saving changes never skip a calendar day.
function shift(date, days) {
  const result = new Date(date + "T12:00:00Z");
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

export default function WeekCalendar({today, events}) {
  const [offset, setOffset] = useState(0);
  const weekday = new Date(today + "T12:00:00Z").getUTCDay();
  const monday = shift(today, -((weekday + 6) % 7) + offset * 7);
  const days = weekdays.map((_, i) => shift(monday, i));
  const animationRef = useEntrance(monday, 6);
  const byDay = useMemo(() => {
    const grouped = new Map();
    for (const event of events) {
      if (!grouped.has(event.jour)) grouped.set(event.jour, []);
      grouped.get(event.jour).push(event);
    }
    return grouped;
  }, [events]);

  return <section className="calendar panel" aria-labelledby="week-title">
    <div className="calendar-head">
      <div><h2 id="week-title">Agenda de la semaine</h2>
        <p aria-live="polite">{dateFr(monday, {day:"numeric",month:"long"})} – {dateFr(days[6])}</p>
      </div>
      <div className="week-controls">
        <button aria-label="Semaine précédente" onClick={() => setOffset(n => n - 1)}><Icon name="previous"/></button>
        <button onClick={() => setOffset(0)}>Cette semaine</button>
        <button aria-label="Semaine suivante" onClick={() => setOffset(n => n + 1)}><Icon name="next"/></button>
      </div>
    </div>
    <div ref={animationRef} className="week-grid">
      {days.map((day, i) => <div key={day} className={"week-day" + (day === today ? " is-today" : "")}>
        <h3 aria-current={day === today ? "date" : undefined}><span>{weekdays[i]}</span><time dateTime={day}>{Number(day.slice(-2))}</time></h3>
        <div className="day-events">{(byDay.get(day) || []).map(event =>
          <a className="meeting" key={event.id} href={editEntretien(event.candidature_id, event.id)}>
            <time>{event.heure}</time><strong>{event.entreprise}</strong><span>{event.format_entretien}</span>
          </a>)}</div>
      </div>)}
    </div>
  </section>;
}
