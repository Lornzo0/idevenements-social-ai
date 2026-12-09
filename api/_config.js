// Réglages communs aux fonctions serveur.
// Les deux valeurs viennent de Meta for Developers :
// Cas d'utilisation Instagram > Configuration de l'API avec connexion Instagram
// > 3. Configurer la connexion professionnelle Instagram.
export const IG_APP_ID = process.env.IG_APP_ID;
export const IG_APP_SECRET = process.env.IG_APP_SECRET;

export const GRAPH = "https://graph.instagram.com/v24.0";

// Autorisations demandées : profil + médias, et statistiques (insights).
export const SCOPES = "instagram_business_basic,instagram_business_manage_insights";

// L'adresse de retour est construite à partir du site lui-même,
// sauf si REDIRECT_URI est fixée à la main dans Vercel.
export function redirectUri(req) {
  if (process.env.REDIRECT_URI) return process.env.REDIRECT_URI;
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  return `https://${host}/api/callback`;
}

export function missingConfig() {
  const missing = [];
  if (!IG_APP_ID) missing.push("IG_APP_ID");
  if (!IG_APP_SECRET) missing.push("IG_APP_SECRET");
  return missing;
}
