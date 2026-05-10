import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { FiCalendar, FiMapPin, FiClock, FiDollarSign, FiCopy, FiShare2, FiHeart } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const SharedItinerary = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [itinerary, setItinerary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copying, setCopying] = useState(false);
  const [user, setUser] = useState(null);

  // Check if user is logged in
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      api.get('/auth/me/').then(res => setUser(res.data)).catch(() => setUser(null));
    }
  }, []);

  useEffect(() => {
    fetchSharedItinerary();
  }, [token]);

  const fetchSharedItinerary = async () => {
    try {
      const res = await api.get(`/share/${token}/`);
      setItinerary(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Invalid or expired share link');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const copyToMyTrips = async () => {
    if (!user) {
      toast.error('Please login to copy this itinerary');
      navigate('/login');
      return;
    }
    setCopying(true);
    try {
      await api.post(`/share/${token}/copy/`);
      toast.success('Itinerary copied to your trips!');
      navigate('/trips');
    } catch (err) {
      toast.error('Failed to copy itinerary');
    } finally {
      setCopying(false);
    }
  };

  const shareUrl = window.location.href;
  const shareText = `Check out this amazing trip to ${itinerary?.trip?.name || 'my travel plan'} on Traveloop!`;

  if (loading) return <LoadingSpinner />;
  if (!itinerary) return <div className="text-center">Itinerary not found.</div>;

  const { trip, stops } = itinerary;
  const totalActivities = stops.reduce((sum, s) => sum + (s.activities?.length || 0), 0);
  const totalCost = stops.reduce((sum, s) => sum + (s.activities?.reduce((acc, a) => acc + (a.activity?.estimated_cost || 0), 0) || 0), 0);

  return (
    <>
      <Helmet>
        <title>{trip.name} | Shared Travel Itinerary | Traveloop</title>
        <meta name="description" content={`Explore ${trip.name} – a detailed travel plan with stops and activities.`} />
        <meta property="og:title" content={`${trip.name} – Travel Itinerary`} />
        <meta property="og:description" content={trip.description || `Check out this trip from ${trip.start_date} to ${trip.end_date}`} />
        <meta property="og:image" content={trip.cover_photo_url || 'https://images.unsplash.com/photo-1506929562872-bb421503ef21'} />
        <meta property="og:url" content={shareUrl} />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
        {/* Header */}
        <div className="flex justify-between items-center flex-wrap gap-4 mb-6">
          <div>
            <h1 style={{ fontSize: '32px', fontWeight: 'bold' }}>{trip.name}</h1>
            <p style={{ color: '#64748b' }}>{trip.start_date} → {trip.end_date}</p>
            {trip.description && <p style={{ marginTop: '8px' }}>{trip.description}</p>}
          </div>
          <div className="flex gap-3">
            {user && (
              <button onClick={copyToMyTrips} disabled={copying} className="btn-primary" style={{ background: '#10b981' }}>
                <FiCopy /> {copying ? 'Copying...' : 'Copy to My Trips'}
              </button>
            )}
            <div className="relative">
              <button className="btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <FiShare2 /> Share
              </button>
              <div className="absolute top-full right-0 mt-2 bg-white shadow-lg rounded-lg p-2 z-10 hidden hover:block group-hover:block" style={{ minWidth: '150px' }}>
                <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer" className="block px-3 py-2 hover:bg-gray-100">Twitter</a>
                <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer" className="block px-3 py-2 hover:bg-gray-100">Facebook</a>
                <button onClick={() => { navigator.clipboard.writeText(shareUrl); toast.success('Link copied!'); }} className="block w-full text-left px-3 py-2 hover:bg-gray-100">Copy link</button>
              </div>
            </div>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid-3 mb-6">
          <div className="card text-center"><h3 style={{ fontSize: '14px', color: '#64748b' }}>Stops</h3><p style={{ fontSize: '28px', fontWeight: 'bold' }}>{stops.length}</p></div>
          <div className="card text-center"><h3 style={{ fontSize: '14px', color: '#64748b' }}>Activities</h3><p style={{ fontSize: '28px', fontWeight: 'bold' }}>{totalActivities}</p></div>
          <div className="card text-center"><h3 style={{ fontSize: '14px', color: '#64748b' }}>Est. Cost</h3><p style={{ fontSize: '28px', fontWeight: 'bold' }}>${totalCost.toLocaleString()}</p></div>
        </div>

        {/* Day-wise itinerary (read-only) */}
        <div className="timeline">
          {stops.length === 0 ? (
            <div className="card text-center">No stops added yet.</div>
          ) : (
            stops.map((stop, idx) => (
              <div key={stop.id} className="card mb-4">
                <div className="flex justify-between items-start flex-wrap gap-2">
                  <h3 style={{ fontSize: '20px', fontWeight: 'bold' }}>
                    📍 {stop.city?.name}, {stop.city?.country}
                  </h3>
                  <span style={{ fontSize: '14px', color: '#64748b' }}><FiCalendar /> {stop.start_date} → {stop.end_date}</span>
                </div>
                <div className="activities-list mt-3">
                  {stop.activities?.length === 0 ? (
                    <p style={{ fontStyle: 'italic', color: '#94a3b8' }}>No activities scheduled</p>
                  ) : (
                    stop.activities.map(act => (
                      <div key={act.id} style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', padding: '10px 0', borderTop: '1px solid #e2e8f0' }}>
                        <div style={{ flex: 1 }}>
                          <strong>{act.activity.name}</strong>
                          <div style={{ fontSize: '12px', color: '#64748b' }}>{act.activity.description}</div>
                        </div>
                        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                          <span><FiClock /> {act.scheduled_time ? new Date(act.scheduled_time).toLocaleString() : 'TBD'}</span>
                          <span><FiDollarSign /> {act.activity.estimated_cost}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer note */}
        <div className="text-center mt-6" style={{ fontSize: '12px', color: '#94a3b8' }}>
          This itinerary is shared publicly via Traveloop. {user ? 'You can copy it to your account using the button above.' : 'Log in to save this itinerary to your own trips.'}
        </div>
      </motion.div>
    </>
  );
};

export default SharedItinerary;