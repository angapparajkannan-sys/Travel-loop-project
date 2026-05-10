import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import MyTrips from './pages/MyTrips';
import CreateTrip from './pages/CreateTrip';
import EditTrip from './pages/EditTrip';
import ItineraryBuilder from './pages/ItineraryBuilder';
import ItineraryView from './pages/ItineraryView';
import Budget from './pages/Budget';
import PackingList from './pages/PackingList';
import TripNotes from './pages/TripNotes';
import Profile from './pages/Profile';
import SharedItinerary from './pages/SharedItinerary';

function App() {
  return (
    <HelmetProvider>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1e293b',
              color: '#f1f5f9',
              borderRadius: '12px',
            },
            success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/share/:token" element={<SharedItinerary />} />

          {/* Protected routes (require authentication) */}
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/trips"
            element={
              <PrivateRoute>
                <Layout>
                  <MyTrips />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/trips/new"
            element={
              <PrivateRoute>
                <Layout>
                  <CreateTrip />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/trips/:id/edit"
            element={
              <PrivateRoute>
                <Layout>
                  <EditTrip />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/trips/:id/builder"
            element={
              <PrivateRoute>
                <Layout>
                  <ItineraryBuilder />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/trips/:id/view"
            element={
              <PrivateRoute>
                <Layout>
                  <ItineraryView />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/trips/:id/budget"
            element={
              <PrivateRoute>
                <Layout>
                  <Budget />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/trips/:id/packing"
            element={
              <PrivateRoute>
                <Layout>
                  <PackingList />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/trips/:id/notes"
            element={
              <PrivateRoute>
                <Layout>
                  <TripNotes />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <Layout>
                  <Profile />
                </Layout>
              </PrivateRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </HelmetProvider>
  );
}

export default App;