import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMapPin, FiDollarSign, FiTrendingUp, FiCalendar } from 'react-icons/fi';
import ScrollAnimation from '../components/ScrollAnimation';
import { useEffect, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [recentTrips, setRecentTrips] = useState([]);
  const [upcomingCount, setUpcomingCount] = useState(0);
  const [totalBudget, setTotalBudget] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const tripsRes = await api.get('/trips/');
      const trips = tripsRes.data || [];
      const sorted = [...trips].sort((a, b) => new Date(a.start_date) - new Date(b.start_date));
      setRecentTrips(sorted.slice(0, 10));
      const today = new Date().toISOString().split('T')[0];
      const upcoming = trips.filter(t => t.start_date >= today || t.end_date >= today);
      setUpcomingCount(upcoming.length);
      const total = trips.reduce((sum, t) => sum + (t.estimated_budget || 500), 0);
      setTotalBudget(total);
    } catch (err) {
      console.error(err);
      // Mock data
      const mockTrips = [
        { id: 1, name: 'Paris Getaway', start_date: '2026-06-01', end_date: '2026-06-07', cover_photo_url: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&h=200&fit=crop', estimated_budget: 1200 },
        { id: 2, name: 'Tokyo Adventure', start_date: '2026-07-10', end_date: '2026-07-20', cover_photo_url: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&h=200&fit=crop', estimated_budget: 2500 },
        { id: 3, name: 'Bali Relaxation', start_date: '2026-08-05', end_date: '2026-08-12', cover_photo_url: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&h=200&fit=crop', estimated_budget: 800 },
        { id: 4, name: 'New York Explorer', start_date: '2026-09-01', end_date: '2026-09-08', cover_photo_url: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=400&h=200&fit=crop', estimated_budget: 1800 },
        { id: 5, name: 'Rome History', start_date: '2026-10-10', end_date: '2026-10-17', cover_photo_url: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=400&h=200&fit=crop', estimated_budget: 1100 },
        { id: 6, name: 'Bangkok Street Food', start_date: '2026-11-05', end_date: '2026-11-12', cover_photo_url: 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=400&h=200&fit=crop', estimated_budget: 600 },
        { id: 7, name: 'Sydney Beaches', start_date: '2026-12-01', end_date: '2026-12-10', cover_photo_url: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=400&h=200&fit=crop', estimated_budget: 2200 },
        { id: 8, name: 'Cape Town Safari', start_date: '2027-01-15', end_date: '2027-01-25', cover_photo_url: 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=400&h=200&fit=crop', estimated_budget: 1900 },
        { id: 9, name: 'Iceland Northern Lights', start_date: '2027-02-10', end_date: '2027-02-17', cover_photo_url: 'https://images.unsplash.com/photo-1506736043815-846979c11e5d?w=400&h=200&fit=crop', estimated_budget: 2800 },
        { id: 10, name: 'Dubai Luxury', start_date: '2027-03-05', end_date: '2027-03-12', cover_photo_url: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400&h=200&fit=crop', estimated_budget: 3500 },
      ];
      setRecentTrips(mockTrips);
      setUpcomingCount(mockTrips.length);
      setTotalBudget(mockTrips.reduce((sum, t) => sum + t.estimated_budget, 0));
    } finally {
      setLoading(false);
    }
  };

  const handleExplore = (cityName) => {
    toast.success(`✨ Explore ${cityName} – feature coming soon!`, { duration: 3000 });
  };

  const popularCities = [
    { name: 'Paris, France', image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&h=200&fit=crop', cost: '$$$' },
    { name: 'Tokyo, Japan', image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&h=200&fit=crop', cost: '$$' },
    { name: 'Bali, Indonesia', image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&h=200&fit=crop', cost: '$' },
  ];

  if (loading) return <div className="spinner" style={{ marginTop: '50px' }} />;

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      {/* Background */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundImage: 'url("https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=1600&h=900&fit=crop")', backgroundSize: 'cover', backgroundPosition: 'center', filter: 'blur(8px)', transform: 'scale(1.05)', zIndex: -2 }} />
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)', zIndex: -1 }} />

      <motion.div initial="hidden" animate="visible" variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } }} style={{ padding: '2rem', position: 'relative', zIndex: 1, maxWidth: '1400px', margin: '0 auto' }}>

        {/* Header – New Trip button without underline and without plus icon */}
        <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
          <h1 style={{ fontSize: '32px', fontWeight: 'bold', background: 'linear-gradient(135deg, #fff, #e0e7ff)', backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent', textShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            Your Journey Starts Here
          </h1>
          <Link to="/trips/new" className="btn-primary" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            New Trip
          </Link>
        </div>

        {/* Budget & Upcoming containers side by side */}
        <div className="grid-2" style={{ gap: '24px', marginBottom: '32px' }}>
          <ScrollAnimation>
            <div className="card" style={{ backgroundColor: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(2px)', textAlign: 'center' }}>
              <FiDollarSign style={{ fontSize: '40px', color: '#2563eb', marginBottom: '8px' }} />
              <h3 style={{ fontSize: '14px', color: '#64748b' }}>Total Estimated Budget</h3>
              <p style={{ fontSize: '32px', fontWeight: 'bold' }}>${totalBudget.toLocaleString()}</p>
              <p style={{ fontSize: '12px', color: '#10b981' }}>Across all trips</p>
            </div>
          </ScrollAnimation>
          <ScrollAnimation delay={0.1}>
            <div className="card" style={{ backgroundColor: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(2px)', textAlign: 'center' }}>
              <FiTrendingUp style={{ fontSize: '40px', color: '#7c3aed', marginBottom: '8px' }} />
              <h3 style={{ fontSize: '14px', color: '#64748b' }}>Upcoming Trips</h3>
              <p style={{ fontSize: '32px', fontWeight: 'bold' }}>{upcomingCount}</p>
              <p style={{ fontSize: '12px', color: '#f59e0b' }}>Planned for future dates</p>
            </div>
          </ScrollAnimation>
        </div>

        {/* Recent Trips */}
        <ScrollAnimation delay={0.2}>
          <h2 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '16px', color: 'white', textShadow: '0 2px 4px black' }}>🗺️ Your Recent Trips</h2>
          <div className="grid-3" style={{ gap: '20px' }}>
            {recentTrips.map(trip => (
              <motion.div key={trip.id} whileHover={{ scale: 1.02 }} className="card" style={{ backgroundColor: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(2px)', cursor: 'pointer' }} onClick={() => window.location.href = `/trips/${trip.id}/view`}>
                <img src={trip.cover_photo_url} alt={trip.name} style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '12px', marginBottom: '12px' }} />
                <h3 style={{ fontSize: '18px', fontWeight: 600 }}>{trip.name}</h3>
                <div className="flex items-center gap-1 mt-1" style={{ fontSize: '13px', color: '#64748b' }}>
                  <FiCalendar /> {trip.start_date} → {trip.end_date}
                </div>
                <div className="mt-2" style={{ fontSize: '14px', fontWeight: 500, color: '#2563eb' }}>
                  ${trip.estimated_budget?.toLocaleString() || 'N/A'}
                </div>
              </motion.div>
            ))}
          </div>
        </ScrollAnimation>

        {/* Recommended destinations */}
        <ScrollAnimation delay={0.3}>
          <h2 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '16px', marginTop: '40px', color: 'white', textShadow: '0 2px 4px black' }}>✨ Recommended for you</h2>
          <div className="grid-3">
            {popularCities.map((city, idx) => (
              <motion.div key={idx} whileHover={{ scale: 1.02 }} className="card" style={{ cursor: 'pointer', backgroundColor: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(2px)' }}>
                <img src={city.image} alt={city.name} style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '12px', marginBottom: '12px' }} />
                <h3 style={{ fontSize: '18px', fontWeight: 600 }}>{city.name}</h3>
                <div className="flex items-center gap-2 mt-2"><FiMapPin /><span>Cost: {city.cost}</span></div>
                <button className="btn-outline w-full mt-3" onClick={() => handleExplore(city.name)}>Explore</button>
              </motion.div>
            ))}
          </div>
        </ScrollAnimation>
      </motion.div>
    </div>
  );
};

export default Dashboard;