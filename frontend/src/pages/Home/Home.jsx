import { useNavigate } from 'react-router-dom';
import React from 'react';
import './Home.css';
import {
  FaDumbbell,
  FaClipboardList,
  FaAppleAlt,
  FaMobileAlt,
  FaChartLine,
  FaTrophy,
  FaCheck,
  FaArrowRight,
  FaRunning,
  FaCheckCircle,
} from "react-icons/fa";

/* ── Données statiques ── */
const STATS = [
  { number: '1 200+', label: 'Athlètes coachés' },
  { number: '98%',    label: 'Taux de satisfaction' },
  { number: '4 ans',  label: "D'expérience terrain" },
];

const SERVICES = [
  {
    icon: <FaDumbbell/>,
    title: 'Coaching individuel',
    desc: 'Séances 1-to-1 adaptées à ton niveau, tes objectifs et ton emploi du temps. Ton coach dédié te pousse à te surpasser.',
  },
 {
  icon: <FaClipboardList/>,
  title: 'Programme intelligent IA',
  desc: "L’intelligence artificielle génère automatiquement des séances adaptées à tes équipements et à ton niveau.",
},
  {
  icon: <FaRunning/>,
  title: 'Analyse des mouvements',
  desc: "Détection et analyse des exercices en temps réel grâce à l’intelligence artificielle et la vision par ordinateur.",
},
  {
    icon: <FaMobileAlt/>,
    title: 'Coaching en ligne',
    desc: 'Suis ton programme depuis ton téléphone, envoie tes vidéos, reçois des corrections en temps réel.',
  },
  {
    icon: <FaChartLine/>,
    title: 'Suivi des performances',
    desc: "Tableaux de bord clairs pour visualiser ta progression semaine après semaine. Chaque chiffre compte.",
  },
  {
  icon: <FaCheckCircle/>,
  title: 'Correction de posture',
  desc: "Le système détecte les mauvaises postures et corrige automatiquement les mouvements pour éviter les blessures.",
},
];

const TESTIMONIALS = [
  {
    name: 'Karim B.',
    sport: 'CrossFit',
    text: "En 3 mois j'ai perdu 12 kg et gagné en force. Le meilleur investissement de ma vie.",
    avatar: 'KB',
  },
  {
    name: 'Sofia M.',
    sport: 'Running',
    text: "Mon coach a transformé ma façon de m'entraîner. J'ai couru mon premier semi en 1h45.",
    avatar: 'SM',
  },
  {
    name: 'Youssef A.',
    sport: 'Musculation',
    text: 'Programme béton, suivi sérieux, résultats visibles dès la 4e semaine. Je recommande à 100%.',
    avatar: 'YA',
  },
];

/* ── Composant ── */
const Home = () => {
  const navigate = useNavigate();
  return (
    <div className="home-page">

      {/* ════ HERO ════ */}
      <section className="hero">
        <div className="hero-diagonal" />

        <div className="hero-left">
          <span className="hero-tag">
            <span className="hero-tag-dot" />
            Coaching sport professionnel
          </span>

          <h1 className="hero-title">
            ATTEINS<br />
            <span className="hero-accent">TES</span><br />
            OBJECTIFS
          </h1>

          <p className="hero-subtitle">
            Un coach certifié à tes côtés. Programmes personnalisés,
            suivi quotidien et résultats garantis — en salle ou à distance.
          </p>

          <div className="hero-actions">
            <button className="btn-primary" onClick={() => navigate('/signup')}>
              Démarrer mon coaching 
              <FaArrowRight/>
            </button>
            <button className="btn-ghost" onClick={() => navigate('/login')}>
              J'ai déjà un compte
            </button>
          </div>

          {/* Stats inline */}
          <div className="hero-stats-row">
            {STATS.map((s) => (
              <div className="hero-stat" key={s.label}>
                <span className="hero-stat-number">{s.number}</span>
                <span className="hero-stat-label">{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="hero-right">
          <div className="hero-card-coach">
            <div className="coach-avatar">CP</div>
            <div className="coach-info">
              <span className="coach-name">Coach Pierre</span>
              <span className="coach-role">Coach certifié STAPS · 4 ans d'expérience</span>
            </div>
            <span className="coach-badge"> 
              <FaCheck/> 
              Disponible
            </span>
          </div>

          <div className="hero-card-next">
            <span className="next-label">Prochaine séance</span>
            <span className="next-title"><FaDumbbell/> Force — Haut du corps</span>
            <span className="next-time">Demain · 08h00</span>
          </div>

          <div className="hero-card-progress">
            <span className="prog-label">Objectif du mois</span>
            <div className="prog-bar-wrap">
              <div className="prog-bar-fill" style={{ width: '72%' }} />
            </div>
            <span className="prog-pct">72% complété</span>
          </div>
        </div>
      </section>

      {/* ════ SERVICES ════ */}
      <section className="services">
        <div className="section-head">
          <p className="section-tag">Ce qu'on propose</p>
          <h2 className="section-title">DES SERVICES TAILLÉS<br />POUR LA PERFORMANCE</h2>
        </div>
        <div className="services-grid">
          {SERVICES.map((s) => (
            <div className="service-card" key={s.title}>
              <div className="service-icon">{s.icon}</div>
              <h3 className="service-title">{s.title}</h3>
              <p className="service-desc">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ════ TÉMOIGNAGES ════ */}
      <section className="testimonials">
        <div className="section-head">
          <p className="section-tag">Ils ont franchi le cap</p>
          <h2 className="section-title">ILS PARLENT<br />MIEUX QUE NOUS</h2>
        </div>
        <div className="testi-grid">
          {TESTIMONIALS.map((t) => (
            <div className="testi-card" key={t.name}>
              <p className="testi-text">"{t.text}"</p>
              <div className="testi-author">
                <div className="testi-avatar">{t.avatar}</div>
                <div>
                  <span className="testi-name">{t.name}</span>
                  <span className="testi-sport">{t.sport}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ════ CTA FINAL ════ */}
      <section className="cta-section">
        <div className="cta-inner">
          <h2 className="cta-title">PRÊT À CHANGER<br />DE NIVEAU ?</h2>
          <p className="cta-sub">
            Rejoins des centaines d'athlètes qui ont décidé de prendre leur progression au sérieux.
            Premier bilan gratuit — sans engagement.
          </p>
          <button
            className="btn-primary btn-large"
            onClick={() => navigate('/signup')}
          >
            Réserver mon bilan gratuit 
            <FaArrowRight/>
          </button>
        </div>
      </section>

    </div>
  );
};

export default Home;
