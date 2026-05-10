import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiCalendar, FiList, FiShare2, FiMapPin, FiClock, FiDollarSign, FiCopy, FiCheck } from 'react-icons/fi';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import format from 'date-fns/format';
import parse from 'date-fns/parse';
import startOfWeek from 'date-fns/startOfWeek';
import getDay from 'date-fns/getDay';
import enUS from 'date-fns/locale/en-US';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import toast from 'react-hot-toast';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const locales = { 'en-US': enUS };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

const ItineraryView = () => {
  const { id } = useParams();
  const [trip, setTrip] = useState(null);
  const [stops, setStops] = useState([]);
  const [viewMode, setViewMode] = useState('timeline');
  const [loading, setLoading] = useState(true);
  const [shareToken, setShareToken] = useState(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchItinerary();
  }, [id]);

  const fetchItinerary = async () => {
    try {
      const [tripRes, stopsRes] = await Promise.all([
        api.get(`/trips/${id}/`),
        api.get(`/trips/${id}/stops/`),
      ]);
      setTrip(tripRes.data);
      setStops(stopsRes.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load itinerary');
      // Mock fallback for development
      setTrip({ id, name: 'Sample Trip', start_date: '2026-06-01', end_date: '2026-06-07' });
      setStops([
        {
          id: 1,
          city: { id: 1, name: 'Paris', country: 'France' },
          start_date: '2026-06-01',
          end_date: '2026-06-03',
          activities: [
            {
              id: 1,
              activity: { name: 'Eiffel Tower', description: 'Iconic landmark', estimated_cost: 25, duration_hours: 2 },
              scheduled_time: '2026-06-01T10:00:00',
            },
          ],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    try {
      const res = await api.post(`/trips/${id}/share/`);
      setShareToken(res.data.share_token);
      setShowShareModal(true);
    } catch (err) {
      toast.error('Failed to generate share link');
      // Mock token
      setShareToken('mock-share-token-123');
      setShowShareModal(true);
    }
  };

  const copyToClipboard = () => {
    const url = `${window.location.origin}/share/${shareToken}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success('Link copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const buildTimeline = () => {
    const timeline = [];
    stops.forEach(stop => {
      const stopStart = new Date(stop.start_date);
      const stopEnd = new Date(stop.end_date);
      const daysDiff = Math.floor((stopEnd - stopStart) / (1000 * 60 * 60 * 24)) + 1;
      for (let i = 0; i < daysDiff; i++) {
        const currentDate = new Date(stopStart);
        currentDate.setDate(stopStart.getDate() + i);
        const dateStr = currentDate.toISOString().split('T')[0];
        const dayActivities = (stop.activities || []).filter(act => {
          const actDate = act.scheduled_time ? new Date(act.scheduled_time).toISOString().split('T')[0] : null;
          return actDate === dateStr;
        });
        timeline.push({
          date: currentDate,
          city: stop.city.name,
          activities: dayActivities,
        });
      }
    });
    timeline.sort((a, b) => a.date - b.date);
    return timeline;
  };

  const getCalendarEvents = () => {
    const events = [];
    stops.forEach(stop => {
      (stop.activities || []).forEach(act => {
        if (act.scheduled_time) {
          events.push({
            title: act.activity.name,
            start: new Date(act.scheduled_time),
            end: new Date(new Date(act.scheduled_time).getTime() + (act.activity.duration_hours || 1) * 60 * 60 * 1000),
            resource: { city: stop.city.name, cost: act.activity.estimated_cost },
          });
        }
      });
    });
    return events;
  };

  if (loading) return <LoadingSpinner />;

  const timelineData = buildTimeline();
  const calendarEvents = getCalendarEvents();
  const totalActivities = stops.reduce((sum, s) => sum + (s.activities?.length || 0), 0);
  const totalCost = stops.reduce((sum, s) => sum + (s.activities?.reduce((acc, a) => acc + (a.activity.estimated_cost || 0), 0) || 0), 0);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>{trip?.name}</h1>
          <p style={{ color: '#64748b' }}>{trip?.start_date} → {trip?.end_date}</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setViewMode('timeline')}
            className={viewMode === 'timeline' ? 'btn-primary' : 'btn-secondary'}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          >
            <FiList /> Day-wise
          </button>
          <button
            onClick={() => setViewMode('calendar')}
            className={viewMode === 'calendar' ? 'btn-primary' : 'btn-secondary'}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          >
            <FiCalendar /> Calendar
          </button>
          <button onClick={handleShare} className="btn-primary" style={{ background: '#10b981' }}>
            <FiShare2 /> Share
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid-3 mb-6">
        <div className="card text-center"><h3 className="text-sm text-gray-500">Stops</h3><p className="text-2xl font-bold">{stops.length}</p></div>
        <div className="card text-center"><h3 className="text-sm text-gray-500">Activities</h3><p className="text-2xl font-bold">{totalActivities}</p></div>
        <div className="card text-center"><h3 className="text-sm text-gray-500">Est. Cost</h3><p className="text-2xl font-bold">${totalCost.toLocaleString()}</p></div>
      </div>

      {/* Main View */}
      {viewMode === 'timeline' ? (
        timelineData.length === 0 ? (
          <div className="card text-center">No activities scheduled yet.</div>
        ) : (
          timelineData.map((day, idx) => (
            <div key={idx} className="card mb-4">
              <h3 className="text-lg font-bold mb-2">📅 {day.date.toDateString()} – {day.city}</h3>
              {day.activities.length === 0 ? (
                <p className="text-gray-400 italic">No activities this day</p>
              ) : (
                day.activities.map(act => (
                  <div key={act.id} className="flex flex-wrap gap-3 py-2 border-t border-gray-100">
                    <div className="flex-1"><strong>{act.activity.name}</strong><div className="text-xs text-gray-500">{act.activity.description}</div></div>
                    <div className="flex gap-4 items-center text-sm"><FiClock /> {act.scheduled_time ? new Date(act.scheduled_time).toLocaleTimeString() : 'TBD'}</div>
                    <div className="flex gap-1 items-center text-sm"><FiDollarSign /> {act.activity.estimated_cost}</div>
                  </div>
                ))
              )}
            </div>
          ))
        )
      ) : (
        <div className="card" style={{ height: '600px' }}>
          <Calendar
            localizer={localizer}
            events={calendarEvents}
            startAccessor="start"
            endAccessor="end"
            style={{ height: 550 }}
            tooltipAccessor={event => `${event.title} (${event.resource.city}) - $${event.resource.cost}`}
          />
        </div>
      )}

      {/* Share Modal */}
      {showShareModal && (
        <div className="modal-overlay" onClick={() => setShowShareModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold mb-3">Share this itinerary</h3>
            <p className="mb-4">Anyone with the link can view your trip plan.</p>
            <div className="flex gap-2 mb-4">
              <input type="text" readOnly value={`${window.location.origin}/share/${shareToken}`} className="input-field flex-1" />
              <button onClick={copyToClipboard} className="btn-primary flex items-center gap-1">{copied ? <FiCheck /> : <FiCopy />} Copy</button>
            </div>
            <div className="flex gap-3 mb-4">
              <a href={`https://twitter.com/intent/tweet?text=Check%20out%20my%20trip%20to%20${trip?.name}&url=${window.location.origin}/share/${shareToken}`} target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ background: '#1da1f2' }}>Twitter</a>
              <a href={`https://www.facebook.com/sharer/sharer.php?u=${window.location.origin}/share/${shareToken}`} target="_blank" rel="noopener noreferrer" className="btn-primary" style={{ background: '#4267b2' }}>Facebook</a>
            </div>
            <button onClick={() => setShowShareModal(false)} className="btn-secondary w-full">Close</button>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default ItineraryView;