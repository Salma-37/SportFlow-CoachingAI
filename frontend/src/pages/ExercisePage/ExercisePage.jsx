import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from "react";
import "../../styles/ExercisePage.css";

import {
  FaClipboardList,
  FaSearch,
  FaTimes,
  FaClock,
  FaFolderOpen,
  FaCheck,
  FaPlus,
  FaMinus,
  FaDumbbell,
  FaArrowRight,
} from "react-icons/fa";

const API_URL = "http://127.0.0.1:8000";

export default function ExercisePage() {
  const navigate = useNavigate();
  const [exercises, setExercises]   = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState("");
  const [category, setCategory]     = useState("Tous");
  const [level, setLevel]           = useState("Tous");
  const [myList, setMyList]         = useState([]);
  const [showPanel, setShowPanel]   = useState(false);

  const LEVELS = ["Tous", "Debutant", "Intermediaire", "Avance"];

  // ── Récupérer user_id depuis localStorage ──
  const getUserId = () => {
    try {
      return JSON.parse(localStorage.getItem("user") || "{}")?.id_user || null;
    } catch { return null; }
  };

  // ── Charger les exercices ──
  useEffect(() => {
    const params = new URLSearchParams();
    if (category !== "Tous") params.append("type", category);
    if (level    !== "Tous") params.append("niveau", level);
    if (search)              params.append("search", search);

    fetch(`${API_URL}/exercices/?${params}`)
      .then(res => res.json())
      .then(data => {
        setExercises(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Erreur API:", err);
        setLoading(false);
      });
  }, [search, category, level]);

  // ── Charger les catégories ──
  useEffect(() => {
    fetch(`${API_URL}/exercices/categories/`)
      .then(res => res.json())
      .then(data => setCategories(data));
  }, []);

  const isInList = (id) => myList.some(e => e.id === id);

  const toggleExercise = (ex) => {
    if (isInList(ex.id)) {
      setMyList(prev => prev.filter(e => e.id !== ex.id));
    } else {
      setMyList(prev => [...prev, ex]);
    }
  };

  // ── Créer la séance et naviguer vers l'entraînement ──
  const commencerEntrainement = async () => {
    if (myList.length === 0) {
      alert("Ajoute des exercices d'abord !");
      return;
    }

    const user_id = getUserId();
    if (!user_id) {
      alert("Tu dois être connecté !");
      navigate('/login');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/exercices/seance/creer/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user_id,
          exercice_ids: myList.map(e => e.id),
          duree_estimee: myList.reduce((acc, e) => acc + (e.duree_estimee || 0), 0)
        })
      });

      const data = await response.json();

      if (response.ok) {
        alert(`Séance créée ! ${data.nombre_exercices} exercices ajoutés.`);
        setMyList([]);
        setShowPanel(false);
        navigate(`/seance/${data.id_seance}`);
      } else {
        alert("Erreur : " + JSON.stringify(data));
      }
    } catch (err) {
      console.error("Erreur:", err);
    }
  };

  if (loading) return (
    <div className="ep-loading">
      <div className="ep-spinner"></div>
      <p>Chargement des exercices...</p>
    </div>
  );

  return (
    <div className="ep-root">

      {/* HERO */}
      <section className="ep-hero">
        <div className="ep-hero-tag">BIBLIOTHÈQUE COMPLÈTE</div>
        <h2 className="ep-hero-title">TOUS LES<br/><span>EXERCICES</span></h2>
        <p className="ep-hero-sub">Cardio · Souplesse · Musculation — {exercises.length} exercices disponibles</p>
        <br />
        <button className="ep-my-list-btn" onClick={() => setShowPanel(p => !p)}>
          <FaClipboardList/>
          Mon programme
          {myList.length > 0 && <span className="ep-badge">{myList.length}</span>}
        </button>
      </section>

      <main className="ep-main">

        {/* RECHERCHE */}
        <div className="ep-search-wrap">
          <div className="ep-search-box">
            <span className="ep-search-icon">
            <FaSearch/>
            </span>
            <input
              className="ep-search-input"
              placeholder="Rechercher un exercice..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button className="ep-search-clear" onClick={() => setSearch("")}><FaTimes/></button>
            )}
          </div>
          <div className="ep-results-count">{exercises.length} résultat{exercises.length !== 1 ? "s" : ""}</div>
        </div>

        {/* FILTRES */}
        <div className="ep-filters">
          <div className="ep-filter-group">
            <span className="ep-filter-label">Catégories</span>
            <div className="ep-pills">
              <button
                className={`ep-pill ${category === "Tous" ? "active" : ""}`}
                onClick={() => setCategory("Tous")}
              >Tous</button>
              {categories.map(c => (
                <button
                  key={c.id}
                  className={`ep-pill ${category === c.nom ? "active" : ""}`}
                  onClick={() => setCategory(c.nom)}
                >{c.nom}</button>
              ))}
            </div>
          </div>

          <div className="ep-filter-group">
            <span className="ep-filter-label">Niveau</span>
            <div className="ep-pills">
              {LEVELS.map(l => (
                <button
                  key={l}
                  className={`ep-pill ${level === l ? "active" : ""}`}
                  onClick={() => setLevel(l)}
                >{l}</button>
              ))}
            </div>
          </div>
        </div>

        {/* GRILLE EXERCICES */}
        {exercises.length === 0 ? (
          <div className="ep-empty">
            <p>Aucun exercice trouvé</p>
            <button onClick={() => { setSearch(""); setCategory("Tous"); setLevel("Tous"); }}>
              Réinitialiser
            </button>
          </div>
        ) : (
          <div className="ep-grid">
            {exercises.map((ex, i) => (
              <div
                key={ex.id}
                className={`ep-card ${isInList(ex.id) ? "in-list" : ""}`}
                style={{ animationDelay: `${i * 30}ms` }}
              >
                <div className="ep-card-top">
                  <span className="ep-card-cat">{ex.type}</span>
                  <span className="ep-card-level" style={{
                    color: ex.niveau_difficulte === "Debutant"      ? "#EFFF00" :
                           ex.niveau_difficulte === "Intermediaire" ? "#FFB800" : "#ff4444"
                  }}>
                    {
                      ex.niveau_difficulte === "Debutant"
                      ? "Débutant"
                      : ex.niveau_difficulte === "Intermediaire"
                      ? "Intermédiaire"
                      : "Avancé"
                    }
                  </span>
                </div>

                {/* VIDEO */}
                <div className="sf-video-wrap">
                  {ex.video ? (
                    <video
                      controls
                      width="100%"
                      preload="metadata"
                      src={ex.video}  
                    />
                  ) : (
                    <div style={{ height: "160px", display: "flex", alignItems: "center",
                      justifyContent: "center", color: "rgba(255,255,255,0.3)", fontSize: "0.8rem" }}>
                      Pas de vidéo
                    </div>
                  )}
                </div>

                <div className="ep-card-body">
                  <h3 className="ep-card-name">{ex.nom}</h3>
                  <p className="ep-card-desc">{ex.description}</p>
                </div>

                <div className="ep-card-footer">
                  <div className="ep-card-meta">
                    <span className="ep-card-reps">
                      <FaClock/>                       
                      {ex.duree_estimee} s  
                    </span>
                    <span className="ep-card-eq">
                      
                      {ex.categorie_nom}
                    </span>
                  </div>
                  <button
                    className={`ep-add-btn ${isInList(ex.id) ? "remove" : "add"}`}
                    onClick={() => toggleExercise(ex)}
                  >
                    {isInList(ex.id) ? <FaMinus/> : <FaPlus/>}
                  </button>
                </div>

                {isInList(ex.id) && <div className="ep-card-check"><FaCheck/> ajouté</div>}
              </div>
            ))}
          </div>
        )}
      </main>

      {/* PANNEAU MON PROGRAMME */}
      <div className={`ep-panel ${showPanel ? "open" : ""}`}>
        <div className="ep-panel-header">
          <h2 className="ep-panel-title">MON PROGRAMME</h2>
          <button className="ep-panel-close" onClick={() => setShowPanel(false)}><FaTimes/></button>
        </div>

        {myList.length === 0 ? (
          <div className="ep-panel-empty">
            <div className="ep-panel-empty-icon">
              <FaDumbbell/>
            </div>
            <p>Ton programme est vide.</p>
            <p>Ajoute des exercices avec le bouton <strong>+</strong></p>
          </div>
        ) : (
          <>
            <div className="ep-panel-count">
              {myList.length} exercice{myList.length > 1 ? "s" : ""} sélectionné{myList.length > 1 ? "s" : ""}
            </div>
            <ul className="ep-panel-list">
              {myList.map((ex, i) => (
                <li key={ex.id} className="ep-panel-item">
                  <div className="ep-panel-item-num">{i + 1}</div>
                  <div className="ep-panel-item-info">
                    <span className="ep-panel-item-name">{ex.nom}</span>
                    <span className="ep-panel-item-meta">{ex.duree_estimee} min · {ex.type}</span>
                  </div>
                  <button className="ep-panel-remove" onClick={() => toggleExercise(ex)}><FaMinus/></button>
                </li>
              ))}
            </ul>
            <div className="ep-panel-footer">
              <button className="ep-panel-start" onClick={commencerEntrainement}>
                COMMENCER L'ENTRAÎNEMENT 
                <FaArrowRight/>
              </button>
              <button className="ep-panel-clear" onClick={() => setMyList([])}>
                Vider le programme
              </button>
            </div>
          </>
        )}
      </div>

      {showPanel && <div className="ep-overlay" onClick={() => setShowPanel(false)} />}
    </div>
  );
}