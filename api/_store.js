// Petite mémoire côté serveur (Upstash Redis, gratuit, branché depuis Vercel > Storage).
// Elle garde la connexion Instagram : le gérant du compte se connecte une fois,
// tout le monde voit ensuite les stats, sur n'importe quel appareil.
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const KEY = "idevenements:instagram";

export const storeReady = () => Boolean(URL_ && TOKEN);

async function cmd(args) {
  const r = await fetch(URL_, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  const j = await r.json();
  if (j.error) throw new Error("Mémoire serveur : " + j.error);
  return j.result;
}

export async function getConnexion() {
  const v = await cmd(["GET", KEY]);
  return v ? JSON.parse(v) : null;
}

export async function saveConnexion(data) {
  await cmd(["SET", KEY, JSON.stringify(data)]);
}

export async function clearConnexion() {
  await cmd(["DEL", KEY]);
}
