import { motion } from 'framer-motion';

const LoadingSpinner = () => (
  <div className="text-center">
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
      className="spinner"
    />
  </div>
);

export default LoadingSpinner;