/**
 * Service API pour communiquer avec le backend Django
 * Routes : /api/detection/upload/, /api/detection/status/
 */

const API_BASE = 'http://127.0.0.1:8000/detection';

/**
 * Upload des images + demande de détection
 * @param {File[]} images - Tableau de fichiers image (1-5 max)
 * @param {Object} options - { niveau, duree, id_user }
 */
export async function uploadAndDetect(images, options = {}) {
  const formData = new FormData();
  
  // Ajoute les images
  images.forEach((image) => {
    formData.append('images', image);
  });
  
  // Ajoute les options
  if (options.niveau) formData.append('niveau', options.niveau);
  if (options.duree) formData.append('duree', options.duree);
  if (options.id_user) formData.append('id_user', options.id_user);
  
  const response = await fetch(`${API_BASE}/upload/`, {
    method: 'POST',
    body: formData,
    // Pas de Content-Type ! Le navigateur le met automatiquement avec boundary
  });
  
  if (!response.ok) {
    try {
      const data = await response.json();
      console.error('Erreur serveur:', data);
      throw new Error(data.message || data.error || `Erreur HTTP ${response.status}`);
    } catch (parseErr) {
      if (parseErr instanceof SyntaxError) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }
      throw parseErr;
    }
  }
  
  return response.json();
}

/**
 * Vérifie le statut de Roboflow
 */
export async function checkStatus() {
  const response = await fetch(`${API_BASE}/status/`);
  
  if (!response.ok) {
    const text = await response.text();
    console.error('Réponse status (non-JSON):', text);
    throw new Error(text || `Erreur HTTP ${response.status}`);
  }
  
  return response.json();
}

/**
 * Récupère les exercices pour un équipement
 * @param {string} labelYolo -
 */
export async function getExercicesByEquipement(labelYolo) {
  const response = await fetch(`${API_BASE}/exercices/${labelYolo}/`);
  
  if (!response.ok) {
    const text = await response.text();
    console.error('Réponse exercices (non-JSON):', text);
    throw new Error(text || `Erreur HTTP ${response.status}`);
  }
  
  return response.json();
}