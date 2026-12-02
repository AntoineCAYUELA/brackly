// La mémoire du bot : une fiche par salon (le tournoi actif de ce salon).
// Deux clics au même moment ne doivent pas s'écraser : on n'écrit la fiche
// que si elle n'a pas changé depuis qu'on l'a lue (sinon on relit et on recommence).

const DUREE_DE_VIE = 60 * 60 * 24 * 30; // une fiche est effacée 30 jours après le dernier clic
const PREFIXE = 'brackly:salon:';

// Script exécuté par Redis en une seule fois : « écris seulement si rien n'a bougé ».
const SCRIPT_ECRITURE = `
local actuel = redis.call('GET', KEYS[1])
if (actuel == false and ARGV[1] == '') or actuel == ARGV[1] then
  redis.call('SET', KEYS[1], ARGV[2], 'EX', ARGV[3])
  return 1
end
return 0`;

export function stockageUpstash() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('Base Upstash non configurée (KV_REST_API_URL / KV_REST_API_TOKEN).');
  let client;
  const obtenirClient = async () => {
    if (!client) {
      const { Redis } = await import('@upstash/redis');
      // automaticDeserialization:false : on garde le texte brut pour comparer avant d'écrire.
      client = new Redis({ url, token, automaticDeserialization: false });
    }
    return client;
  };
  return {
    async lire(cle) {
      return (await obtenirClient()).get(PREFIXE + cle);
    },
    async ecrireSiInchange(cle, ancien, nouveau) {
      const r = await (await obtenirClient()).eval(SCRIPT_ECRITURE, [PREFIXE + cle], [ancien ?? '', nouveau, String(DUREE_DE_VIE)]);
      return Number(r) === 1;
    },
  };
}

// Version en mémoire, pour les tests automatiques.
export function stockageMemoire() {
  const donnees = new Map();
  return {
    donnees,
    async lire(cle) {
      return donnees.has(cle) ? donnees.get(cle) : null;
    },
    async ecrireSiInchange(cle, ancien, nouveau) {
      const actuel = donnees.has(cle) ? donnees.get(cle) : null;
      if ((actuel ?? '') !== (ancien ?? '')) return false;
      donnees.set(cle, nouveau);
      return true;
    },
  };
}

// Lit la fiche d'un salon, applique une modification, et l'enregistre sans perdre un clic simultané.
// `modifier` reçoit le tournoi (ou null) et renvoie { tournoi, ...résultat } ; tournoi === undefined = ne rien écrire.
export async function modifierFiche(stockage, cle, modifier) {
  const debut = Date.now();
  // On a ~3 s pour répondre à Discord : on réessaie pendant 2 s au plus, avec une petite attente au hasard
  // pour que les clics simultanés ne se recroisent pas indéfiniment.
  for (let essai = 0; Date.now() - debut < 2000; essai++) {
    if (essai > 0) await new Promise((ok) => setTimeout(ok, 10 + Math.random() * Math.min(200, 20 * essai)));
    const brut = await stockage.lire(cle);
    const actuel = brut ? JSON.parse(brut) : null;
    const resultat = modifier(actuel ? structuredClone(actuel) : null);
    if (resultat.tournoi === undefined) return { ...resultat, tournoi: actuel };
    const ok = await stockage.ecrireSiInchange(cle, brut, JSON.stringify(resultat.tournoi));
    if (ok) return resultat;
  }
  return { erreur: 'Trop de clics en même temps, réessaie dans une seconde.', tournoi: null };
}
