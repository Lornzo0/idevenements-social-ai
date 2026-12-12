// Étape 2 : Meta revient ici avec un code. On l'échange contre un jeton
// « utilisateur système » qui n'expire jamais, on retrouve le compte Instagram
// partagé et on enregistre le tout côté serveur, pour toute l'équipe.
import { META_APP_ID, META_APP_SECRET, GRAPH, redirectUri } from "./_config.js";
import { saveConnexion, storeReady } from "./_store.js";

const back = (res, params) => res.redirect(302, "/#" + new URLSearchParams(params).toString());

async function get(path, params) {
  const u = new URL(`${GRAPH}/${path}`);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  const j = await (await fetch(u)).json();
  if (j.error) throw new Error(j.error.message);
  return j;
}

export default async function handler(req, res) {
  const { code, error_description, error_reason } = req.query;
  if (!code) return back(res, { erreur: error_description || error_reason || "Connexion annulée." });
  if (!storeReady()) return back(res, { erreur: "La mémoire serveur (Upstash) n'est pas encore branchée dans Vercel." });

  try {
    const tok = await get("oauth/access_token", {
      client_id: META_APP_ID,
      client_secret: META_APP_SECRET,
      redirect_uri: redirectUri(req),
      code: String(code),
    });
    const token = tok.access_token;

    const accounts = await get("me/assigned_instagram_accounts", { access_token: token });
    const igId = accounts.data?.[0]?.id;
    if (!igId) throw new Error("Aucun compte Instagram partagé. Pendant la connexion, coche bien le compte @idevenements.");

    const ig = await get(igId, { fields: "username", access_token: token });

    await saveConnexion({ token, igId, username: ig.username || null, connectedAt: Date.now() });
    back(res, { connecte: ig.username || "1" });
  } catch (e) {
    back(res, { erreur: e.message });
  }
}
