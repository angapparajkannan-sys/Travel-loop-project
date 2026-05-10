import { useState, useEffect } from 'react';
import { FiSearch, FiX } from 'react-icons/fi';
import api from '../services/api';

const CitySearchModal = ({ onClose, onSelectCity }) => {
  const [query, setQuery] = useState('');
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (query.length > 1) {
        setLoading(true);
        api.get(`/cities/?search=${query}`)
          .then(res => setCities(res.data.results || res.data))
          .catch(console.error)
          .finally(() => setLoading(false));
      } else {
        setCities([]);
      }
    }, 300);
    return () => clearTimeout(delayDebounce);
  }, [query]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h3 style={{ fontSize: '20px', fontWeight: 'bold' }}>Add a city</h3>
          <button onClick={onClose}><FiX size={24} /></button>
        </div>
        <div className="relative">
          <FiSearch style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }} />
          <input
            type="text"
            placeholder="Search city..."
            className="input-field"
            style={{ paddingLeft: '38px' }}
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
        <div style={{ marginTop: '16px', maxHeight: '60vh', overflowY: 'auto' }}>
          {loading && <p className="text-center">Loading...</p>}
          {cities.map(city => (
            <div
              key={city.id}
              className="card"
              style={{ marginBottom: '8px', cursor: 'pointer', padding: '12px' }}
              onClick={() => onSelectCity(city)}
            >
              <strong>{city.name}, {city.country}</strong>
              <div style={{ fontSize: '12px', color: '#64748b' }}>Popularity: {city.popularity_score}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
export default CitySearchModal;