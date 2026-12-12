// Réglages communs aux fonctions serveur.
// Méthode « Unified login » (Facebook Login for Business + configuration),
// la seule que Meta propose aux nouvelles apps depuis fin 2026.
// Valeurs à mettre dans Vercel :
//   META_APP_ID      : Paramètres de l'app > Général > ID de l'app
//   META_APP_SECRET  : Paramètres de l'app > Général > Clé secrète
//   META_CONFIG_ID   : Facebook Login for Business > Configurations > ID de la configuration
export const META_APP_ID = process.env.META_APP_ID;
export const META_APP_SECRET = process.env.META_APP_SECRET;
export const META_CONFIG_ID = process.env.META_CONFIG_ID;

export const GRAPH = "https://graph.facebook.com/v24.0";

// L'adresse de retour est construite à partir du site lui-même,
// sauf si REDIRECT_URI est fixée à la main dans Vercel.
export function redirectUri(req) {
  if (process.env.REDIRECT_URI) return process.env.REDIRECT_URI;
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  return `https://${host}/api/callback`;
}

export function missingConfig() {
  return ["META_APP_ID", "META_APP_SECRET", "META_CONFIG_ID"].filter((k) => !process.env[k]);
}
