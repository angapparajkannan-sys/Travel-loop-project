import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiLogOut, FiUser, FiMap, FiHome } from 'react-icons/fi';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <nav className="navbar">
        <div className="container navbar-inner">
          <Link to="/dashboard" className="logo">
            🌍 Traveloop
          </Link>

          <div className="nav-links">
            <Link to="/dashboard"><FiHome /> Dashboard</Link>
            <Link to="/trips"><FiMap /> My Trips</Link>
            <Link to="/profile"><FiUser /> Profile</Link>
          </div>

          <div className="nav-user">
            <span className="user-email" title={user?.email}>
              {user?.email}
            </span>
            <button onClick={handleLogout} className="logout-btn">
              <FiLogOut /> Logout
            </button>
          </div>
        </div>
      </nav>

      <main
        className="container"
        style={{ paddingTop: '32px', paddingBottom: '48px' }}
      >
        {children}
      </main>
    </>
  );
};

export default Layout;