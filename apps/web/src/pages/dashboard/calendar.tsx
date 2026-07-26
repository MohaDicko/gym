import { useEffect, useState, useContext } from 'react';
import Head from 'next/head';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import { api } from '../../utils/api';
import { AuthContext } from '../_app';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import format from 'date-fns/format';
import parse from 'date-fns/parse';
import startOfWeek from 'date-fns/startOfWeek';
import getDay from 'date-fns/getDay';
import fr from 'date-fns/locale/fr';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const locales = {
  'fr': fr,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

type ClassEvent = {
  id: string;
  name: string;
  capacity: number;
  schedule: string;
};

type CalendarEvent = {
  id: string;
  title: string;
  start: Date;
  end: Date;
  resource: ClassEvent;
};

export default function CalendarPage() {
  const { user } = useContext(AuthContext);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Booking modal state
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const classes = await api<ClassEvent[]>('/classes');
      const formattedEvents = classes.map(c => {
        const start = new Date(c.schedule);
        const end = new Date(start.getTime() + 60 * 60 * 1000); // Assume 1 hour classes
        return {
          id: c.id,
          title: c.name,
          start,
          end,
          resource: c,
        };
      });
      setEvents(formattedEvents);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectEvent = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setError(null);
  };

  const handleBook = async () => {
    if (!selectedEvent || !user) return;
    setBookingLoading(true);
    setError(null);
    try {
      await api('/bookings', {
        method: 'POST',
        body: JSON.stringify({ classId: selectedEvent.id, userId: user.id })
      });
      alert('Réservation réussie !');
      setSelectedEvent(null);
    } catch (e: any) {
      setError(e.message || 'Erreur lors de la réservation');
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Planning des cours — Gyme SAAS</title>
      </Head>
      <div className="page-wrapper">
        <Header />
        <main className="main-content" style={{ padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column' }}>
          <div style={{ marginBottom: '2rem' }}>
            <h1 className="page-title">🗓 Planning des cours</h1>
            <p className="text-muted" style={{ marginTop: '0.25rem', fontSize: '0.875rem' }}>
              Consultez le planning et réservez vos séances.
            </p>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="data-card" style={{ flex: 1, minHeight: '600px', padding: '1rem', background: 'var(--color-surface)', overflow: 'hidden' }}>
              <style>{`
                .rbc-calendar { font-family: 'Inter', sans-serif; color: var(--color-text); }
                .rbc-header { padding: 0.5rem; font-weight: 600; border-bottom: 1px solid var(--color-border) !important; border-left: 1px solid var(--color-border) !important; }
                .rbc-month-view, .rbc-time-view, .rbc-agenda-view { border: 1px solid var(--color-border) !important; border-radius: var(--radius-sm); }
                .rbc-day-bg + .rbc-day-bg { border-left: 1px solid var(--color-border) !important; }
                .rbc-month-row + .rbc-month-row { border-top: 1px solid var(--color-border) !important; }
                .rbc-off-range-bg { background: rgba(0,0,0,0.2) !important; }
                .rbc-today { background: rgba(138, 97, 255, 0.05) !important; }
                .rbc-event { background: var(--color-primary) !important; border-radius: 4px; padding: 2px 5px; }
                .rbc-toolbar button { color: var(--color-text); border: 1px solid var(--color-border); border-radius: 4px; background: var(--color-surface-2); }
                .rbc-toolbar button:hover, .rbc-toolbar button:active, .rbc-toolbar button.rbc-active { background: var(--color-primary) !important; color: #fff !important; border-color: var(--color-primary) !important; box-shadow: none !important; }
                .rbc-timeslot-group { border-bottom: 1px solid var(--color-border) !important; }
                .rbc-day-slot .rbc-time-slot { border-top: 1px solid rgba(255,255,255,0.05) !important; }
                .rbc-time-content > * + * > * { border-left: 1px solid var(--color-border) !important; }
                .rbc-time-header-content { border-left: 1px solid var(--color-border) !important; }
              `}</style>
              <Calendar
                localizer={localizer}
                events={events}
                startAccessor="start"
                endAccessor="end"
                style={{ height: '100%' }}
                culture="fr"
                messages={{
                  next: "Suivant",
                  previous: "Précédent",
                  today: "Aujourd'hui",
                  month: "Mois",
                  week: "Semaine",
                  day: "Jour",
                  agenda: "Agenda",
                  date: "Date",
                  time: "Heure",
                  event: "Événement",
                  noEventsInRange: "Aucun cours sur cette période."
                }}
                onSelectEvent={handleSelectEvent}
              />
            </div>
          )}
        </main>
        <Footer />
      </div>

      <Modal isOpen={!!selectedEvent} onClose={() => setSelectedEvent(null)} title="Détails du cours">
        {selectedEvent && (
          <>
            {error && (
              <div style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 'var(--radius-sm)', padding: '0.6rem 0.9rem', color: 'hsl(0,72%,70%)', fontSize: '0.85rem', marginBottom: '1rem' }}>
                ⚠ {error}
              </div>
            )}
            
            <div style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--color-primary-light)' }}>
                {selectedEvent.title}
              </h2>
              <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <span>📅 <strong>Date :</strong> {format(selectedEvent.start, 'dd MMMM yyyy', { locale: fr })}</span>
                <span>⏰ <strong>Heure :</strong> {format(selectedEvent.start, 'HH:mm')} - {format(selectedEvent.end, 'HH:mm')}</span>
                <span>👥 <strong>Capacité :</strong> {selectedEvent.resource.capacity} places max</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1rem', borderTop: '1px solid var(--color-border)', paddingTop: '1rem' }}>
              <button className="btn btn-ghost" onClick={() => setSelectedEvent(null)}>Annuler</button>
              <button className="btn" onClick={handleBook} disabled={bookingLoading}>
                {bookingLoading ? 'Réservation...' : 'Réserver ce cours'}
              </button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
