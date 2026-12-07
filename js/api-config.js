/* ============================================================
   js/api-config.js — Configuration publique de l'API Laravel (/api/v1)
   Laissez baseUrl vide ("") pour utiliser le mode hybride Supabase/local,
   ou renseignez l'URL de production (ex: "https://api.compta-guide.bj/api/v1").
   Aucun secret ne doit jamais figurer dans ce fichier.
   ============================================================ */

window.PUBLIC_API_CONFIG = {
  baseUrl: "https://compta-guide-production.up.railway.app/api/v1",
  timeoutMs: 6000
};
