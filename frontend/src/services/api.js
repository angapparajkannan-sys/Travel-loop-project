import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

// Set to false when backend is fully ready
export const USE_MOCK = true;

// Mock data store (persists between requests)
let mockAccessToken = 'mock-access-token';
let mockRefreshToken = 'mock-refresh-token';
let mockUser = {
  id: 1,
  email: 'demo@traveloop.com',
  username: 'demo',
  first_name: 'Demo',
  last_name: 'User',
  profile_photo: '',
  language_pref: 'en',
};
let mockTrips = [
  {
    id: 1,
    name: 'Paris Getaway',
    start_date: '2026-06-01',
    end_date: '2026-06-07',
    description: 'Romantic escape to the City of Light',
    cover_photo_url: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&h=200&fit=crop',
    estimated_budget: 1200,
  },
  {
    id: 2,
    name: 'Tokyo Adventure',
    start_date: '2026-07-10',
    end_date: '2026-07-20',
    description: 'Tech, culture, and amazing food',
    cover_photo_url: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400&h=200&fit=crop',
    estimated_budget: 2500,
  },
  {
    id: 3,
    name: 'Bali Relaxation',
    start_date: '2026-08-05',
    end_date: '2026-08-12',
    description: 'Beaches and yoga retreats',
    cover_photo_url: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400&h=200&fit=crop',
    estimated_budget: 800,
  },
];
let mockStops = {
  1: [
    {
      id: 101,
      city: { id: 10, name: 'Paris', country: 'France' },
      start_date: '2026-06-01',
      end_date: '2026-06-07',
      order_index: 0,
      activities: [
        {
          id: 1001,
          activity: { name: 'Eiffel Tower', description: 'Iconic landmark', estimated_cost: 25, duration_hours: 2 },
          scheduled_time: '2026-06-02T10:00:00',
        },
      ],
    },
  ],
  2: [],
  3: [],
};
let mockBudget = {
  transport_est: 500,
  stay_est: 800,
  meals_est: 300,
  activities_est: 200,
  total_estimated: 1800,
  trip_duration: 7,
  currency: 'USD',
};
let mockNotes = {
  1: [{ id: 1, note_text: 'Buy museum tickets in advance', created_at: new Date().toISOString(), stop: null }],
  2: [],
  3: [],
};
let mockPacking = {
  1: [{ id: 1, name: 'Passport', category: 'documents', is_packed: false }],
  2: [],
  3: [],
};
let mockProfile = {
  id: 1,
  first_name: 'Demo',
  last_name: 'User',
  email: 'demo@traveloop.com',
  language_pref: 'en',
  profile_photo: '',
  saved_cities: [{ id: 1, name: 'Paris', country: 'France' }],
};

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ########## MOCK INTERCEPTOR ##########
if (USE_MOCK) {
  api.interceptors.request.use(config => {
    console.log(`[MOCK] ${config.method?.toUpperCase()} ${config.url}`, config.data);
    return config;
  });

  api.interceptors.response.use(response => response, async (error) => {
    const { config } = error;

    // Helper to extract trip ID from URL
    const getTripId = (url) => {
      const match = url?.match(/\/trips\/(\d+)\//);
      return match ? parseInt(match[1]) : null;
    };

    // ---------- AUTH ----------
    if (config.url === '/auth/login/' && config.method === 'post') {
      return Promise.resolve({ data: { access: mockAccessToken, refresh: mockRefreshToken } });
    }
    if (config.url === '/auth/register/' && config.method === 'post') {
      return Promise.resolve({ data: { id: 2, email: config.data.email } });
    }
    if (config.url === '/auth/me/' && config.method === 'get') {
      return Promise.resolve({ data: mockUser });
    }
    if (config.url === '/auth/change-password/' && config.method === 'post') {
      return Promise.resolve({ data: { detail: 'Password changed' } });
    }
    if (config.url === '/auth/delete-account/' && config.method === 'delete') {
      return Promise.resolve({ data: { detail: 'Account deleted' } });
    }

    // ---------- TRIPS ----------
    if (config.url === '/trips/' && config.method === 'get') {
      return Promise.resolve({ data: mockTrips });
    }
    if (config.url === '/trips/' && config.method === 'post') {
      const newTrip = { id: mockTrips.length + 1, ...config.data, estimated_budget: 500 };
      mockTrips.push(newTrip);
      return Promise.resolve({ data: newTrip });
    }
    const tripIdMatch = config.url?.match(/\/trips\/(\d+)\/$/);
    if (tripIdMatch && config.method === 'get') {
      const id = parseInt(tripIdMatch[1]);
      const trip = mockTrips.find(t => t.id === id);
      return Promise.resolve({ data: trip || {} });
    }
    if (tripIdMatch && config.method === 'put') {
      const id = parseInt(tripIdMatch[1]);
      const index = mockTrips.findIndex(t => t.id === id);
      if (index !== -1) mockTrips[index] = { ...mockTrips[index], ...config.data };
      return Promise.resolve({ data: mockTrips[index] });
    }
    if (tripIdMatch && config.method === 'delete') {
      const id = parseInt(tripIdMatch[1]);
      mockTrips = mockTrips.filter(t => t.id !== id);
      return Promise.resolve({ data: {} });
    }

    // ---------- STOPS ----------
    const stopsUrl = config.url?.match(/\/trips\/(\d+)\/stops\/$/);
    if (stopsUrl && config.method === 'get') {
      const tripId = parseInt(stopsUrl[1]);
      return Promise.resolve({ data: mockStops[tripId] || [] });
    }
    if (stopsUrl && config.method === 'post') {
      const tripId = parseInt(stopsUrl[1]);
      const newStop = { id: Date.now(), ...config.data, activities: [] };
      if (!mockStops[tripId]) mockStops[tripId] = [];
      mockStops[tripId].push(newStop);
      return Promise.resolve({ data: newStop });
    }
    const stopIdMatch = config.url?.match(/\/stops\/(\d+)\/$/);
    if (stopIdMatch && config.method === 'delete') {
      const stopId = parseInt(stopIdMatch[1]);
      for (const tripId in mockStops) {
        mockStops[tripId] = mockStops[tripId].filter(s => s.id !== stopId);
      }
      return Promise.resolve({ data: {} });
    }
    if (stopIdMatch && config.method === 'patch') {
      const stopId = parseInt(stopIdMatch[1]);
      for (const tripId in mockStops) {
        const stop = mockStops[tripId]?.find(s => s.id === stopId);
        if (stop) {
          Object.assign(stop, config.data);
          break;
        }
      }
      return Promise.resolve({ data: config.data });
    }

    // ---------- ACTIVITIES (add/remove) ----------
    const addActivityMatch = config.url?.match(/\/stops\/(\d+)\/activities\/$/);
    if (addActivityMatch && config.method === 'post') {
      const stopId = parseInt(addActivityMatch[1]);
      const newActivity = { id: Date.now(), ...config.data };
      for (const tripId in mockStops) {
        const stop = mockStops[tripId]?.find(s => s.id === stopId);
        if (stop) {
          if (!stop.activities) stop.activities = [];
          stop.activities.push(newActivity);
          break;
        }
      }
      return Promise.resolve({ data: newActivity });
    }
    const deleteActivityMatch = config.url?.match(/\/trip-activities\/(\d+)\/$/);
    if (deleteActivityMatch && config.method === 'delete') {
      const actId = parseInt(deleteActivityMatch[1]);
      for (const tripId in mockStops) {
        mockStops[tripId]?.forEach(stop => {
          if (stop.activities) stop.activities = stop.activities.filter(a => a.id !== actId);
        });
      }
      return Promise.resolve({ data: {} });
    }

    // ---------- BUDGET ----------
    const budgetMatch = config.url?.match(/\/trips\/(\d+)\/budget\/$/);
    if (budgetMatch && config.method === 'get') {
      return Promise.resolve({ data: { ...mockBudget, trip_duration: 7 } });
    }
    if (budgetMatch && config.method === 'patch') {
      mockBudget = { ...mockBudget, ...config.data };
      return Promise.resolve({ data: mockBudget });
    }

    // ---------- NOTES ----------
    const notesMatch = config.url?.match(/\/trips\/(\d+)\/notes\/$/);
    if (notesMatch && config.method === 'get') {
      const tripId = parseInt(notesMatch[1]);
      return Promise.resolve({ data: mockNotes[tripId] || [] });
    }
    if (notesMatch && config.method === 'post') {
      const tripId = parseInt(notesMatch[1]);
      const newNote = { id: Date.now(), ...config.data, created_at: new Date().toISOString() };
      if (!mockNotes[tripId]) mockNotes[tripId] = [];
      mockNotes[tripId].unshift(newNote);
      return Promise.resolve({ data: newNote });
    }
    const noteIdMatch = config.url?.match(/\/notes\/(\d+)\/$/);
    if (noteIdMatch && config.method === 'put') {
      const noteId = parseInt(noteIdMatch[1]);
      for (const tripId in mockNotes) {
        const note = mockNotes[tripId]?.find(n => n.id === noteId);
        if (note) {
          note.note_text = config.data.note_text;
          break;
        }
      }
      return Promise.resolve({ data: config.data });
    }
    if (noteIdMatch && config.method === 'delete') {
      const noteId = parseInt(noteIdMatch[1]);
      for (const tripId in mockNotes) {
        mockNotes[tripId] = mockNotes[tripId]?.filter(n => n.id !== noteId);
      }
      return Promise.resolve({ data: {} });
    }

    // ---------- PACKING ----------
    const packingMatch = config.url?.match(/\/trips\/(\d+)\/packing\/$/);
    if (packingMatch && config.method === 'get') {
      const tripId = parseInt(packingMatch[1]);
      return Promise.resolve({ data: mockPacking[tripId] || [] });
    }
    if (packingMatch && config.method === 'post') {
      const tripId = parseInt(packingMatch[1]);
      const newItem = { id: Date.now(), ...config.data };
      if (!mockPacking[tripId]) mockPacking[tripId] = [];
      mockPacking[tripId].push(newItem);
      return Promise.resolve({ data: newItem });
    }
    const packingItemMatch = config.url?.match(/\/packing\/(\d+)\/$/);
    if (packingItemMatch && config.method === 'patch') {
      const itemId = parseInt(packingItemMatch[1]);
      for (const tripId in mockPacking) {
        const item = mockPacking[tripId]?.find(i => i.id === itemId);
        if (item) {
          Object.assign(item, config.data);
          break;
        }
      }
      return Promise.resolve({ data: config.data });
    }
    if (packingItemMatch && config.method === 'delete') {
      const itemId = parseInt(packingItemMatch[1]);
      for (const tripId in mockPacking) {
        mockPacking[tripId] = mockPacking[tripId]?.filter(i => i.id !== itemId);
      }
      return Promise.resolve({ data: {} });
    }

    // ---------- SHARE ----------
    const shareMatch = config.url?.match(/\/trips\/(\d+)\/share\/$/);
    if (shareMatch && config.method === 'post') {
      return Promise.resolve({ data: { share_token: 'mock-share-token-' + Date.now() } });
    }
    const sharedViewMatch = config.url?.match(/\/share\/([^/]+)\/$/);
    if (sharedViewMatch && config.method === 'get') {
      return Promise.resolve({
        data: {
          trip: mockTrips[0],
          stops: mockStops[1] || [],
        },
      });
    }
    const copyMatch = config.url?.match(/\/share\/([^/]+)\/copy\/$/);
    if (copyMatch && config.method === 'post') {
      const newTrip = { ...mockTrips[0], id: mockTrips.length + 1, name: `${mockTrips[0].name} (Copy)` };
      mockTrips.push(newTrip);
      return Promise.resolve({ data: { copy_id: newTrip.id } });
    }

    // ---------- PROFILE ----------
    if (config.url === '/profile/' && config.method === 'get') {
      return Promise.resolve({ data: mockProfile });
    }
    if (config.url === '/profile/' && config.method === 'patch') {
      mockProfile = { ...mockProfile, ...config.data };
      return Promise.resolve({ data: mockProfile });
    }
    const savedCityMatch = config.url?.match(/\/profile\/saved-cities\/(\d+)\/$/);
    if (savedCityMatch && config.method === 'delete') {
      const cityId = parseInt(savedCityMatch[1]);
      mockProfile.saved_cities = mockProfile.saved_cities.filter(c => c.id !== cityId);
      return Promise.resolve({ data: {} });
    }

    // ---------- CITIES & ACTIVITIES (search) ----------
    if (config.url?.startsWith('/cities/') && config.method === 'get') {
      return Promise.resolve({
        data: {
          results: [
            { id: 1, name: 'Paris', country: 'France', popularity_score: 95 },
            { id: 2, name: 'Tokyo', country: 'Japan', popularity_score: 92 },
          ],
        },
      });
    }
    const activitiesMatch = config.url?.match(/\/cities\/(\d+)\/activities\/$/);
    if (activitiesMatch && config.method === 'get') {
      return Promise.resolve({
        data: [
          { id: 1, name: 'Eiffel Tower Visit', description: 'Iconic landmark', estimated_cost: 25, duration_hours: 2, activity_type: 'sightseeing' },
          { id: 2, name: 'Louvre Museum', description: 'Art masterpieces', estimated_cost: 17, duration_hours: 3, activity_type: 'culture' },
        ],
      });
    }

    // If no mock matched, let the error pass through
    return Promise.reject(error);
  });
} else {
  // ########## REAL BACKEND INTERCEPTORS ##########
  api.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('access_token');
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    },
    (error) => Promise.reject(error)
  );

  api.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;
      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;
        const refresh = localStorage.getItem('refresh_token');
        if (refresh) {
          try {
            const res = await axios.post(`${API_URL}/auth/refresh/`, { refresh });
            localStorage.setItem('access_token', res.data.access);
            api.defaults.headers.common['Authorization'] = `Bearer ${res.data.access}`;
            return api(originalRequest);
          } catch (err) {
            localStorage.clear();
            window.location.href = '/login';
            toast.error('Session expired. Please login again.');
          }
        } else {
          window.location.href = '/login';
        }
      }
      return Promise.reject(error);
    }
  );
}

export default api;