import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { loginUser } from '../../services/api';
import './Login.css';
import {
  FaArrowRight,
  FaCheckCircle,
  FaExclamationCircle,
  FaEye,
  FaEyeSlash,
  FaEnvelope,
  FaLock
} from "react-icons/fa";

const Login = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  /* ── variables identiques à votre base de données ── */
  const [email, setEmail]               = useState('');
  const [mot_de_passe, setMot_de_passe] = useState('');
  const [loading, setLoading]           = useState(false);
  const [message, setMessage]           = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    // Validation email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(email)) {
        setMessage({
          type: "error",
          text: "Veuillez entrer un email valide."
        });

        setLoading(false);
        return;
      }

    const res = await loginUser({ email, mot_de_passe });
    console.log(res);
    setLoading(false);

    if (res?.error) {
      setMessage({ type: 'error', text: res.error });
    } else {
      setMessage({ type: 'success', text: 'Connexion réussie ! Bienvenue.' });
        localStorage.setItem("user", JSON.stringify(res.user));
        navigate('/homeuser'); 
    }
  };

  return (
    <div className="auth-page">

      {/* ── PANNEAU GAUCHE JAUNE ── */}
      <div className="auth-left">
        <div className="auth-left-inner">
          <p className="auth-left-tag">Coaching sportif pro</p>

          <h1 className="auth-left-title">
            BON<br />
            RETOUR<br />
            ATHLÈTE
          </h1>

          <p className="auth-left-sub">
            Ton programme t'attend. Reconnecte-toi et continue
            ta progression là où tu t'es arrêté.
          </p>

          <div className="auth-left-stats">
            <div className="auth-stat">
              <span className="auth-stat-num">1 200+</span>
              <span className="auth-stat-lbl">Athlètes coachés</span>
            </div>
            <div className="auth-stat">
              <span className="auth-stat-num">98%</span>
              <span className="auth-stat-lbl">Satisfaction</span>
            </div>
          </div>

          <div className="auth-left-badge">
            <span className="auth-left-badge-dot" />
            Coaching disponible 7j/7
          </div>
        </div>
      </div>

      {/* ── PANNEAU DROIT SOMBRE ── */}
      <div className="auth-right">

        <h2 className="auth-title">Se connecter</h2>
        <p className="auth-sub">Accède à ton espace entraînement personnalisé</p>

        {message && (
          <div className={`alert alert--${message.type}`}>
            {message.type === "success" ? (
              <FaCheckCircle/>
            ) : (
              <FaExclamationCircle/>
            )}  
            {message.text}
          </div>
        )}

        <form onSubmit={handleLogin} noValidate>
          {/* Email */}
          <div className="form-group">
            <label className="form-label" htmlFor="email">Email</label>
            <div className="input-wrap">
              <FaEnvelope className="input-icon"/>

              <input
                className="form-input"
                id="email"
                type="email"
                placeholder="vous@exemple.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                pattern="^[^\s@]+@[^\s@]+\.[^\s@]+$"
              />
            </div>
          </div>

          {/* Mot de passe */}
          <div className="form-group">
            <div className="form-group-header">
              <label className="form-label" htmlFor="mot_de_passe">
                Mot de passe
              </label>
            </div>
            <div className="input-wrap">
              <FaLock className="input-icon"/>
              <input
                className="form-input"
                id="mot_de_passe"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={mot_de_passe}
                onChange={(e) => setMot_de_passe(e.target.value)}
                required
              />
            
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>

            </div>
          </div>

          <button className="btn-form" type="submit" disabled={loading}>
            {loading ? (
               'Connexion...' 
             ):(
              <>
               Se connecter
               <FaArrowRight/> 
              </> 
             )}
          </button>
        </form>

        <div className="auth-footer">
          Pas encore membre ?{' '}
          <button
            className="auth-link-btn"
            onClick={() => navigate('/signup')}
          >
            Rejoindre le programme
          </button>
        </div>
      </div>

    </div>
  );
};

export default Login;
