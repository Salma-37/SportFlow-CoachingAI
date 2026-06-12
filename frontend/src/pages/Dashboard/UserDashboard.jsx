import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from "react"; 
import {
  getCategories, getSeances,
  getHistorique, getProfil, updateProfil
} from "../../services/api";
import "./UserDashboard.css";
import {
  FaBolt,
  FaClipboardList,
  FaCalendarAlt,
  FaUser,
  FaDumbbell,
  FaClock,
  FaFire,
  FaSignOutAlt,
  FaEdit,
  FaCheck,
  FaWeight,
  FaRulerVertical,
  FaEnvelope,
  FaMedal,
  FaRunning,
  FaBell, 
  FaCompactDisc,
} from "react-icons/fa";


// ── Helpers ───────────────────────────────────
const formatDate = (iso) => {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("fr-FR", {
    day: "2-digit", month: "short", year: "numeric"
  });
};

const formatDuree = (secondes) => {
  if (!secondes || secondes === 0) return "0s";
  const jours   = Math.floor(secondes / 86400);
  const heures  = Math.floor((secondes % 86400) / 3600);
  const minutes = Math.floor((secondes % 3600) / 60);
  const secs    = secondes % 60;

  if (jours > 0)   return `${jours}j ${heures}h`;
  if (heures > 0)  return `${heures}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${secs}s`;
  return `${secs}s`;
};

const niveauColor = (n) => {
  if (!n) return "";
  if (n.toLowerCase().includes("déb")) return "niveau--deb";
  if (n.toLowerCase().includes("int")) return "niveau--int";
  return "niveau--adv";
};

const IMC = (poids, taille) => {
  if (!poids || !taille) return null;
  return (poids / Math.pow(taille / 100, 2)).toFixed(1);
};

export default function UserDashboard() { 
   const navigate = useNavigate();

  // ── State ──────────────────────────────────
  const [user, setUser]               = useState(null);
  const [categories, setCategories]   = useState([]);
  const [seances, setSeances]         = useState([]);
  const [historique, setHistorique]   = useState([]);
  const [loading, setLoading]         = useState(true);
  const [activeTab, setActiveTab]     = useState("apercu");
  const [editMode, setEditMode]       = useState(false);
  const [editData, setEditData]       = useState({});
  const [saved, setSaved]             = useState(false);

  // ── Stats calculées ────────────────────────
  const totalSeances     = historique.length;
  const seancesTerminees = historique.filter(h => h.statut === "terminé").length;
  const tempsTotal       = historique.reduce((acc, h) => acc + (h.duree_reelle || 0), 0);
  const tauxCompletion   = totalSeances > 0
    ? Math.round((seancesTerminees / totalSeances) * 100) : 0;

  // ── Chargement données ─────────────────────
  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) {
      navigate('/login');   
      return;
    }

    const charger = async () => {
      setLoading(true);
      const [profil, cats, hist, sean] = await Promise.all([
        getProfil(),
        getCategories(),
        getHistorique(),
        getSeances(),
      ]);

      if (profil && !profil.error) {
        setUser(profil);
        setEditData(profil);
      } else {
        // Fallback : données depuis localStorage
        setUser(JSON.parse(stored));
      }

      if (cats && !cats.error)  setCategories(cats);
      if (hist && !hist.error)  setHistorique(Array.isArray(hist) ? hist : []);
      if (sean && !sean.error)  setSeances(Array.isArray(sean) ? sean : []);

      setLoading(false);
    };

    charger();
  }, []);  

  // ── Sauvegarde profil ──────────────────────
  const handleSave = async (e) => {
    e.preventDefault();
    const res = await updateProfil(editData);
    if (!res.error) {
      setUser({ ...user, ...editData });
      setSaved(true);
      setEditMode(false);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  // ── Déconnexion ────────────────────────────
  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate('/login');   
  };

  // ── Loading screen ─────────────────────────
  if (loading) {
    return (
      <div style={{
        minHeight: "100vh", background: "#121212",
        display: "flex", alignItems: "center",
        justifyContent: "center", flexDirection: "column", gap: "16px"
      }}>
        <FaBolt size={48} color="#EFFF00"/>
        <div style={{ color: "#EFFF00", fontSize: "18px", fontFamily: "sans-serif" }}>
          Chargement de votre dashboard...
        </div>
      </div>
    );
  }

  const imc  = IMC(user?.poids, user?.taille);
  const tabs = [
    { key: "apercu",     label: "Aperçu",     icon: <FaBolt/>},
    { key: "seances", label: "Activités", icon: <FaClipboardList/>},
    { key: "profil",     label: "Mon compte",     icon: <FaUser/> },
  ];

  return (
    <div className="dash-page">

      {/* SIDEBAR */}
      <aside className="dash-sidebar">
        <div className="sidebar-logo">SPORT<span>FLOW</span></div>
        <div className="sidebar-avatar">
          <div className="avatar-ring">
            <div className="avatar-inner">
              {user?.prenom?.[0]}{user?.nom?.[0]}
            </div>
          </div>
          <div className="avatar-info">
            <div className="avatar-name">{user?.prenom} {user?.nom}</div>
            <div className={`avatar-niveau ${niveauColor(user?.niveau)}`}>
              {user?.niveau || "Débutant"}
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {tabs.map((t) => (
            <button
              key={t.key}
              className={`nav-item ${activeTab === t.key ? "nav-item--active" : ""}`}
              onClick={() => setActiveTab(t.key)}
            >
              <span className="nav-icon">{t.icon}</span>
              <span className="nav-label">{t.label}</span>
              {activeTab === t.key && <span className="nav-dot" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-imc">
            <span className="imc-label">IMC</span>
            <span className="imc-val">{imc ?? "—"}</span>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <main className="dash-main">

        {/* APERÇU */}
        {activeTab === "apercu" && (
          <div className="tab-content">
            <div className="tab-header">
              <div>
                <p className="tab-eyebrow">Tableau de bord</p>
                <h1 className="tab-title">
                  Bonjour, <span>{user?.prenom}</span>
                  <FaFire className="title-icon"/>
                </h1>
              </div>
              <div className="tab-date">
                {new Date().toLocaleDateString("fr-FR", {
                  weekday: "long", day: "numeric", month: "long"
                })}
              </div>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">
                  <FaDumbbell/>
                </div>
                <div className="stat-body">
                  <div className="stat-value">{totalSeances}</div>
                  <div className="stat-label">Séances totales</div>
                  <div className="stat-sub">{seancesTerminees} complétées</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">
                  <FaClock/>
                </div>
                <div className="stat-body">
                  <div className="stat-value">{formatDuree(tempsTotal)}</div>
                  <div className="stat-label">Temps total</div>
                  <div className="stat-sub">cumulé</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">
                  <FaFire/>
                </div>
                <div className="stat-body">
                  <div className="stat-value">{tauxCompletion}%</div>
                  <div className="stat-label">Taux complétion</div>
                  <div className="stat-sub">ce mois</div>
                </div>
              </div>
    
            </div>

            <div className="section-title">Catégories d'exercices</div>
            <div className="cats-grid">
              {categories.length > 0 ? categories.map((c) => (
                <div className="cat-card" key={c.id}>
                  <div className="cat-icon">
                    {c.nom === "Barbell" ? <FaDumbbell/>
                      : c.nom === "Haltères" ? <FaDumbbell/>
                      : c.nom === "Kettlebell" ? <FaBell/>
                      : <FaCompactDisc/>}
                  </div>
                  <div className="cat-nom">{c.nom}</div>
                  <div className="cat-count">{c.description}</div>
                </div>
              )) : (
                <p style={{ color: "#888", gridColumn: "1/-1" }}>
                  Aucune catégorie disponible.
                </p>
              )}
            </div>

            {historique.length > 0 && (
              <>
                <div className="section-title">Dernière séance</div>
                <div className="seance-card">
                  <div className="seance-card__header">
                    <div className="seance-card__left">
                      <span className="seance-date">
                        {formatDate(historique[0].date_realisation)}
                      </span>
                      <span className="seance-statut statut--ok">
                        <FaCheck/>{historique[0].statut}
                      </span>
                    </div>
                    <div className="seance-card__right">
                      <span className="seance-duree">
                        <FaClock/>{formatDuree(historique[0].duree_reelle)}
                      </span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}


      
        {/* SÉANCES */}
                    {activeTab === "seances" && (
                    <div className="tab-content">
                      <div className="tab-header">
                        <div>
                          <p className="tab-eyebrow">Entraînements</p>
                          <h1 className="tab-title">
                            Mes <span>séances</span>
                          </h1>
                        </div>
                      </div>

                      {historique.length === 0 ? (
                        <p style={{ color: "#888", marginTop: "20px" }}>
                          Aucune séance disponible.
                        </p>
                      ) : (
                        <div className="hist-list">
                          {historique.map((h) => (
                            <div className="seance-card" key={h.id}>
                              
                              <div className="seance-card__header">

                                <div className="seance-card__left">
                                  <span className="seance-date">
                                    {formatDate(h.date_realisation)}
                                  </span>

                                  <span className={`seance-statut statut--${h.statut === "terminé" ? "ok" : "nok"}`}>
                                    {h.statut === "terminé"
                                      ? "✓ Terminée"
                                      : h.statut}
                                  </span>
                                </div>

                                <div className="seance-card__right">
                                  <span className="seance-duree">
                                    <FaClock/>{formatDuree(h.duree_reelle)}
                                  </span>
                                </div>

                              </div>

                              {h.performances && h.performances.length > 0 && (
                                <div className="seance-card__body">

                                  <div className="perf-list">
                                    {h.performances.map((p, i) => (
                                      <div className="perf-row" key={i}>

                                        <span className="perf-nom">
                                          {p.exercice}
                                        </span>

                                        <span className="perf-reps">
                                          {p.repetitions_effectuees} rép.
                                        </span>

                                      </div>
                                    ))}
                                  </div>

                                </div>
                              )}

                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

        {/* PROFIL */}
        {activeTab === "profil" && (
          <div className="tab-content">
            <div className="tab-header">
              <div>
                <p className="tab-eyebrow">Compte</p>
                <h1 className="tab-title">Mon <span>profil</span></h1>
              </div>
              {!editMode && (
                <button className="btn-edit" onClick={() => setEditMode(true)}>
                  <FaEdit/> Modifier
                </button>
              )}
            </div>

            {saved && (
              <div className="alert alert--success">
                <FaCheck/> Profil mis à jour avec succès !
              </div>
            )}

            {!editMode ? (
              <div className="profil-view">
                <div className="profil-avatar-big">
                  {user?.prenom?.[0]}{user?.nom?.[0]}
                </div>
                <div className="profil-name-big">
                  {user?.prenom} {user?.nom}
                </div>
                <div className={`profil-niveau ${niveauColor(user?.niveau)}`}>
                  {user?.niveau || "Non défini"}
                </div>
                <div className="profil-since">
                </div>
                <div className="profil-grid">
                  {[
                    ["Email",  user?.email],
                    ["Âge",    user?.age ? `${user.age} ans` : "—"],
                    ["Poids",  user?.poids ? `${user.poids} kg` : "—"],
                    ["Taille", user?.taille ? `${user.taille} cm` : "—"],
                    ["IMC",    imc ?? "—"],
                    ["Niveau", user?.niveau || "—"],
                  ].map(([label, val]) => (
                    <div className="profil-field" key={label}>
                      <span className="profil-field-label">{label}</span>
                      <span className="profil-field-val">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <form className="profil-form" onSubmit={handleSave}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Nom</label>
                    <input className="form-input" value={editData.nom || ""}
                      onChange={(e) => setEditData({...editData, nom: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Prénom</label>
                    <input className="form-input" value={editData.prenom || ""}
                      onChange={(e) => setEditData({...editData, prenom: e.target.value})} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Âge</label>
                    <input className="form-input" type="number"
                      value={editData.age || ""}
                      onChange={(e) => setEditData({...editData, age: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Niveau</label>
                    <select className="form-input" value={editData.niveau || ""}
                      onChange={(e) => setEditData({...editData, niveau: e.target.value})}>
                      <option value="">Sélectionner</option>
                      <option value="Débutant">Débutant</option>
                      <option value="Intermédiaire">Intermédiaire</option>
                      <option value="Avancé">Avancé</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Poids (kg)</label>
                    <input className="form-input" type="number" step="0.1"
                      value={editData.poids || ""}
                      onChange={(e) => setEditData({...editData, poids: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Taille (cm)</label>
                    <input className="form-input" type="number"
                      value={editData.taille || ""}
                      onChange={(e) => setEditData({...editData, taille: e.target.value})} />
                  </div>
                </div>
                <div className="profil-form-actions">
                  <button type="button" className="btn-cancel"
                    onClick={() => setEditMode(false)}>Annuler</button>
                  <button type="submit" className="btn-form">Enregistrer</button>
                </div>
              </form>
            )}
          </div>
        )}
      </main>
    </div>
  );
}