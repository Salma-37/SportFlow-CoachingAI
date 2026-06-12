import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Header.css';

const Header = () => {
  const navigate = useNavigate();

  const navItems = [
    { key: '/', label: 'Accueil' },
    { key: '/login', label: 'Connexion' },
    { key : '/signup', label: 'Inscription'},
  ];

   return (
    <header className="header">

      <div className="hu-logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
        <span className="hu-logo-mark" />
        <span className="hu-logo-text">SPORT<span>FLOW</span></span>
      </div>

      <nav className="header-nav">
        {navItems.map((item) => (
          <button
            key={item.key}
            className="nav-btn"
            onClick={() => navigate(item.key)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <button
        className="nav-btn-cta"
        onClick={() => navigate('/signup')}
      >
        Commencer
      </button>
    </header>
  );
};

export default Header;