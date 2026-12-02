// Reçoit une interaction Discord (commande, clic, formulaire) et renvoie la réponse à afficher.
import { randomUUID } from 'node:crypto';
import { modifierFiche } from './stockage.js';
import { creerTournoi, basculerInscription, annuler, estActif, ouvrirCheckin, marquerPresent, lancer } from './tournoi.js';
import { messageTournoi } from './affichage.js';

export const TYPE = { PING: 1, COMMANDE: 2, COMPOSANT: 3, FORMULAIRE: 5 };
export const REPONSE = { PONG: 1, MESSAGE: 4, MAJ_DIFFEREE: 6, MAJ_MESSAGE: 7, FORMULAIRE: 9 };
const EPHEMERE = 64; // message visible seulement par la personne qui a cliqué
const PERMISSION_GERER_SERVEUR = 0x20n;

export const prive = (contenu) => ({
  type: REPONSE.MESSAGE,
  data: { content: contenu, flags: EPHEMERE, allowed_mentions: { parse: [] } },
});

export function nomAffiche(interaction) {
  const m = interaction.member || {};
  const u = m.user || interaction.user || {};
  return m.nick || u.global_name || u.username || 'Joueur';
}

export function estOrga(t, interaction) {
  const id = interaction.member?.user?.id;
  if (id && id === t.orgaId) return true;
  try {
    return (BigInt(interaction.member?.permissions ?? '0') & PERMISSION_GERER_SERVEUR) !== 0n;
  } catch {
    return false;
  }
}

const RESERVE_ORGA = 'Réservé à l’orga du tournoi et aux modos (permission « Gérer le serveur »).';

export function creerGestionnaire({ stockage, aleatoire = Math.random, maintenant = Date.now } = {}) {
  async function commandeTournoi(interaction) {
    if (!interaction.guild_id) return prive('Brackly fonctionne dans un serveur, pas en message privé.');
    const options = Object.fromEntries((interaction.data.options || []).map((o) => [o.name, o.value]));
    const nom = String(options.nom || '').trim();
    if (!nom) return prive('Donne un nom à ton tournoi, par exemple `/tournoi nom:Coupe du vendredi`.');
    const salonId = interaction.channel_id || interaction.channel?.id;
    const r = await modifierFiche(stockage, salonId, (actuel) => {
      if (estActif(actuel)) {
        return { erreur: `Un tournoi est déjà en cours dans ce salon (« ${actuel.nom} »). Termine-le, annule-le, ou crée le nouveau dans un autre salon.` };
      }
      return {
        tournoi: creerTournoi({
          id: randomUUID().slice(0, 8),
          salonId,
          serveurId: interaction.guild_id,
          nom,
          jeu: options.jeu,
          format: options.format,
          orgaId: interaction.member.user.id,
          maintenant: maintenant(),
        }),
      };
    });
    if (r.erreur) return prive(r.erreur);
    return { type: REPONSE.MESSAGE, data: messageTournoi(r.tournoi) };
  }

  // Actions des boutons du message principal du tournoi.
  const ACTIONS_PRINCIPALES = {
    insc: { orga: false, faire: (t, i) => basculerInscription(t, { id: i.member.user.id, nom: nomAffiche(i) }) },
    annuler: { orga: true, faire: (t) => annuler(t) },
    checkin: { orga: true, faire: (t) => ouvrirCheckin(t) },
    present: { orga: false, faire: (t, i) => marquerPresent(t, i.member.user.id) },
    lancer: { orga: true, faire: (t) => lancer(t, aleatoire) },
  };

  async function clic(interaction) {
    const [prefixe, idTournoi, action, ...args] = String(interaction.data.custom_id || '').split(':');
    if (prefixe !== 'b') return prive('Bouton inconnu.');
    const salonId = interaction.channel_id || interaction.channel?.id;
    const def = ACTIONS_PRINCIPALES[action];
    if (!def) return prive('Ce bouton n’est pas encore disponible.');

    let refuse = null;
    const r = await modifierFiche(stockage, salonId, (t) => {
      if (!t || t.id !== idTournoi) return { erreur: 'Ce message concerne un ancien tournoi.' };
      if (def.orga && !estOrga(t, interaction)) return { erreur: RESERVE_ORGA };
      if (!t.messageId && interaction.message?.id) t.messageId = interaction.message.id;
      const res = def.faire(t, interaction, args);
      if (res.erreur) refuse = res.erreur;
      return res;
    });
    if (r.erreur || refuse) return prive(r.erreur || refuse);
    return { type: REPONSE.MAJ_MESSAGE, data: messageTournoi(r.tournoi) };
  }

  return async function traiter(interaction) {
    switch (interaction.type) {
      case TYPE.PING:
        return { type: REPONSE.PONG };
      case TYPE.COMMANDE:
        if (interaction.data?.name === 'tournoi') return commandeTournoi(interaction);
        return prive('Commande inconnue.');
      case TYPE.COMPOSANT:
        return clic(interaction);
      default:
        return prive('Action inconnue.');
    }
  };
}
