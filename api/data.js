// Récupère tout ce dont le tableau de bord a besoin, en un seul appel :
// profil, derniers posts/Reels avec leurs stats, stats du compte, audience.
// La connexion Instagram est lue dans la mémoire serveur.
import { GRAPH } from "./_config.js";
import { getConnexion, saveConnexion, storeReady } from "./_store.js";

async function ig(path, params, token) {
  const u = new URL(GRAPH + path);
  for (const [k, v] of Object.entries(params || {})) u.searchParams.set(k, v);
  u.searchParams.set("access_token", token);
  const r = await fetch(u);
  const j = await r.json();
  if (j.error) {
    const err = new Error(j.error.message);
    err.code = j.error.code;
    throw err;
  }
  return j;
}

// Ne fait jamais planter le tout si une statistique n'est pas disponible
const safe = (p) => p.catch((e) => ({ __erreur: e.message }));

async function mediaInsights(m, token) {
  // Un seul appel, et un repli si un type de média refuse une métrique
  const tries = ["reach,saved,shares,views,total_interactions", "reach,saved,total_interactions", "reach"];
  for (const metric of tries) {
    try {
      const j = await ig(`/${m.id}/insights`, { metric }, token);
      const out = {};
      for (const d of j.data || []) out[d.name] = d.values?.[0]?.value ?? d.total_value?.value ?? 0;
      return out;
    } catch (e) {
      if (e.code === 190) throw e; // jeton invalide : inutile d'insister
    }
  }
  return {};
}

async function demographics(breakdown, token) {
  const j = await ig("/me/insights", {
    metric: "follower_demographics",
    period: "lifetime",
    metric_type: "total_value",
    breakdown,
  }, token);
  const results = j.data?.[0]?.total_value?.breakdowns?.[0]?.results || [];
  return results
    .map((r) => ({ label: r.dimension_values.join(" "), value: r.value }))
    .sort((a, b) => b.value - a.value);
}

async function accountTotals(token) {
  const until = Math.floor(Date.now() / 1000);
  const since = until - 28 * 86400;
  const j = await ig("/me/insights", {
    metric: "reach,views,accounts_engaged,total_interactions,profile_links_taps",
    period: "day",
    metric_type: "total_value",
    since,
    until,
  }, token);
  const out = {};
  for (const d of j.data || []) out[d.name] = d.total_value?.value ?? 0;
  return out;
}

async function onlineFollowers(token) {
  const j = await ig("/me/insights", { metric: "online_followers", period: "lifetime" }, token);
  const vals = j.data?.[0]?.values || [];
  const last = vals[vals.length - 1]?.value || {};
  return last; // { "0": n, "1": n, ... "23": n } heure par heure (heure du Pacifique)
}

export default async function handler(req, res) {
  if (!storeReady()) return res.status(503).json({ erreur: "La mémoire serveur (Upstash) n'est pas encore branchée dans Vercel.", pasConnecte: true });
  const cx = await getConnexion();
  if (!cx?.token) return res.status(401).json({ pasConnecte: true });
  let token = cx.token;

  try {
    // Rafraîchit le jeton s'il a plus de 7 jours (il redevient valable 60 jours)
    if (Date.now() - (cx.refreshed || 0) > 7 * 86400000) {
      const u = new URL("https://graph.instagram.com/refresh_access_token");
      u.searchParams.set("grant_type", "ig_refresh_token");
      u.searchParams.set("access_token", token);
      const r = await (await fetch(u)).json();
      if (r.access_token) {
        token = r.access_token;
        await saveConnexion({ ...cx, token, expire: Date.now() + r.expires_in * 1000, refreshed: Date.now() });
      }
    }

    const profile = await ig("/me", {
      fields: "user_id,username,name,biography,profile_picture_url,followers_count,follows_count,media_count",
    }, token);

    const list = await ig("/me/media", {
      fields: "id,caption,media_type,media_product_type,timestamp,permalink,thumbnail_url,media_url,like_count,comments_count",
      limit: 40,
    }, token);
    const media = list.data || [];

    // Stats de chaque post, 8 à la fois pour aller vite sans dépasser les limites
    for (let i = 0; i < media.length; i += 8) {
      const chunk = media.slice(i, i + 8);
      const res8 = await Promise.all(chunk.map((m) => mediaInsights(m, token)));
      chunk.forEach((m, k) => (m.insights = res8[k]));
    }

    const [age, gender, city, totals, online] = await Promise.all([
      safe(demographics("age", token)),
      safe(demographics("gender", token)),
      safe(demographics("city", token)),
      safe(accountTotals(token)),
      safe(onlineFollowers(token)),
    ]);

    res.status(200).json({ profile, media, audience: { age, gender, city, online }, totals, connectedAt: cx.connectedAt, fetchedAt: Date.now() });
  } catch (e) {
    res.status(e.code === 190 ? 401 : 500).json({ erreur: e.message, code: e.code, pasConnecte: e.code === 190 });
  }
}
