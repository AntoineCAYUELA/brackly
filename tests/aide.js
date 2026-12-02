// Outils pour simuler Discord dans les tests.
import { generateKeyPairSync, sign } from 'node:crypto';

export function clesDeTest() {
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  const brute = publicKey.export({ format: 'der', type: 'spki' }).subarray(-32).toString('hex');
  return {
    clePublique: brute,
    signer(corps, horodatage = String(Math.floor(Date.now() / 1000))) {
      return { signature: sign(null, Buffer.from(horodatage + corps), privateKey).toString('hex'), horodatage };
    },
  };
}

export const SERVEUR = '100';
export const SALON = '200';

export function membre(id, { nom = `Joueur${id}`, modo = false } = {}) {
  return { user: { id: String(id), username: nom.toLowerCase(), global_name: nom }, nick: null, permissions: modo ? '32' : '0' };
}

export function commande(auteur, options = {}, salon = SALON) {
  return {
    type: 2,
    guild_id: SERVEUR,
    channel_id: salon,
    member: auteur,
    data: { name: 'tournoi', options: Object.entries(options).map(([name, value]) => ({ name, value })) },
  };
}

export function clic(auteur, customId, messageId = 'msg1', salon = SALON) {
  return { type: 3, guild_id: SERVEUR, channel_id: salon, member: auteur, message: { id: messageId }, data: { custom_id: customId } };
}

export function formulaire(auteur, customId, valeurs, messageId = 'msg1', salon = SALON) {
  return {
    type: 5,
    guild_id: SERVEUR,
    channel_id: salon,
    member: auteur,
    message: { id: messageId },
    data: {
      custom_id: customId,
      components: Object.entries(valeurs).map(([id, value]) => ({ type: 1, components: [{ type: 4, custom_id: id, value }] })),
    },
  };
}

// Retrouve l'identifiant d'un bouton par son libellé dans une réponse.
export function trouverBouton(reponse, debutLibelle) {
  for (const l of reponse.data.components || []) {
    for (const b of l.components) if (b.label?.startsWith(debutLibelle)) return b.custom_id;
  }
  throw new Error(`Bouton « ${debutLibelle} » introuvable`);
}

export const estPrive = (r) => r.type === 4 && r.data.flags === 64;
