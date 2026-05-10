import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiEdit2, FiTrash2, FiSave, FiX, FiCalendar, FiMapPin } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const TripNotes = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [stops, setStops] = useState([]);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [formData, setFormData] = useState({ note_text: '', stop_id: '' });

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [tripRes, stopsRes, notesRes] = await Promise.all([
        api.get(`/trips/${id}/`),
        api.get(`/trips/${id}/stops/`),
        api.get(`/trips/${id}/notes/`),
      ]);
      setTrip(tripRes.data);
      setStops(stopsRes.data);
      setNotes(notesRes.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load notes');
      // Mock data for demo
      setTrip({ name: 'Demo Trip' });
      setStops([{ id: 1, city: { name: 'Paris' } }]);
      setNotes([
        { id: 1, note_text: 'Remember to book museum tickets', created_at: '2026-05-10T10:00:00Z', stop: null },
        { id: 2, note_text: 'Try the local bakery', created_at: '2026-05-09T15:30:00Z', stop: { id: 1, city: { name: 'Paris' } } },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (note = null) => {
    if (note) {
      setEditingNote(note);
      setFormData({ note_text: note.note_text, stop_id: note.stop?.id || '' });
    } else {
      setEditingNote(null);
      setFormData({ note_text: '', stop_id: '' });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingNote(null);
    setFormData({ note_text: '', stop_id: '' });
  };

  const saveNote = async () => {
    if (!formData.note_text.trim()) {
      toast.error('Please enter note text');
      return;
    }
    try {
      if (editingNote) {
        const res = await api.put(`/notes/${editingNote.id}/`, formData);
        setNotes(notes.map(n => n.id === editingNote.id ? res.data : n));
        toast.success('Note updated');
      } else {
        const res = await api.post(`/trips/${id}/notes/`, formData);
        setNotes([res.data, ...notes]);
        toast.success('Note added');
      }
      closeModal();
    } catch (err) {
      toast.error('Failed to save note');
    }
  };

  const deleteNote = async (noteId) => {
    if (window.confirm('Delete this note?')) {
      try {
        await api.delete(`/notes/${noteId}/`);
        setNotes(notes.filter(n => n.id !== noteId));
        toast.success('Note deleted');
      } catch (err) {
        toast.error('Delete failed');
      }
    }
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) return <LoadingSpinner />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div className="flex justify-between items-center mb-6">
        <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>📝 Trip Notes – {trip?.name}</h1>
        <button onClick={() => openModal()} className="btn-primary">
          <FiPlus /> Add Note
        </button>
      </div>

      {notes.length === 0 ? (
        <div className="card text-center">
          <p>No notes yet. Click "Add Note" to start jotting down ideas.</p>
        </div>
      ) : (
        <div className="notes-list" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <AnimatePresence>
            {notes.map(note => (
              <motion.div
                key={note.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                className="card"
              >
                <div className="flex justify-between items-start">
                  <div style={{ flex: 1 }}>
                    <p style={{ marginBottom: '8px', lineHeight: 1.5 }}>{note.note_text}</p>
                    <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#64748b' }}>
                      <span><FiCalendar style={{ display: 'inline', marginRight: '4px' }} /> {formatDate(note.created_at)}</span>
                      {note.stop && (
                        <span><FiMapPin style={{ display: 'inline', marginRight: '4px' }} /> {note.stop.city?.name}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => openModal(note)} className="btn-secondary" style={{ padding: '6px 10px' }}>
                      <FiEdit2 />
                    </button>
                    <button onClick={() => deleteNote(note.id)} className="btn-secondary" style={{ background: '#fee2e2', color: '#dc2626', padding: '6px 10px' }}>
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Modal for adding/editing note */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="flex justify-between items-center mb-4">
              <h3 style={{ fontSize: '20px', fontWeight: 'bold' }}>{editingNote ? 'Edit Note' : 'New Note'}</h3>
              <button onClick={closeModal}><FiX size={24} /></button>
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label>Note text</label>
              <textarea
                rows="4"
                className="input-field"
                value={formData.note_text}
                onChange={e => setFormData({ ...formData, note_text: e.target.value })}
                placeholder="Write your thoughts, reminders, or tips..."
              />
            </div>
            <div style={{ marginBottom: '24px' }}>
              <label>Related stop (optional)</label>
              <select
                className="input-field"
                value={formData.stop_id}
                onChange={e => setFormData({ ...formData, stop_id: e.target.value })}
              >
                <option value="">Trip‑wide note (not tied to a stop)</option>
                {stops.map(stop => (
                  <option key={stop.id} value={stop.id}>{stop.city?.name} – {stop.start_date} to {stop.end_date}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-3">
              <button onClick={saveNote} className="btn-primary"><FiSave /> Save</button>
              <button onClick={closeModal} className="btn-secondary">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default TripNotes;