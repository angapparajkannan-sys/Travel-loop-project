import { useState, useEffect } from 'react';
import { FiSearch, FiX, FiFilter } from 'react-icons/fi';
import api from '../services/api';

const ActivitySearchModal = ({ cityId, onClose, onSelectActivity }) => {
  const [query, setQuery] = useState('');
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [scheduledTime, setScheduledTime] = useState('');

  useEffect(() => {
    if (cityId) {
      setLoading(true);
      api.get(`/cities/${cityId}/activities/?search=${query}`)
        .then(res => setActivities(res.data))
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [cityId, query]);

  const handleSelect = (activity) => {
    if (!scheduledTime) {
      alert('Please select a date/time for this activity');
      return;
    }
    onSelectActivity(activity, scheduledTime);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: '600px' }} onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h3 style={{ fontSize: '20px', fontWeight: 'bold' }}>Add Activity</h3>
          <button onClick={onClose}><FiX size={24} /></button>
        </div>
        <div>
          <label>When?</label>
          <input type="datetime-local" className="input-field mb-4" value={scheduledTime} onChange={e => setScheduledTime(e.target.value)} />
        </div>
        <div className="relative">
          <FiSearch style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
          <input className="input-field" style={{ paddingLeft: '38px' }} placeholder="Search activities..." value={query} onChange={e => setQuery(e.target.value)} />
        </div>
        <div style={{ marginTop: '16px', maxHeight: '50vh', overflowY: 'auto' }}>
          {loading && <p>Loading...</p>}
          {activities.map(act => (
            <div key={act.id} className="card" style={{ marginBottom: '8px', padding: '12px', cursor: 'pointer' }} onClick={() => handleSelect(act)}>
              <strong>{act.name}</strong>
              <div>{act.description?.slice(0, 100)}</div>
              <div>💰 ${act.estimated_cost} | ⏱️ {act.duration_hours}h</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
export default ActivitySearchModal;