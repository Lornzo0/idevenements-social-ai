// Étape 1 de la connexion : on envoie l'utilisateur sur la page officielle d'Instagram.
import { IG_APP_ID, SCOPES, redirectUri, missingConfig } from "./_config.js";

export default function handler(req, res) {
  const missing = missingConfig();
  if (missing.length) {
    res.redirect(302, `/#erreur=${encodeURIComponent("Variables manquantes dans Vercel : " + missing.join(", "))}`);
    return;
  }
  const url = new URL("https://www.instagram.com/oauth/authorize");
  url.searchParams.set("client_id", IG_APP_ID);
  url.searchParams.set("redirect_uri", redirectUri(req));
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", SCOPES);
  url.searchParams.set("force_reauth", "true");
  res.redirect(302, url.toString());
}
