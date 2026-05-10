import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiSave, FiRefreshCw, FiAlertTriangle, FiDollarSign } from 'react-icons/fi';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import toast from 'react-hot-toast';
import api from '../services/api';
import ScrollAnimation from '../components/ScrollAnimation';
import LoadingSpinner from '../components/LoadingSpinner';

const Budget = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [budget, setBudget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [overrides, setOverrides] = useState({});
  const [perDayThreshold, setPerDayThreshold] = useState(200); // configurable threshold in USD

  // Fetch budget data
  useEffect(() => {
    fetchBudget();
  }, [id]);

  const fetchBudget = async () => {
    try {
      const res = await api.get(`/trips/${id}/budget/`);
      setBudget(res.data);
      setOverrides({
        transport_est: res.data.transport_est,
        stay_est: res.data.stay_est,
        meals_est: res.data.meals_est,
        activities_est: res.data.activities_est,
      });
    } catch (err) {
      console.error(err);
      toast.error('Failed to load budget data');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.patch(`/trips/${id}/budget/`, overrides);
      setBudget(prev => ({ ...prev, ...overrides }));
      toast.success('Budget updated!');
    } catch (err) {
      toast.error('Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (budget) {
      setOverrides({
        transport_est: budget.transport_est,
        stay_est: budget.stay_est,
        meals_est: budget.meals_est,
        activities_est: budget.activities_est,
      });
      toast('Reset to original values', { icon: '🔄' });
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!budget) return <div className="text-center">No budget data found.</div>;

  // Calculate totals
  const totalOriginal = budget.total_estimated || 0;
  const totalOverridden = Object.values(overrides).reduce((sum, val) => sum + (Number(val) || 0), 0);
  const hasChanges = JSON.stringify(overrides) !== JSON.stringify({
    transport_est: budget.transport_est,
    stay_est: budget.stay_est,
    meals_est: budget.meals_est,
    activities_est: budget.activities_est,
  });

  // Per-day cost (assuming trip duration in days from trip data)
  const tripDuration = budget.trip_duration || 7; // fallback, actual should come from backend
  const perDayCost = totalOverridden / tripDuration;
  const exceedsThreshold = perDayCost > perDayThreshold;

  // Data for pie chart
  const chartData = [
    { name: 'Transport', value: Number(overrides.transport_est), color: '#2563eb' },
    { name: 'Stay', value: Number(overrides.stay_est), color: '#7c3aed' },
    { name: 'Meals', value: Number(overrides.meals_est), color: '#10b981' },
    { name: 'Activities', value: Number(overrides.activities_est), color: '#f59e0b' },
  ].filter(item => item.value > 0);

  const COLORS = ['#2563eb', '#7c3aed', '#10b981', '#f59e0b'];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      style={{ maxWidth: '1200px', margin: '0 auto' }}
    >
      <div className="flex justify-between items-center mb-6">
        <h1 style={{ fontSize: '28px', fontWeight: 'bold', background: 'linear-gradient(135deg, #2563eb, #7c3aed)', backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent' }}>
          💰 Budget Breakdown
        </h1>
        <div className="flex gap-3">
          <button onClick={handleReset} className="btn-secondary" disabled={saving}>
            <FiRefreshCw /> Reset
          </button>
          <button onClick={handleSave} className="btn-primary" disabled={saving || !hasChanges}>
            {saving ? 'Saving...' : <><FiSave /> Save Changes</>}
          </button>
        </div>
      </div>

      <div className="grid-2" style={{ gap: '24px', marginBottom: '32px' }}>
        {/* Summary Cards */}
        <ScrollAnimation>
          <div className="card" style={{ textAlign: 'center' }}>
            <FiDollarSign style={{ fontSize: '40px', color: '#2563eb', marginBottom: '8px' }} />
            <h3 style={{ fontSize: '14px', color: '#64748b' }}>Total Estimated Budget</h3>
            <p style={{ fontSize: '36px', fontWeight: 'bold' }}>${totalOverridden.toLocaleString()}</p>
            {hasChanges && (
              <p style={{ fontSize: '12px', color: '#f59e0b' }}>
                (Original: ${totalOriginal})
              </p>
            )}
          </div>
        </ScrollAnimation>

        <ScrollAnimation delay={0.1}>
          <div className="card" style={{ textAlign: 'center' }}>
            <FiDollarSign style={{ fontSize: '40px', color: '#7c3aed', marginBottom: '8px' }} />
            <h3 style={{ fontSize: '14px', color: '#64748b' }}>Per Day Cost</h3>
            <p style={{ fontSize: '36px', fontWeight: 'bold' }}>${perDayCost.toFixed(2)}</p>
            {exceedsThreshold && (
              <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', color: '#dc2626', fontSize: '14px' }}>
                <FiAlertTriangle /> Exceeds ${perDayThreshold}/day threshold
              </div>
            )}
            <div className="flex justify-center gap-2 mt-2">
              <button
                className="btn-outline"
                style={{ fontSize: '12px', padding: '4px 12px' }}
                onClick={() => setPerDayThreshold(prompt('Set daily threshold (USD):', perDayThreshold) || perDayThreshold)}
              >
                Set Threshold
              </button>
            </div>
          </div>
        </ScrollAnimation>
      </div>

      {/* Editable Breakdown Section */}
      <ScrollAnimation delay={0.2}>
        <div className="card" style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '20px' }}>✏️ Edit Estimates</h2>
          <div className="grid-2" style={{ gap: '20px' }}>
            <div>
              <label>Transport ($)</label>
              <input
                type="number"
                className="input-field"
                value={overrides.transport_est}
                onChange={e => setOverrides(prev => ({ ...prev, transport_est: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            <div>
              <label>Stay ($)</label>
              <input
                type="number"
                className="input-field"
                value={overrides.stay_est}
                onChange={e => setOverrides(prev => ({ ...prev, stay_est: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            <div>
              <label>Meals ($)</label>
              <input
                type="number"
                className="input-field"
                value={overrides.meals_est}
                onChange={e => setOverrides(prev => ({ ...prev, meals_est: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            <div>
              <label>Activities ($)</label>
              <input
                type="number"
                className="input-field"
                value={overrides.activities_est}
                onChange={e => setOverrides(prev => ({ ...prev, activities_est: parseFloat(e.target.value) || 0 }))}
              />
            </div>
          </div>
          {hasChanges && (
            <p style={{ marginTop: '16px', fontSize: '14px', color: '#f59e0b', textAlign: 'center' }}>
              You have unsaved changes. Click "Save Changes" to apply.
            </p>
          )}
        </div>
      </ScrollAnimation>

      {/* Chart */}
      <ScrollAnimation delay={0.3}>
        <div className="card">
          <h2 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '20px' }}>📊 Expense Distribution</h2>
          {chartData.length === 0 ? (
            <p className="text-center" style={{ color: '#64748b' }}>No expenses added yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `$${value}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </ScrollAnimation>

      {/* Note about automatic calculation */}
      <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '12px', color: '#64748b' }}>
        Budget is automatically calculated from your itinerary activities and stays. You can manually override any category.
      </p>
    </motion.div>
  );
};

export default Budget;