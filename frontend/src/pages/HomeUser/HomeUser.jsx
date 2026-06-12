import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import './HomeUser.css';

import {
  FaCamera,
  FaRobot,
  FaBolt,
  FaArrowRight,
  FaDumbbell,
  FaBullseye,
  FaClipboardList,
  FaImages,
  FaListAlt,
} from "react-icons/fa";

export default function HomeUser() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const prenom = user?.prenom || 'Athlète';

  return (
    <div className="hu-page">

      {/* ── NAVBAR ── */}
      

      {/* ── HERO ── */}
      <section className="hu-hero">
        <div className="hu-hero-badge">
          <span className="hu-dot" />
          Espace personnel
        </div>
        <h1 className="hu-hero-title">
          Que veux-tu faire<br />
          <em>aujourd'hui ?</em>
        </h1>
        <p className="hu-hero-sub">
          Choisis ton mode d'entraînement et commence ta session en quelques secondes.
        </p>
      </section>

      {/* ── CARDS ── */}
      <section className="hu-cards">

        {/* Card 1 — Upload images */}
        <button
          className="hu-card hu-card--primary"
          onClick={() => navigate('/detection')}
        >
          <div className="hu-card-glow" />
          <div className="hu-card-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          </div>
          <div className="hu-card-content">
            <span className="hu-card-tag">Détection IA</span>
            <h2 className="hu-card-title">Upload images</h2>
            <p className="hu-card-desc">
              Prends en photo ton équipement sportif. Notre IA détecte automatiquement
              le matériel disponible et génère un programme adapté à ton niveau.
            </p>
            <div className="hu-card-features">
              <span><FaCamera/> Analyse d'images</span>
              <span><FaRobot/> Détection IA</span>
              <span><FaBolt/> Résultats instantanés</span>
            </div>
          </div>
          <div className="hu-card-arrow">
            <FaArrowRight/>
          </div>
        </button>

        {/* Card 2 — Personnaliser exercices */}
        <button
          className="hu-card hu-card--secondary"
          onClick={() => navigate('/exercices')}
        >
          <div className="hu-card-glow hu-card-glow--alt" />
          <div className="hu-card-icon hu-card-icon--alt">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 6h16M4 10h16M4 14h10M4 18h6" />
              <circle cx="19" cy="17" r="3" />
              <path d="M21.5 19.5l-1.5-1.5" />
            </svg>
          </div>
          <div className="hu-card-content">
            <span className="hu-card-tag hu-card-tag--alt">Sur mesure</span>
            <h2 className="hu-card-title">Personnaliser une série<br />d'exercices</h2>
            <p className="hu-card-desc">
              Parcours notre bibliothèque complète d'exercices, filtre par niveau et
              catégorie, et compose ton programme d'entraînement personnalisé.
            </p>
            <div className="hu-card-features">
              <span><FaDumbbell/> 50+ exercices</span>
              <span><FaBullseye/> Filtres avancés</span>
              <span><FaClipboardList/> Programme custom</span>
            </div>
          </div>
          <div className="hu-card-arrow hu-card-arrow--alt">
            <FaArrowRight/>
          </div>
        </button>

      </section>

      {/* ── FOOTER SUBTIL ── */}
      <footer className="hu-footer">
        SportFlow · Coaching piloté par l'intelligence artificielle
      </footer>

    </div>
  );
}

