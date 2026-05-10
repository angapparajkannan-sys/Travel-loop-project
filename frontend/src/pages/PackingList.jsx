import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiTrash2, FiCheckCircle, FiCircle, FiRefreshCw, FiPackage } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const PackingList = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('other');
  const [isResetting, setIsResetting] = useState(false);

  // Category options and their display names/icons
  const categories = [
    { value: 'clothing', label: '👕 Clothing', order: 1 },
    { value: 'documents', label: '📄 Documents', order: 2 },
    { value: 'electronics', label: '📱 Electronics', order: 3 },
    { value: 'other', label: '🎒 Other', order: 4 },
  ];

  useEffect(() => {
    fetchItems();
  }, [id]);

  const fetchItems = async () => {
    try {
      const res = await api.get(`/trips/${id}/packing/`);
      setItems(res.data);
    } catch (err) {
      console.error('Fetch packing items error:', err);
      toast.error('Failed to load packing list');
      // Mock data if endpoint not ready
      setItems([
        { id: 1, name: 'Passport', category: 'documents', is_packed: false },
        { id: 2, name: 'Phone charger', category: 'electronics', is_packed: false },
        { id: 3, name: 'T-shirts', category: 'clothing', is_packed: false },
        { id: 4, name: 'Sunscreen', category: 'other', is_packed: false },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const addItem = async () => {
    if (!newItemName.trim()) {
      toast.error('Please enter an item name');
      return;
    }
    try {
      const res = await api.post(`/trips/${id}/packing/`, {
        name: newItemName.trim(),
        category: newItemCategory,
        is_packed: false,
      });
      setItems([...items, res.data]);
      toast.success('Item added');
      setShowAddModal(false);
      setNewItemName('');
      setNewItemCategory('other');
    } catch (err) {
      toast.error('Failed to add item');
      // Mock addition
      const newItem = {
        id: Date.now(),
        name: newItemName.trim(),
        category: newItemCategory,
        is_packed: false,
      };
      setItems([...items, newItem]);
      toast.success('(Mock) Item added');
      setShowAddModal(false);
      setNewItemName('');
    }
  };

  const deleteItem = async (itemId) => {
    if (!window.confirm('Delete this item?')) return;
    try {
      await api.delete(`/packing/${itemId}/`);
      setItems(items.filter(item => item.id !== itemId));
      toast.success('Item deleted');
    } catch (err) {
      toast.error('Delete failed');
      // Mock delete
      setItems(items.filter(item => item.id !== itemId));
    }
  };

  const togglePacked = async (itemId, currentStatus) => {
    const newStatus = !currentStatus;
    try {
      await api.patch(`/packing/${itemId}/`, { is_packed: newStatus });
      setItems(items.map(item =>
        item.id === itemId ? { ...item, is_packed: newStatus } : item
      ));
    } catch (err) {
      toast.error('Update failed');
      // Mock toggle
      setItems(items.map(item =>
        item.id === itemId ? { ...item, is_packed: newStatus } : item
      ));
    }
  };

  const resetChecklist = async () => {
    if (!window.confirm('Unpack all items? This will mark all items as not packed.')) return;
    setIsResetting(true);
    try {
      // Bulk update: send PATCH for each item or use a custom endpoint
      const updates = items.map(item =>
        api.patch(`/packing/${item.id}/`, { is_packed: false })
      );
      await Promise.all(updates);
      setItems(items.map(item => ({ ...item, is_packed: false })));
      toast.success('All items reset');
    } catch (err) {
      toast.error('Reset failed');
      // Mock reset
      setItems(items.map(item => ({ ...item, is_packed: false })));
    } finally {
      setIsResetting(false);
    }
  };

  // Group items by category with order
  const groupedItems = {};
  categories.forEach(cat => { groupedItems[cat.value] = []; });
  items.forEach(item => {
    if (groupedItems[item.category]) groupedItems[item.category].push(item);
    else groupedItems[item.category] = [item];
  });

  const totalItems = items.length;
  const packedCount = items.filter(i => i.is_packed).length;
  const progressPercent = totalItems ? (packedCount / totalItems) * 100 : 0;

  if (loading) return <LoadingSpinner />;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div className="flex justify-between items-center flex-wrap gap-4 mb-6">
        <h1 style={{ fontSize: '28px', fontWeight: 'bold' }}>🎒 Packing Checklist</h1>
        <div className="flex gap-3">
          <button onClick={resetChecklist} disabled={isResetting} className="btn-secondary flex items-center gap-2">
            <FiRefreshCw /> {isResetting ? 'Resetting...' : 'Reset All'}
          </button>
          <button onClick={() => setShowAddModal(true)} className="btn-primary flex items-center gap-2">
            <FiPlus /> Add Item
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="card mb-6">
        <div className="flex justify-between mb-2">
          <span>Packing progress</span>
          <span>{packedCount} / {totalItems} items packed</span>
        </div>
        <div style={{ height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
          <div style={{ width: `${progressPercent}%`, height: '100%', background: '#10b981', transition: 'width 0.3s' }} />
        </div>
      </div>

      {/* Checklist grouped by category */}
      {totalItems === 0 ? (
        <div className="card text-center">
          <FiPackage size={48} style={{ margin: '0 auto 16px', color: '#94a3b8' }} />
          <p>Your packing list is empty. Click "Add Item" to start.</p>
        </div>
      ) : (
        categories.map(category => {
          const catItems = groupedItems[category.value] || [];
          if (catItems.length === 0) return null;
          return (
            <div key={category.value} className="card mb-4">
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '12px' }}>{category.label}</h2>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                <AnimatePresence>
                  {catItems.map(item => (
                    <motion.li
                      key={item.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 0',
                        borderBottom: '1px solid #e2e8f0',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <button
                          onClick={() => togglePacked(item.id, item.is_packed)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', color: item.is_packed ? '#10b981' : '#64748b' }}
                        >
                          {item.is_packed ? <FiCheckCircle /> : <FiCircle />}
                        </button>
                        <span style={{ textDecoration: item.is_packed ? 'line-through' : 'none', color: item.is_packed ? '#94a3b8' : '#1e293b' }}>
                          {item.name}
                        </span>
                      </div>
                      <button
                        onClick={() => deleteItem(item.id)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626' }}
                      >
                        <FiTrash2 />
                      </button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </div>
          );
        })
      )}

      {/* Add Item Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>Add Packing Item</h3>
            <div style={{ marginBottom: '16px' }}>
              <label>Item name</label>
              <input
                type="text"
                className="input-field"
                value={newItemName}
                onChange={e => setNewItemName(e.target.value)}
                placeholder="e.g., Toothbrush, Charger..."
                autoFocus
              />
            </div>
            <div style={{ marginBottom: '24px' }}>
              <label>Category</label>
              <select className="input-field" value={newItemCategory} onChange={e => setNewItemCategory(e.target.value)}>
                {categories.map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-3">
              <button onClick={addItem} className="btn-primary">Add</button>
              <button onClick={() => setShowAddModal(false)} className="btn-secondary">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default PackingList;