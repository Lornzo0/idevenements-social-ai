// Étape 1 de la connexion : on envoie le gérant du compte sur la page officielle de Meta.
// Il y choisit le portefeuille IDévénements et le compte Instagram à partager.
import { META_APP_ID, META_CONFIG_ID, redirectUri, missingConfig } from "./_config.js";

export default function handler(req, res) {
  const missing = missingConfig();
  if (missing.length) {
    res.redirect(302, `/#erreur=${encodeURIComponent("Variables manquantes dans Vercel : " + missing.join(", "))}`);
    return;
  }
  const url = new URL("https://www.facebook.com/dialog/oauth");
  url.searchParams.set("client_id", META_APP_ID);
  url.searchParams.set("config_id", META_CONFIG_ID);
  url.searchParams.set("redirect_uri", redirectUri(req));
  url.searchParams.set("response_type", "code");
  url.searchParams.set("override_default_response_type", "true");
  res.redirect(302, url.toString());
}
