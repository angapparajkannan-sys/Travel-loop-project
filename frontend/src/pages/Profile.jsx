import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { FiUser, FiMail, FiCamera, FiSave, FiLock, FiTrash2, FiMapPin, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const Profile = () => {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState(null);
  const [savedCities, setSavedCities] = useState([]);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/profile/');
      setProfile(res.data);
      setSavedCities(res.data.saved_cities || []);
      setImagePreview(res.data.profile_photo || null);
      reset({
        first_name: res.data.first_name || '',
        last_name: res.data.last_name || '',
        email: res.data.email,
        language_pref: res.data.language_pref || 'en',
        profile_photo: res.data.profile_photo || '',
      });
    } catch (err) {
      console.error(err);
      toast.error('Failed to load profile');
      // Mock fallback
      const mockProfile = {
        id: 1,
        first_name: user?.first_name || 'Demo',
        last_name: user?.last_name || 'User',
        email: user?.email || 'demo@traveloop.com',
        language_pref: 'en',
        profile_photo: '',
        saved_cities: [
          { id: 1, name: 'Paris', country: 'France' },
          { id: 2, name: 'Tokyo', country: 'Japan' },
        ],
      };
      setProfile(mockProfile);
      setSavedCities(mockProfile.saved_cities);
      setImagePreview(null);
      reset({
        first_name: mockProfile.first_name,
        last_name: mockProfile.last_name,
        email: mockProfile.email,
        language_pref: mockProfile.language_pref,
        profile_photo: '',
      });
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      let updatedData = { ...data };
      if (imageFile) {
        const reader = new FileReader();
        const base64 = await new Promise((resolve) => {
          reader.onload = () => resolve(reader.result);
          reader.readAsDataURL(imageFile);
        });
        updatedData.profile_photo = base64;
      }
      const res = await api.patch('/profile/', updatedData);
      setProfile(res.data);
      setImagePreview(res.data.profile_photo || null);
      setImageFile(null);
      toast.success('Profile updated successfully!');
    } catch (err) {
      console.error(err);
      toast.error('Update failed, but we’ll simulate success in mock mode.');
      setProfile(prev => ({ ...prev, ...data, profile_photo: imagePreview || prev.profile_photo }));
      toast.success('(Mock) Profile updated');
    } finally {
      setSaving(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const changePassword = async (oldPassword, newPassword) => {
    try {
      await api.post('/auth/change-password/', { old_password: oldPassword, new_password: newPassword });
      toast.success('Password changed');
      setShowPasswordModal(false);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to change password');
    }
  };

  const deleteAccount = async () => {
    try {
      await api.delete('/auth/delete-account/');
      toast.success('Account deleted');
      logout();
    } catch (err) {
      toast.error('Failed to delete account');
    }
  };

  const removeSavedCity = async (cityId) => {
    try {
      await api.delete(`/profile/saved-cities/${cityId}/`);
      setSavedCities(savedCities.filter(c => c.id !== cityId));
      toast.success('Removed from saved destinations');
    } catch (err) {
      toast.error('Failed to remove');
      setSavedCities(savedCities.filter(c => c.id !== cityId));
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      {/* Background image (same as Dashboard) */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundImage: 'url("https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=1600&h=900&fit=crop")', backgroundSize: 'cover', backgroundPosition: 'center', filter: 'blur(8px)', transform: 'scale(1.05)', zIndex: -2 }} />
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)', zIndex: -1 }} />

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: '2rem', position: 'relative', zIndex: 1, maxWidth: '1200px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '24px', color: 'white', textShadow: '0 2px 4px black' }}>👤 My Profile</h1>

        <div className="grid-2" style={{ gap: '24px' }}>
          {/* Left column – Profile form with glass card (blur transparent) */}
          <div className="card" style={{ 
            backgroundColor: 'rgba(255,255,255,0.15)', 
            backdropFilter: 'blur(12px)', 
            border: '1px solid rgba(255,255,255,0.2)', 
            borderRadius: '24px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
          }}>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="text-center mb-4">
                <div style={{ position: 'relative', display: 'inline-block' }}>
                  <img
                    src={imagePreview || 'https://via.placeholder.com/120?text=User'}
                    alt="Profile"
                    style={{ width: '120px', height: '120px', borderRadius: '60px', objectFit: 'cover', border: '3px solid #2563eb' }}
                  />
                  <label htmlFor="photo-upload" style={{ position: 'absolute', bottom: '5px', right: '5px', background: '#2563eb', borderRadius: '20px', padding: '6px', cursor: 'pointer' }}>
                    <FiCamera color="white" size={16} />
                  </label>
                  <input id="photo-upload" type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageChange} />
                </div>
                <p style={{ fontSize: '12px', marginTop: '8px', color: '#e2e8f0' }}>Click camera to upload photo</p>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ color: '#f1f5f9' }}>First name</label>
                <input {...register('first_name')} className="input-field" style={{ background: 'rgba(255,255,255,0.8)' }} />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ color: '#f1f5f9' }}>Last name</label>
                <input {...register('last_name')} className="input-field" style={{ background: 'rgba(255,255,255,0.8)' }} />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ color: '#f1f5f9' }}>Email</label>
                <input {...register('email', { required: 'Email is required', pattern: /^\S+@\S+$/i })} className="input-field" style={{ background: 'rgba(255,255,255,0.8)' }} />
                {errors.email && <p style={{ color: '#fca5a5', fontSize: '14px' }}>{errors.email.message}</p>}
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ color: '#f1f5f9' }}>Language preference</label>
                <select {...register('language_pref')} className="input-field" style={{ background: 'rgba(255,255,255,0.8)' }}>
                  <option value="en">English</option>
                  <option value="es">Español</option>
                  <option value="fr">Français</option>
                  <option value="de">Deutsch</option>
                </select>
              </div>
              <button type="submit" className="btn-primary w-full" disabled={saving} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <FiSave /> {saving ? 'Saving...' : 'Save changes'}
              </button>
            </form>

            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowPasswordModal(true)} className="btn-secondary w-full" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', background: 'rgba(226,232,240,0.8)' }}>
                <FiLock /> Change password
              </button>
              <button onClick={() => setShowDeleteModal(true)} className="btn-secondary w-full" style={{ background: 'rgba(254,226,226,0.9)', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                <FiTrash2 /> Delete account
              </button>
            </div>
          </div>

          {/* Right column – Saved destinations (glass card) */}
          <div className="card" style={{ 
            backgroundColor: 'rgba(255,255,255,0.15)', 
            backdropFilter: 'blur(12px)', 
            border: '1px solid rgba(255,255,255,0.2)', 
            borderRadius: '24px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
          }}>
            <h2 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '16px', color: '#f1f5f9' }}>📌 Saved destinations</h2>
            {savedCities.length === 0 ? (
              <p style={{ color: '#cbd5e1' }}>No saved cities yet. Browse cities and click 💙 to save.</p>
            ) : (
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {savedCities.map(city => (
                  <li key={city.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.2)', padding: '12px 0' }}>
                    <span style={{ color: '#f1f5f9' }}><FiMapPin style={{ marginRight: '8px', color: '#2563eb' }} /> {city.name}, {city.country}</span>
                    <button onClick={() => removeSavedCity(city.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#fca5a5' }}><FiX /></button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Change password modal */}
        {showPasswordModal && (
          <div className="modal-overlay" onClick={() => setShowPasswordModal(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()} style={{ backgroundColor: 'white', borderRadius: '16px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>Change password</h3>
              <form onSubmit={(e) => {
                e.preventDefault();
                const oldPwd = e.target.oldPassword.value;
                const newPwd = e.target.newPassword.value;
                const confirmPwd = e.target.confirmPassword.value;
                if (newPwd !== confirmPwd) {
                  toast.error('New passwords do not match');
                  return;
                }
                changePassword(oldPwd, newPwd);
              }}>
                <div style={{ marginBottom: '12px' }}>
                  <label>Current password</label>
                  <input name="oldPassword" type="password" className="input-field" required />
                </div>
                <div style={{ marginBottom: '12px' }}>
                  <label>New password</label>
                  <input name="newPassword" type="password" className="input-field" required />
                </div>
                <div style={{ marginBottom: '20px' }}>
                  <label>Confirm new password</label>
                  <input name="confirmPassword" type="password" className="input-field" required />
                </div>
                <div className="flex gap-3">
                  <button type="submit" className="btn-primary">Update password</button>
                  <button type="button" onClick={() => setShowPasswordModal(false)} className="btn-secondary">Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete account modal */}
        {showDeleteModal && (
          <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()} style={{ backgroundColor: 'white', borderRadius: '16px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '12px', color: '#dc2626' }}>⚠️ Delete account</h3>
              <p>Are you sure? This action is irreversible. All your trips and data will be permanently deleted.</p>
              <div className="flex gap-3 mt-4">
                <button onClick={deleteAccount} className="btn-primary" style={{ background: '#dc2626' }}>Yes, delete my account</button>
                <button onClick={() => setShowDeleteModal(false)} className="btn-secondary">Cancel</button>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Profile;