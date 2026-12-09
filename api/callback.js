// Étape 2 : Instagram revient ici avec un code. On l'échange contre un jeton
// longue durée (60 jours) puis on renvoie vers le tableau de bord.
import { IG_APP_ID, IG_APP_SECRET, GRAPH, redirectUri } from "./_config.js";

const back = (res, params) => res.redirect(302, "/#" + new URLSearchParams(params).toString());

export default async function handler(req, res) {
  const { code, error_description, error_reason } = req.query;
  if (!code) return back(res, { erreur: error_description || error_reason || "Connexion annulée." });

  try {
    // Code -> jeton courte durée (1 h)
    const form = new URLSearchParams({
      client_id: IG_APP_ID,
      client_secret: IG_APP_SECRET,
      grant_type: "authorization_code",
      redirect_uri: redirectUri(req),
      code: String(code).replace(/#_$/, ""),
    });
    const r1 = await fetch("https://api.instagram.com/oauth/access_token", { method: "POST", body: form });
    const short = await r1.json();
    if (!short.access_token) throw new Error(short.error_message || short.error?.message || "Échange du code refusé par Instagram.");

    // Jeton courte durée -> jeton longue durée (60 jours)
    const u = new URL(`${GRAPH.replace(/\/v[\d.]+$/, "")}/access_token`);
    u.searchParams.set("grant_type", "ig_exchange_token");
    u.searchParams.set("client_secret", IG_APP_SECRET);
    u.searchParams.set("access_token", short.access_token);
    const r2 = await fetch(u);
    const long = await r2.json();
    if (!long.access_token) throw new Error(long.error?.message || "Impossible d'obtenir le jeton longue durée.");

    back(res, { token: long.access_token, expire: Date.now() + (long.expires_in || 5184000) * 1000 });
  } catch (e) {
    back(res, { erreur: e.message });
  }
}
