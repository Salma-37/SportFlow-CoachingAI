import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import './HeaderUser.css';
import { FaSignOutAlt, FaHandSparkles } from "react-icons/fa";

const HeaderUser = ({ currentPage }) => {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('user');
      if (stored) setUser(JSON.parse(stored));
    } catch (_) {}
  }, []);

  const prenom = user?.prenom || 'Athlète';
  const initiales = `${user?.prenom?.[0] || ''}${user?.nom?.[0] || ''}`;

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  const navLinks = [
    { key: 'homeuser',  label: 'Accueil'      },
    { key: 'dashboard', label: 'Dashboard'    },
    { key: 'exercices', label: 'Exercices'    },
  ];

  return (
    <header className="hu-navbar">

      {/* Logo */}
      <div className="hu-logo" onClick={() => navigate('/homeuser')} style={{ cursor: 'pointer' }}>
        <span className="hu-logo-mark" />
        <span className="hu-logo-text">SPORT<span>FLOW</span></span>
      </div>

      {/* Nav centrale */}
      <nav className="hu-header-nav">
        {navLinks.map(link => (
          <button
            key={link.key}
            className={`hu-header-link ${currentPage === link.key ? 'hu-header-link--active' : ''}`}
            onClick={() => navigate(`/${link.key}`)} 
          >
            {link.label}
          </button>
        ))}
      </nav>

      {/* Droite : greeting + avatar + dropdown */}
  {/* Droite : greeting + avatar + déconnexion */}
      <div className="hu-nav-right">
        <span className="hu-greeting">
          Bonjour, <strong>{prenom}</strong> 
          <FaHandSparkles className="hu-wave-icon"/>
        </span>

        <div className="hu-header-avatar">
          {initiales}
        </div>

        <button className="hu-logout" onClick={handleLogout}>
          <FaSignOutAlt/>
          <span>Déconnexion</span>
        </button>
      </div>

    </header>
  );
};

export default HeaderUser;