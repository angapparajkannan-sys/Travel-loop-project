import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { FiEdit2, FiCalendar, FiImage, FiSave, FiAlertCircle, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const EditTrip = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [trip, setTrip] = useState(null);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: {
      name: '',
      start_date: '',
      end_date: '',
      description: '',
      cover_photo_url: '',
    },
  });

  const startDate = watch('start_date');
  const endDate = watch('end_date');

  useEffect(() => {
    fetchTrip();
  }, [id]);

  const fetchTrip = async () => {
    try {
      const response = await api.get(`/trips/${id}/`);
      setTrip(response.data);
      reset({
        name: response.data.name,
        start_date: response.data.start_date,
        end_date: response.data.end_date,
        description: response.data.description || '',
        cover_photo_url: response.data.cover_photo_url || '',
      });
      if (response.data.cover_photo_url) {
        setImagePreview(response.data.cover_photo_url);
      }
    } catch (error) {
      console.error('Fetch trip error:', error);
      toast.error('Failed to load trip details');
      navigate('/trips');
    } finally {
      setIsLoading(false);
    }
  };

  const validateDates = (start, end) => {
    if (!start || !end) return true;
    const startD = new Date(start);
    const endD = new Date(end);
    return startD <= endD;
  };

  const handleCoverUrlChange = (e) => {
    const url = e.target.value;
    setValue('cover_photo_url', url);
    if (url && (url.startsWith('http') || url.startsWith('https'))) {
      const img = new Image();
      img.onload = () => setImagePreview(url);
      img.onerror = () => setImagePreview(null);
      img.src = url;
    } else {
      setImagePreview(null);
    }
  };

  const onSubmit = async (data) => {
    if (!validateDates(data.start_date, data.end_date)) {
      toast.error('End date must be after or equal to start date');
      return;
    }

    setIsSaving(true);
    try {
      await api.put(`/trips/${id}/`, data);
      toast.success('Trip updated successfully!');
      navigate('/trips');
    } catch (error) {
      console.error('Update error:', error);
      const errorMsg = error.response?.data?.detail || 'Failed to update trip. Please try again.';
      toast.error(errorMsg);
      
      // Mock fallback
      if (api.defaults?.useMock || error.message?.includes('mock')) {
        toast.success('(Mock) Trip updated!');
        navigate('/trips');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this trip? This cannot be undone.')) return;
    
    try {
      await api.delete(`/trips/${id}/`);
      toast.success('Trip deleted');
      navigate('/trips');
    } catch (error) {
      toast.error('Failed to delete trip');
    }
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      style={{ maxWidth: '700px', margin: '0 auto' }}
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <FiEdit2 size={28} style={{ color: '#2563eb' }} />
          <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>Edit Trip</h1>
        </div>
        <button
          onClick={handleDelete}
          className="btn-secondary"
          style={{ background: '#fee2e2', color: '#dc2626', display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          <FiTrash2 /> Delete
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card">
        {/* Trip Name */}
        <div style={{ marginBottom: '20px' }}>
          <label htmlFor="name" style={{ fontWeight: 500, marginBottom: '6px', display: 'block' }}>
            Trip name <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <input
            id="name"
            type="text"
            className="input-field"
            {...register('name', { required: 'Trip name is required' })}
          />
          {errors.name && (
            <p style={{ color: '#dc2626', fontSize: '13px', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <FiAlertCircle size={12} /> {errors.name.message}
            </p>
          )}
        </div>

        {/* Dates */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
          <div>
            <label htmlFor="start_date" style={{ fontWeight: 500, marginBottom: '6px', display: 'block' }}>
              Start date <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              id="start_date"
              type="date"
              className="input-field"
              {...register('start_date', { required: 'Start date is required' })}
            />
            {errors.start_date && <p style={{ color: '#dc2626', fontSize: '13px', marginTop: '4px' }}>{errors.start_date.message}</p>}
          </div>
          <div>
            <label htmlFor="end_date" style={{ fontWeight: 500, marginBottom: '6px', display: 'block' }}>
              End date <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              id="end_date"
              type="date"
              className="input-field"
              {...register('end_date', { required: 'End date is required' })}
            />
            {errors.end_date && <p style={{ color: '#dc2626', fontSize: '13px', marginTop: '4px' }}>{errors.end_date.message}</p>}
          </div>
        </div>
        {startDate && endDate && !validateDates(startDate, endDate) && (
          <p style={{ color: '#dc2626', fontSize: '13px', marginTop: '-12px', marginBottom: '12px' }}>
            <FiAlertCircle size={12} style={{ display: 'inline' }} /> End date must be after or equal to start date
          </p>
        )}

        {/* Description */}
        <div style={{ marginBottom: '20px' }}>
          <label htmlFor="description" style={{ fontWeight: 500, marginBottom: '6px', display: 'block' }}>
            Description
          </label>
          <textarea
            id="description"
            rows="3"
            className="input-field"
            {...register('description')}
          />
        </div>

        {/* Cover Photo URL with preview */}
        <div style={{ marginBottom: '24px' }}>
          <label htmlFor="cover_photo_url" style={{ fontWeight: 500, marginBottom: '6px', display: 'block' }}>
            <FiImage style={{ display: 'inline', marginRight: '6px' }} /> Cover Photo URL (optional)
          </label>
          <input
            id="cover_photo_url"
            type="text"
            className="input-field"
            {...register('cover_photo_url')}
            onChange={handleCoverUrlChange}
          />
          {imagePreview && (
            <div style={{ marginTop: '12px' }}>
              <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Preview:</p>
              <img
                src={imagePreview}
                alt="Cover preview"
                style={{ width: '100%', maxHeight: '200px', objectFit: 'cover', borderRadius: '12px', border: '1px solid #e2e8f0' }}
                onError={() => setImagePreview(null)}
              />
            </div>
          )}
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button type="button" onClick={() => navigate('/trips')} className="btn-secondary" disabled={isSaving}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={isSaving} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            {isSaving ? 'Saving...' : <><FiSave /> Save Changes</>}
          </button>
        </div>
      </form>
    </motion.div>
  );
};

export default EditTrip;