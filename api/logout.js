// Oublie la connexion Instagram (pour changer de compte ou repartir de zéro).
import { clearConnexion, storeReady } from "./_store.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ erreur: "Méthode non autorisée." });
  if (storeReady()) await clearConnexion();
  res.status(200).json({ ok: true });
}
