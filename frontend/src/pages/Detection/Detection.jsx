import { useNavigate } from 'react-router-dom';
import { useState, useRef, useCallback } from 'react';
import { uploadAndDetect, checkStatus } from '../services/detectionApi';
import './Detection.css';

import {
  FaPlus,
  FaLightbulb,
  FaDumbbell,
  FaArrowRight,
  FaImage,
  FaCog,
  FaCheckCircle,
  FaExclamationTriangle,
  FaUpload,
  FaInfoCircle,
  FaClock,
} from "react-icons/fa";


const MAX_IMAGES = 5;
const MAX_FILE_SIZE = 8 * 1024 * 1024; // 8 Mo

export default function Detection() {
  const navigate = useNavigate();

  // ─── STATES ───
  const [images, setImages]         = useState([]);
  const [previews, setPreviews]     = useState([]);
  const [loading, setLoading]       = useState(false);
  const [result, setResult]         = useState(null);
  const [error, setError]           = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef(null);

  const [niveau, setNiveau] = useState('Debutant');

  const userStr   = localStorage.getItem('user');
  const loggedUser = userStr ? JSON.parse(userStr) : null;
  const idUser    = loggedUser ? loggedUser.id_user : null;

  // ─── GESTION DES FICHIERS ───
  const handleFiles = useCallback((files) => {
    setError(null);
    const newImages   = [];
    const newPreviews = [];

    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        setError(`"${file.name}" n'est pas une image.`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        setError(`"${file.name}" dépasse 8 Mo.`);
        continue;
      }
      if (images.length + newImages.length >= MAX_IMAGES) {
        setError(`Maximum ${MAX_IMAGES} images autorisées.`);
        break;
      }
      newImages.push(file);
      newPreviews.push(URL.createObjectURL(file));
    }

    setImages(prev  => [...prev,  ...newImages]);
    setPreviews(prev => [...prev, ...newPreviews]);
  }, [images.length]);

  const onDragOver  = (e) => { e.preventDefault(); setDragActive(true); };
  const onDragLeave = ()  => setDragActive(false);
  const onDrop      = (e) => {
    e.preventDefault();
    setDragActive(false);
    handleFiles(e.dataTransfer.files);
  };
  const onFileSelect = (e) => { if (e.target.files) handleFiles(e.target.files); };

  const removeImage = (index) => {
    URL.revokeObjectURL(previews[index]);
    setImages(prev   => prev.filter((_, i) => i !== index));
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const clearAll = () => {
    previews.forEach(url => URL.revokeObjectURL(url));
    setImages([]);
    setPreviews([]);
    setResult(null);
    setError(null);
  };

  // ─── ENVOI AU BACKEND ───
  const onSubmit = async () => {
    if (images.length === 0) { setError('Ajoutez au moins une image.'); return; }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await uploadAndDetect(images, { niveau, id_user: idUser });
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ─── RENDER ───
  return (
    <div className="detection-page">

      {/* HEADER */}
      <div className="detection-header">
        <div className="badge">
          <span className="dot" /> Programmation pilotée par l'image
        </div>
        <h1>Importez. Analysez. <em>Recevez votre programme.</em></h1>
        <p>
          Déposez des photos de votre matériel. On les analyse et on génère
          les exercices adaptés à votre niveau.
        </p>
      </div>

      {/* ── CARTE UPLOAD ── */}
      <div className="card">
        <div className="card-header">
          <h2><span className="num">1</span> Images de référence</h2>
          <div className="actions">
            <span className="counter">{images.length}/{MAX_IMAGES}</span>
            {images.length > 0 && (
              <button className="btn-clear" onClick={clearAll}>Tout effacer</button>
            )}
          </div>
        </div>

        <div
          className={`dropzone ${dragActive ? 'dragging' : ''}`}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
        >
          <div className="drop-icon"><FaUpload /></div>
          <div className="drop-title">
            {images.length === 0 ? 'Déposez vos photos ici' : "Ajouter d'autres photos"}
          </div>
          <div className="drop-sub">ou cliquez pour parcourir</div>
          <div className="drop-hint">JPG, PNG, WEBP • Max {MAX_IMAGES} images • 8 Mo chacune</div>
          <input
            ref={fileInputRef} type="file" accept="image/*"
            multiple onChange={onFileSelect} hidden
          />
        </div>

        {previews.length > 0 && (
          <div className="image-grid">
            {previews.map((url, i) => (
              <div key={i} className="image-tile">
                <img src={url} alt={`upload-${i}`} />
                <span className="tag">#{i + 1}</span>
                <button
                  className="remove-btn"
                  onClick={(e) => { e.stopPropagation(); removeImage(i); }}
                >×</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── PARAMÈTRES ── */}
      <div className="card">
        <div className="card-header">
          <h2><span className="num">2</span> Paramètres</h2>
        </div>
        <div className="options-row">
          <div className="option">
            <label>Niveau</label>
            <select value={niveau} onChange={(e) => setNiveau(e.target.value)}>
              <option value="Debutant">Débutant</option>
              <option value="Intermediaire">Intermédiaire</option>
              <option value="Avance">Avancé</option>
            </select>
          </div>
        </div>
      </div>

      {/* ── BOUTON GÉNÉRER ── */}
      <div className="card">
        <div className="card-header">
          <h2><span className="num">3</span> Forger le programme</h2>
        </div>
        <button
          className="btn-generate"
          onClick={onSubmit}
          disabled={loading || images.length === 0}
        >
          {loading
            ? <><span className="spinner" /> Analyse en cours...</>
            : <>Générer mon programme <FaArrowRight /></>
          }
        </button>
      </div>

      {/* ── ERREUR LOCALE ── */}
      {error && (
        <div className="card info-card">
          <div className="info-icon"><FaLightbulb /></div>
          <h3>{error}</h3>
        </div>
      )}

      {/* ── CHARGEMENT ── */}
      {loading && (
        <div className="card loading-card">
          <div className="loading-pulse" />
          <div className="loading-text">Analyse de vos images</div>
          <div className="loading-sub">Détection des équipements via Roboflow...</div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          RÉSULTAT — CAS A : équipement(s) détecté(s)
      ══════════════════════════════════════════════════════════════ */}
      {result && result.success && (
        <div className="card result-card">
          <div className="result-header">
            <div className="eyebrow">Résultat de l'analyse</div>
            <h2><FaCheckCircle /> Équipements détectés</h2>
            <br />
            <div className="tags">
              {result.equipements_detectes?.map((eq, i) => (
                <span key={i} className="tag-equipement">{eq}</span>
              ))}
            </div>
          </div>

          {/* Tous les exercices fusionnés */}
          <div className="section">
            <h2><FaCheckCircle /> Séance générée </h2>
            <br />
            <div className="ep-grid">
              {result.exercices_base?.map((exo, i) => (
              <ExerciceCard key={`base-${i}`} exo={exo} />
          ))}
              {result.exercices_par_equipement &&
                Object.values(result.exercices_par_equipement).map((exo, i) => (
                <ExerciceCard key={`eq-${i}`} exo={exo} />
          ))
        }
          </div>
        </div>

          {/* CTA Séance */}
          {result.seance ? (
            <button
              className="btn-generate"
              onClick={() => navigate(`/seance/${result.seance.id_seance}`)}
            >
              <FaDumbbell />
              Commencer l'entraînement ({result.seance.nombre_exercices} exercices)
              <FaArrowRight />
            </button>
          ) : (
            <div className="placeholder-seance">
              <p>Connectez-vous pour démarrer votre séance.</p>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          RÉSULTAT — CAS B : aucun équipement détecté → suggestions
      ══════════════════════════════════════════════════════════════ */}
      {result && !result.success && result.code === 'NO_EQUIPMENT_DETECTED' && (
        <div className="card result-card fallback-card">
          <div className="result-header">
            <div className="eyebrow">Résultat de l'analyse</div>
            <h2><FaInfoCircle /> Aucun équipement reconnu</h2>
          </div>


          {/* Suggestions sans équipement */}
          {result.exercices_suggeres?.length > 0 && (
            <div className="section">
              <h3>{result.suggestion_titre}</h3>
              <p className="section-sub">{result.suggestion_base}</p>
              <div className="ep-grid">
                {result.exercices_suggeres.map((exo, i) => (
                  <ExerciceCard key={i} exo={exo} badge="Sans équipement" />
                ))}
              </div>

              {/* CTA Séance fallback si user connecté */}
              {result.seance ? (
                <button
                  className="btn-generate btn-fallback"
                  onClick={() => navigate(`/seance/${result.seance.id_seance}`)}
                >
                  <FaDumbbell />
                  Commencer sans équipement ({result.seance.nombre_exercices} exercices)
                  <FaArrowRight />
                </button>
              ) : (
                <div className="placeholder-seance">
                  <p>Connectez-vous pour démarrer cette séance sans équipement.</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ── Composant réutilisable carte exercice ── */
const API_URL = "http://127.0.0.1:8000";

function ExerciceCard({ exo, badge }) {
  const videoSrc = exo.video
    ? (exo.video.startsWith("http") ? exo.video : `${API_URL}/media/${exo.video}`)
    : null;

  const niveauColor =
    exo.niveau_difficulte === "Debutant"      ? "#EFFF00" :
    exo.niveau_difficulte === "Intermediaire" ? "#FFB800" : "#ff4444";

  const niveauLabel =
    exo.niveau_difficulte === "Debutant"      ? "Débutant" :
    exo.niveau_difficulte === "Intermediaire" ? "Intermédiaire" : "Avancé";

  return (
    <div className="ep-card">


      {/* VIDÉO */}
      <div className="sf-video-wrap">
        {videoSrc ? (
          <video controls preload="metadata" src={videoSrc} />
        ) : (
          <div style={{
            height: "160px", display: "flex", alignItems: "center",
            justifyContent: "center", color: "rgba(255,255,255,0.2)", fontSize: "13px"
          }}>
            Pas de vidéo
          </div>
        )}
      </div>

      {/* NOM */}
      <div className="ep-card-body">
        <h3 className="ep-card-name">{exo.nom}</h3>
      </div>
    
    </div>
  );
}