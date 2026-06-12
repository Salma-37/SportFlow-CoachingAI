import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { signupUser } from '../../services/api';
import './Signup.css';
import {
  FaArrowRight,
  FaCheckCircle,
  FaExclamationCircle,
  FaUser,
  FaEnvelope,
  FaLock,
  FaShieldAlt,
  FaDumbbell,
  FaClipboardCheck,
  FaAppleAlt,
  FaEye, 
  FaEyeSlash,
} from "react-icons/fa";




/* Calcul force mot de passe */
const getStrength = (val) => {
  let score = 0;
  if (val.length >= 6) score++;
  if (val.length >= 10) score++;
  if (/[A-Z]/.test(val) || /[0-9]/.test(val)) score++;
  if (/[^A-Za-z0-9]/.test(val)) score++;
  return score;
};

const Signup = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  /* ── variables identiques à votre base de données ── */
  const [nom, setNom]                   = useState('');
  const [prenom, setPrenom]             = useState('');
  const [email, setEmail]               = useState('');
  const [mot_de_passe, setMot_de_passe] = useState('');

  /* ── états UI uniquement ── */
  const [pwStrength, setPwStrength] = useState(0);
  const [loading, setLoading]       = useState(false);
  const [message, setMessage]       = useState(null);

  const handleSignup = async (e) => {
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

    /* payload envoyé à l'API — noms de champs BD conservés */
    const res = await signupUser({ nom, prenom, email, mot_de_passe });
    console.log(res);
    setLoading(false);

    if (res?.error) {
      setMessage({ type: 'error', text: res.error });
    } else {
      setMessage({ type: 'success', text: 'Compte créé ! Bienvenue dans le programme.' });
    }
  };

  /* Couleur barre de force */
  const barClass = (index) => {
    if (pwStrength === 0) return '';
    const cls = pwStrength <= 1 ? 'weak' : pwStrength <= 2 ? 'medium' : 'strong';
    return index < pwStrength ? cls : '';
  };

  const pwHint =
    mot_de_passe.length === 0 ? '' :
    pwStrength <= 1           ? 'Mot de passe faible' :
    pwStrength <= 2           ? 'Mot de passe moyen' :
                                'Mot de passe fort ✓';

  return (
    <div className="auth-page signup-page">

      {/* ── PANNEAU GAUCHE JAUNE ── */}
      <div className="auth-left">
        <div className="auth-left-inner">
          <p className="auth-left-tag">Coaching sportif pro</p>

          <h1 className="auth-left-title">
            REJOINS<br />
            LE<br />
            PROGRAMME
          </h1>

          <p className="auth-left-sub">
            Crée ton profil athlète et reçois un programme
            100 % personnalisé dès aujourd'hui.
          </p>

          <div className="auth-left-badge">
            <span className="auth-left-badge-dot" />
            Sans engagement
          </div>
        </div>
      </div>

      {/* ── PANNEAU DROIT SOMBRE ── */}
      <div className="auth-right">

        <h2 className="auth-title">Créer mon compte</h2>
        <p className="auth-sub">Prêt à franchir un nouveau palier ?</p>

        {message && (
          <div className={`alert alert--${message.type}`}>
            {message.type === "success" ? (
              <FaCheckCircle/>

            ):(
              <FaExclamationCircle/>
            )}
            {message.text}
          </div>
        )}

        <form onSubmit={handleSignup} noValidate>

          {/* Nom + Prénom — grid 2 colonnes */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="nom">Nom</label>
              <div className="input-wrap">
                <FaUser className="input-icon"/>
                <input
                  className="form-input"
                  id="nom"
                  type="text"
                  placeholder="Zaid"
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  required
                />
              </div>  
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="prenom">Prénom</label>
              <div className="input-wrap">
                <FaUser className="input-icon"/>
                <input
                  className="form-input"
                  id="prenom"
                  type="text"
                  placeholder="Mohammed"
                  value={prenom}
                  onChange={(e) => setPrenom(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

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

          {/* Mot de passe + force */}
          <div className="form-group">
            <label className="form-label" htmlFor="mot_de_passe">
              Mot de passe
            </label>
            <div className="input-wrap">
              <FaLock className="input-icon"/>
              <input
                className="form-input"
                id="mot_de_passe"
                type={showPassword ? "text" : "password"}
                placeholder="Min. 8 caractères"
                value={mot_de_passe}
                onChange={(e) => {
                  setMot_de_passe(e.target.value);
                  setPwStrength(getStrength(e.target.value));
                }}
                required
                minLength={8}
              />

              <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
              >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>

            {/* Indicateur de force */}
            {mot_de_passe.length > 0 && (
              <>
                <div className="pw-strength">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className={`pw-bar ${barClass(i)}`} />
                  ))}
                </div>
                <p className="pw-hint">
                  <FaShieldAlt/>
                  {pwHint}
                </p>
              </>
            )}
          </div>

          <button className="btn-form" type="submit" disabled={loading}>
            {loading ? (
                'Création en cours...'
                    ) : (
                      <>
                  Démarrer mon coaching
                  <FaArrowRight />
                      </>
            )}
          </button>
        </form>

        <div className="auth-footer">
          Déjà membre ?{' '}
          <button
            className="auth-link-btn"
            onClick={() => navigate('/login')}
          >
            Se connecter
          </button>
        </div>
      </div>

    </div>
  );
};

export default Signup;
