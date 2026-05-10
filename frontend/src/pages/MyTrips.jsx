import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiEdit2, FiEye, FiTrash2, FiCalendar } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const MyTrips = () => {
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [filteredTrips, setFilteredTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('start_date');
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [deletingId, setDeletingId] = useState(null);
  const tripsPerPage = 6;

  useEffect(() => {
    fetchTrips();
  }, []);

  useEffect(() => {
    let result = [...trips];
    if (searchTerm.trim()) {
      result = result.filter(trip =>
        trip.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (trip.description && trip.description.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    result.sort((a, b) => {
      let aVal = a[sortBy];
      let bVal = b[sortBy];
      if (sortBy === 'start_date') {
        aVal = new Date(a.start_date);
        bVal = new Date(b.start_date);
      }
      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
    setFilteredTrips(result);
    setCurrentPage(1);
  }, [trips, searchTerm, sortBy, sortOrder]);

  const fetchTrips = async () => {
    try {
      const res = await api.get('/trips/');
      setTrips(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load trips');
      // Mock data
      setTrips([
        { id: 1, name: 'Paris Getaway', start_date: '2026-06-01', end_date: '2026-06-07', cover_photo_url: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&h=200&fit=crop', description: 'Romantic escape' },
        { id: 2, name: 'Tokyo Adventure', start_date: '2026-07-10', end_date: '2026-07-20', cover_photo_url: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&h=200&fit=crop', description: 'Tech and culture' },
        { id: 3, name: 'Bali Relaxation', start_date: '2026-08-05', end_date: '2026-08-12', cover_photo_url: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&h=200&fit=crop', description: 'Beach and yoga' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this trip? All stops and activities will be lost.')) return;
    setDeletingId(id);
    try {
      await api.delete(`/trips/${id}/`);
      setTrips(trips.filter(trip => trip.id !== id));
      toast.success('Trip deleted');
    } catch (err) {
      toast.error('Delete failed');
      setTrips(trips.filter(trip => trip.id !== id));
    } finally {
      setDeletingId(null);
    }
  };

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const indexOfLastTrip = currentPage * tripsPerPage;
  const indexOfFirstTrip = indexOfLastTrip - tripsPerPage;
  const currentTrips = filteredTrips.slice(indexOfFirstTrip, indexOfLastTrip);
  const totalPages = Math.ceil(filteredTrips.length / tripsPerPage);

  if (loading) return <LoadingSpinner />;

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      {/* Background image with blur (same as Dashboard) */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundImage: 'url("https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=1600&h=900&fit=crop")', backgroundSize: 'cover', backgroundPosition: 'center', filter: 'blur(8px)', transform: 'scale(1.05)', zIndex: -2 }} />
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)', zIndex: -1 }} />

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: '2rem', position: 'relative', zIndex: 1, maxWidth: '1400px', margin: '0 auto' }}>
        
        {/* Header – New Trip button without underline and without plus icon */}
        <div className="flex justify-between items-center flex-wrap gap-4 mb-6">
          <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: 'white', textShadow: '0 2px 4px black' }}>My Trips</h1>
          <Link to="/trips/new" className="btn-primary" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            New Trip
          </Link>
        </div>

        {/* Search and sort bar – glass card */}
        <div className="card mb-6" style={{ padding: '16px', backgroundColor: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(2px)' }}>
          <div className="flex flex-wrap gap-4 items-center">
            <div className="relative flex-1 min-w-[200px]">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search trips by name or description..."
                className="input-field pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <button onClick={() => toggleSort('name')} className={`btn-secondary ${sortBy === 'name' ? 'bg-primary-600 text-white' : ''}`}>
                Name {sortBy === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
              </button>
              <button onClick={() => toggleSort('start_date')} className={`btn-secondary ${sortBy === 'start_date' ? 'bg-primary-600 text-white' : ''}`}>
                Date {sortBy === 'start_date' && (sortOrder === 'asc' ? '↑' : '↓')}
              </button>
            </div>
          </div>
        </div>

        {filteredTrips.length === 0 ? (
          <div className="card text-center" style={{ backgroundColor: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(2px)' }}>
            <p>No trips found. {searchTerm ? 'Try a different search term.' : 'Click "New Trip" to create your first adventure!'}</p>
          </div>
        ) : (
          <>
            <div className="grid-2">
              <AnimatePresence>
                {currentTrips.map(trip => (
                  <motion.div
                    key={trip.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.2 }}
                    className="card"
                    style={{ backgroundColor: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(2px)', cursor: 'pointer' }}
                    onClick={() => navigate(`/trips/${trip.id}/view`)}
                  >
                    {trip.cover_photo_url && (
                      <img src={trip.cover_photo_url} alt={trip.name} className="trip-cover" />
                    )}
                    <h3 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '4px' }}>{trip.name}</h3>
                    <div className="flex gap-4 text-sm text-gray-500 mb-3">
                      <span><FiCalendar className="inline mr-1" /> {trip.start_date} → {trip.end_date}</span>
                    </div>
                    {trip.description && <p className="text-gray-600 text-sm mb-3 line-clamp-2">{trip.description}</p>}
                    
                    <div className="flex gap-2 mt-2" onClick={(e) => e.stopPropagation()}>
                      <Link to={`/trips/${trip.id}/view`} className="btn-secondary flex items-center gap-1" style={{ textDecoration: 'none' }}>
                        <FiEye /> View
                      </Link>
                      <Link to={`/trips/${trip.id}/edit`} className="btn-secondary flex items-center gap-1" style={{ textDecoration: 'none' }}>
                        <FiEdit2 /> Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(trip.id)}
                        disabled={deletingId === trip.id}
                        className="btn-secondary flex items-center gap-1"
                        style={{ background: '#fee2e2', color: '#dc2626' }}
                      >
                        <FiTrash2 /> {deletingId === trip.id ? '...' : 'Delete'}
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-6">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="btn-secondary"
                >
                  Previous
                </button>
                <span className="px-4 py-2 bg-white rounded shadow-sm">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="btn-secondary"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
};

export default MyTrips;