import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  restrictToVerticalAxis,
  restrictToParentElement,
} from '@dnd-kit/modifiers';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { FiPlus, FiMenu, FiTrash2, FiClock, FiDollarSign, FiSave, FiX, FiSearch } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

// ------------------------------------------------------------
// Inline modal styles (so no external CSS needed)
// ------------------------------------------------------------
const modalOverlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0,0,0,0.6)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1000,
};
const modalContentStyle = {
  background: 'white',
  borderRadius: '16px',
  maxWidth: '90%',
  width: '500px',
  maxHeight: '80vh',
  overflowY: 'auto',
  padding: '24px',
  boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
};

// ------------------------------------------------------------
// Extended mock city database (30+ cities)
// ------------------------------------------------------------
const MOCK_CITIES = [
  { id: 1, name: 'Paris', country: 'France', popularity_score: 98 },
  { id: 2, name: 'Tokyo', country: 'Japan', popularity_score: 96 },
  { id: 3, name: 'New York', country: 'USA', popularity_score: 95 },
  { id: 4, name: 'London', country: 'UK', popularity_score: 94 },
  { id: 5, name: 'Rome', country: 'Italy', popularity_score: 92 },
  { id: 6, name: 'Barcelona', country: 'Spain', popularity_score: 91 },
  { id: 7, name: 'Bangkok', country: 'Thailand', popularity_score: 90 },
  { id: 8, name: 'Istanbul', country: 'Turkey', popularity_score: 89 },
  { id: 9, name: 'Dubai', country: 'UAE', popularity_score: 88 },
  { id: 10, name: 'Singapore', country: 'Singapore', popularity_score: 87 },
  { id: 11, name: 'Kuala Lumpur', country: 'Malaysia', popularity_score: 86 },
  { id: 12, name: 'Amsterdam', country: 'Netherlands', popularity_score: 85 },
  { id: 13, name: 'Berlin', country: 'Germany', popularity_score: 84 },
  { id: 14, name: 'Vienna', country: 'Austria', popularity_score: 83 },
  { id: 15, name: 'Prague', country: 'Czech Republic', popularity_score: 82 },
  { id: 16, name: 'Lisbon', country: 'Portugal', popularity_score: 81 },
  { id: 17, name: 'Athens', country: 'Greece', popularity_score: 80 },
  { id: 18, name: 'Sydney', country: 'Australia', popularity_score: 79 },
  { id: 19, name: 'Cape Town', country: 'South Africa', popularity_score: 78 },
  { id: 20, name: 'Rio de Janeiro', country: 'Brazil', popularity_score: 77 },
];

// Mock activities per city (for demo)
const MOCK_ACTIVITIES = {
  1: [
    { id: 101, name: 'Eiffel Tower', description: 'Iconic landmark', estimated_cost: 25, duration_hours: 2 },
    { id: 102, name: 'Louvre Museum', description: 'Art masterpieces', estimated_cost: 17, duration_hours: 3 },
  ],
  2: [
    { id: 201, name: 'Tokyo Skytree', description: 'Observation deck', estimated_cost: 20, duration_hours: 2 },
    { id: 202, name: 'Senso-ji Temple', description: 'Ancient temple', estimated_cost: 0, duration_hours: 1.5 },
  ],
};

// ------------------------------------------------------------
// SortableStopItem Component
// ------------------------------------------------------------
const SortableStopItem = ({ stop, index, onRemove, onAddActivity, onRemoveActivity }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: stop.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    marginBottom: '16px',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: '16px',
    padding: '16px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
  };

  return (
    <div ref={setNodeRef} style={style}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px', flexWrap: 'wrap' }}>
        <div {...listeners} style={{ cursor: 'grab', fontSize: '20px' }}><FiMenu /></div>
        <h3 style={{ fontSize: '18px', fontWeight: 'bold', flex: 1 }}>{index + 1}. {stop.city?.name}</h3>
        <button onClick={onAddActivity} className="btn-secondary" style={{ padding: '4px 12px' }}>
          <FiPlus /> Activity
        </button>
        <button onClick={onRemove} className="btn-secondary" style={{ background: '#fee2e2', color: '#dc2626' }}>
          <FiTrash2 />
        </button>
      </div>
      <div style={{ marginBottom: '8px', fontSize: '13px', color: '#64748b' }}>
        📅 {stop.start_date} → {stop.end_date}
      </div>
      <div>
        {!stop.activities || stop.activities.length === 0 ? (
          <p style={{ fontSize: '13px', color: '#94a3b8', fontStyle: 'italic' }}>No activities scheduled</p>
        ) : (
          stop.activities.map(act => (
            <div key={act.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #e2e8f0', padding: '8px 0' }}>
              <div>
                <strong>{act.activity?.name || act.name}</strong>
                <br />
                <span style={{ fontSize: '12px' }}>
                  <FiClock /> {act.scheduled_time ? new Date(act.scheduled_time).toLocaleString() : 'TBD'}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <span><FiDollarSign /> {act.activity?.estimated_cost || act.estimated_cost || 0}</span>
                <button onClick={() => onRemoveActivity(stop.id, act.id)} style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer' }}>
                  <FiTrash2 />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// ------------------------------------------------------------
// CitySearchModal – search city (uses static mock + API fallback)
// ------------------------------------------------------------
const CitySearchModal = ({ onClose, onSelectCity }) => {
  const [query, setQuery] = useState('');
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const delay = setTimeout(() => {
      if (query.length > 1) {
        setLoading(true);
        // Try real API first, fallback to static mock
        api.get(`/cities/?search=${query}`)
          .then(res => setCities(res.data.results || res.data))
          .catch(() => {
            // Use static mock filter
            const filtered = MOCK_CITIES.filter(c =>
              c.name.toLowerCase().includes(query.toLowerCase()) ||
              c.country.toLowerCase().includes(query.toLowerCase())
            );
            setCities(filtered);
          })
          .finally(() => setLoading(false));
      } else {
        setCities([]);
      }
    }, 300);
    return () => clearTimeout(delay);
  }, [query]);

  return (
    <div style={modalOverlayStyle} onClick={onClose}>
      <div style={modalContentStyle} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '20px', fontWeight: 'bold' }}>Add a city</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <FiX size={24} />
          </button>
        </div>
        <div style={{ position: 'relative' }}>
          <FiSearch style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
          <input
            type="text"
            placeholder="Search city (e.g., Paris, Tokyo)..."
            className="input-field"
            style={{ paddingLeft: '38px' }}
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
        <div style={{ marginTop: '16px', maxHeight: '50vh', overflowY: 'auto' }}>
          {loading && <p className="text-center">Loading...</p>}
          {cities.map(city => (
            <div
              key={city.id}
              style={{ marginBottom: '8px', cursor: 'pointer', padding: '12px', borderRadius: '12px', backgroundColor: '#f8fafc' }}
              onClick={() => onSelectCity(city)}
            >
              <strong>{city.name}, {city.country}</strong>
              <div style={{ fontSize: '12px', color: '#64748b' }}>✨ Popularity: {city.popularity_score}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------
// ActivitySearchModal – search activities (mock + API fallback)
// ------------------------------------------------------------
const ActivitySearchModal = ({ cityId, onClose, onSelectActivity }) => {
  const [query, setQuery] = useState('');
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [scheduledTime, setScheduledTime] = useState('');

  useEffect(() => {
    if (!cityId) return;
    const delay = setTimeout(() => {
      setLoading(true);
      api.get(`/cities/${cityId}/activities/?search=${query}`)
        .then(res => setActivities(res.data))
        .catch(() => {
          // Use static mock activities for that city (or fallback to generic)
          const mockActs = MOCK_ACTIVITIES[cityId] || [
            { id: 999, name: 'City Tour', description: 'Explore highlights', estimated_cost: 50, duration_hours: 3 },
            { id: 998, name: 'Local Food Experience', description: 'Taste traditional dishes', estimated_cost: 30, duration_hours: 2 },
          ];
          const filtered = mockActs.filter(a => a.name.toLowerCase().includes(query.toLowerCase()));
          setActivities(filtered);
        })
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(delay);
  }, [cityId, query]);

  const handleSelect = (activity) => {
    if (!scheduledTime) {
      toast.error('Please select a date and time');
      return;
    }
    onSelectActivity(activity, scheduledTime);
  };

  return (
    <div style={modalOverlayStyle} onClick={onClose}>
      <div style={{ ...modalContentStyle, width: '550px' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '20px', fontWeight: 'bold' }}>Add Activity</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <FiX size={24} />
          </button>
        </div>
        <div style={{ marginBottom: '12px' }}>
          <label>When? (date & time)</label>
          <input type="datetime-local" className="input-field" value={scheduledTime} onChange={e => setScheduledTime(e.target.value)} />
        </div>
        <div style={{ position: 'relative' }}>
          <FiSearch style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
          <input
            type="text"
            placeholder="Search activities..."
            className="input-field"
            style={{ paddingLeft: '38px' }}
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
        <div style={{ marginTop: '16px', maxHeight: '50vh', overflowY: 'auto' }}>
          {loading && <p>Loading...</p>}
          {activities.map(act => (
            <div
              key={act.id}
              style={{ marginBottom: '8px', cursor: 'pointer', padding: '12px', borderRadius: '12px', backgroundColor: '#f8fafc' }}
              onClick={() => handleSelect(act)}
            >
              <strong>{act.name}</strong>
              <div style={{ fontSize: '13px', color: '#64748b' }}>{act.description?.slice(0, 100)}</div>
              <div>💰 ${act.estimated_cost} | ⏱️ {act.duration_hours}h</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------
// Main ItineraryBuilder
// ------------------------------------------------------------
const ItineraryBuilder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [stops, setStops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showCityModal, setShowCityModal] = useState(false);
  const [showActivityModal, setShowActivityModal] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tripRes, stopsRes] = await Promise.all([
          api.get(`/trips/${id}/`),
          api.get(`/trips/${id}/stops/`),
        ]);
        setTrip(tripRes.data);
        setStops(stopsRes.data);
      } catch (err) {
        console.error(err);
        toast.error('Failed to load itinerary, using mock trip');
        // Mock fallback: create a temporary trip object
        setTrip({ name: 'My Trip', start_date: '2026-06-01', end_date: '2026-06-07' });
        setStops([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      const oldIndex = stops.findIndex(s => s.id === active.id);
      const newIndex = stops.findIndex(s => s.id === over.id);
      setStops(arrayMove(stops, oldIndex, newIndex));
    }
  };

  const addStop = async (city) => {
    if (!city) return;
    try {
      const newStop = {
        trip: id,
        city: city.id,
        start_date: trip.start_date,
        end_date: trip.end_date,
        order_index: stops.length,
      };
      const res = await api.post(`/trips/${id}/stops/`, newStop);
      setStops([...stops, { ...res.data, city: city, activities: [] }]);
      toast.success(`Added ${city.name}`);
    } catch (err) {
      console.error(err);
      // Mock stop addition (so it always works)
      const mockStop = {
        id: Date.now(),
        city: city,
        start_date: trip.start_date,
        end_date: trip.end_date,
        activities: [],
        order_index: stops.length,
      };
      setStops([...stops, mockStop]);
      toast.success(`(Mock) Added ${city.name}`);
    }
  };

  const removeStop = async (stopId) => {
    if (!window.confirm('Remove this stop and its activities?')) return;
    try {
      await api.delete(`/stops/${stopId}/`);
      setStops(stops.filter(s => s.id !== stopId));
      toast.success('Stop removed');
    } catch (err) {
      toast.error('Remove failed, updating locally');
      setStops(stops.filter(s => s.id !== stopId));
    }
  };

  const addActivityToStop = async (stopId, activity, scheduledTime) => {
    try {
      const newTripActivity = {
        stop: stopId,
        activity: activity.id,
        scheduled_time: scheduledTime,
      };
      const res = await api.post(`/stops/${stopId}/activities/`, newTripActivity);
      const updatedStops = stops.map(stop => {
        if (stop.id === stopId) {
          return {
            ...stop,
            activities: [...(stop.activities || []), { ...res.data, activity }],
          };
        }
        return stop;
      });
      setStops(updatedStops);
      toast.success(`Added ${activity.name}`);
    } catch (err) {
      console.error(err);
      const mockAct = { id: Date.now(), activity, scheduled_time: scheduledTime };
      const updatedStops = stops.map(stop => {
        if (stop.id === stopId) {
          return {
            ...stop,
            activities: [...(stop.activities || []), mockAct],
          };
        }
        return stop;
      });
      setStops(updatedStops);
      toast.success(`(Mock) Added ${activity.name}`);
    }
  };

  const removeActivity = async (stopId, tripActivityId) => {
    try {
      await api.delete(`/trip-activities/${tripActivityId}/`);
      const updatedStops = stops.map(stop => {
        if (stop.id === stopId) {
          return { ...stop, activities: stop.activities.filter(a => a.id !== tripActivityId) };
        }
        return stop;
      });
      setStops(updatedStops);
      toast.success('Activity removed');
    } catch (err) {
      toast.error('Remove failed, updating locally');
      const updatedStops = stops.map(stop => {
        if (stop.id === stopId) {
          return { ...stop, activities: stop.activities.filter(a => a.id !== tripActivityId) };
        }
        return stop;
      });
      setStops(updatedStops);
    }
  };

  const saveOrder = async () => {
    setSaving(true);
    try {
      const updates = stops.map((stop, idx) => api.patch(`/stops/${stop.id}/`, { order_index: idx }));
      await Promise.all(updates);
      toast.success('Itinerary order saved');
    } catch (err) {
      toast.error('Save failed, but order is still local');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      {/* Blurred background */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: 'url("https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=1600&h=900&fit=crop")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(8px)',
          transform: 'scale(1.05)',
          zIndex: -2,
        }}
      />
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)', zIndex: -1 }} />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        style={{ padding: '2rem', position: 'relative', zIndex: 1, maxWidth: '1000px', margin: '0 auto' }}
      >
        <div className="flex justify-between items-center mb-6" style={{ flexWrap: 'wrap', gap: '16px' }}>
          <h1 style={{ color: 'white', textShadow: '0 2px 4px black' }}>🏗️ Build Itinerary: {trip?.name}</h1>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button onClick={() => setShowCityModal(true)} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <FiPlus /> Add Stop
            </button>
            <button onClick={saveOrder} disabled={saving} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <FiSave /> {saving ? 'Saving...' : 'Save Order'}
            </button>
          </div>
        </div>

        {stops.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: '24px' }}>
            <p>No stops yet. Click "Add Stop" to start planning.</p>
            <button onClick={() => setShowCityModal(true)} className="btn-primary" style={{ marginTop: '16px' }}>
              + Add First Stop
            </button>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
            modifiers={[restrictToVerticalAxis, restrictToParentElement]}
          >
            <SortableContext items={stops.map(s => s.id)} strategy={verticalListSortingStrategy}>
              {stops.map((stop, idx) => (
                <SortableStopItem
                  key={stop.id}
                  stop={stop}
                  index={idx}
                  onRemove={() => removeStop(stop.id)}
                  onAddActivity={() => setShowActivityModal({ stopId: stop.id, stopCityId: stop.city.id })}
                  onRemoveActivity={removeActivity}
                />
              ))}
            </SortableContext>
          </DndContext>
        )}

        {showCityModal && (
          <CitySearchModal
            onClose={() => setShowCityModal(false)}
            onSelectCity={(city) => {
              addStop(city);
              setShowCityModal(false);
            }}
          />
        )}
        {showActivityModal && (
          <ActivitySearchModal
            cityId={showActivityModal.stopCityId}
            onClose={() => setShowActivityModal(null)}
            onSelectActivity={(activity, time) => {
              addActivityToStop(showActivityModal.stopId, activity, time);
              setShowActivityModal(null);
            }}
          />
        )}
      </motion.div>
    </div>
  );
};

export default ItineraryBuilder;