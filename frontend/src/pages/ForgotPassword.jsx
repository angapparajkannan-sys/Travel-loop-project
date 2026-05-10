import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import { motion } from 'framer-motion';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/forgot-password/', { email });
      toast.success('Reset link sent to your email');
    } catch (error) {
      toast.error('Email not found');
    }
  };
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #1e3a8a, #6b21a5)' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ width: '380px', padding: '32px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', textAlign: 'center' }}>Reset password</h2>
        <form onSubmit={handleSubmit}>
          <input type="email" placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field mb-4" required />
          <button type="submit" className="btn-primary w-full">Send reset link</button>
        </form>
        <p className="text-center mt-4"><Link to="/login">← Back to login</Link></p>
      </motion.div>
    </div>
  );
};
export default ForgotPassword;