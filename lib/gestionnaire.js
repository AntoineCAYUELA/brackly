// Reçoit une interaction Discord (commande, clic, formulaire) et renvoie la réponse à afficher.
import { randomUUID } from 'node:crypto';
import { modifierFiche } from './stockage.js';
import {
  creerTournoi, inscrire, desinscrire, annuler, estActif, ouvrirCheckin, marquerPresent, lancer,
  matchDuJoueur, adversaire, lireScore, declarerScore, confirmerScore, contesterScore, trancher,
  matchsATrancher, trouverMatch, nomDuTour, STATUT,
} from './tournoi.js';
import { messageTournoi, nomJoueur, idBouton, echapper } from './affichage.js';

export const TYPE = { PING: 1, COMMANDE: 2, COMPOSANT: 3, FORMULAIRE: 5 };
export const REPONSE = { PONG: 1, MESSAGE: 4, MAJ_DIFFEREE: 6, MAJ_MESSAGE: 7, FORMULAIRE: 9 };
const EPHEMERE = 64; // message visible seulement par la personne qui a cliqué
const PERMISSION_GERER_SERVEUR = 0x20n;
const BOUTON = { PRINCIPAL: 1, SECONDAIRE: 2, SUCCES: 3, DANGER: 4 };

export const prive = (contenu, extra = {}) => ({
  type: REPONSE.MESSAGE,
  data: { content: contenu, flags: EPHEMERE, allowed_mentions: { parse: [] }, ...extra },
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
const ligne = (...c) => ({ type: 1, components: c });
const bouton = (t, label, style, action, ...args) => ({ type: 2, style, label: label.slice(0, 80), custom_id: idBouton(t, action, ...args) });
const mention = (id) => `<@${id}>`;

function boutonsVictoire(t, m) {
  return ligne(
    bouton(t, `Victoire de ${nomJoueur(t, m.a).replace(/\\/g, '')}`, BOUTON.SUCCES, 'win', m.id, 'a'),
    bouton(t, `Victoire de ${nomJoueur(t, m.b).replace(/\\/g, '')}`, BOUTON.SUCCES, 'win', m.id, 'b'),
  );
}

// Score lisible quel que soit le déclarant : chaque nom à côté de son chiffre, gagnant en gras et nommé.
export function scoreDeclare(t, m) {
  const gagnant = m.scoreA > m.scoreB ? m.a : m.b;
  const nom = (id) => (id === gagnant ? `**${nomJoueur(t, id)}**` : nomJoueur(t, id));
  return `${nom(m.a)} ${m.scoreA}–${m.scoreB} ${nom(m.b)} → victoire de **${nomJoueur(t, gagnant)}**`;
}

const lieu = (t, m) => `${echapper(t.nom)} · ${nomDuTour(t, Number(m.id.split('-')[0]))}`;

function resultat(t, m) {
  const g = nomJoueur(t, m.gagnant);
  const p = nomJoueur(t, adversaire(m, m.gagnant));
  const score = m.scoreA === null ? '' : ` ${Math.max(m.scoreA, m.scoreB)}–${Math.min(m.scoreA, m.scoreB)}`;
  let texte = `✅ **${g}** bat ${p}${score} (${lieu(t, m)}).`;
  if (t.statut === STATUT.TERMINE) texte += `\n🏆 **${g} remporte le tournoi « ${echapper(t.nom)} » !**`;
  return texte;
}

export function creerGestionnaire({ stockage, discord = null, aleatoire = Math.random, maintenant = Date.now } = {}) {
  const salonDe = (i) => i.channel_id || i.channel?.id;

  // Met à jour le message de l'arbre quand le clic a eu lieu ailleurs (message de score, litige…).
  async function rafraichirArbre(t) {
    if (!discord || !t?.messageId) return;
    try {
      await discord.modifierMessage(t.salonId, t.messageId, messageTournoi(t));
    } catch (erreur) {
      console.error('Mise à jour de l’arbre impossible, je le reposte :', erreur.message);
      try {
        const nouveau = await discord.envoyerMessage(t.salonId, messageTournoi(t));
        await modifierFiche(stockage, t.salonId, (f) => (f && f.id === t.id ? ((f.messageId = nouveau.id), { tournoi: f }) : {}));
      } catch (erreur2) {
        console.error('Impossible de reposter l’arbre :', erreur2.message);
      }
    }
  }

  async function commandeTournoi(interaction) {
    if (!interaction.guild_id) return prive('Brackly fonctionne dans un serveur, pas en message privé.');
    const options = Object.fromEntries((interaction.data.options || []).map((o) => [o.name, o.value]));
    const nom = String(options.nom || '').trim();
    if (!nom) return prive('Donne un nom à ton tournoi, par exemple `/tournoi nom:Coupe du vendredi`.');
    const salonId = salonDe(interaction);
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

  // Applique une action au tournoi du salon, en vérifiant que le bouton est bien celui du tournoi actuel.
  async function surTournoi(interaction, idTournoi, { orga = false, principal = false }, faire) {
    let probleme = null;
    const r = await modifierFiche(stockage, salonDe(interaction), (t) => {
      if (!t || t.id !== idTournoi) return { erreur: 'Ce message concerne un ancien tournoi.' };
      if (orga && !estOrga(t, interaction)) return { erreur: RESERVE_ORGA };
      if (principal && interaction.message?.id && t.messageId !== interaction.message.id) {
        t.messageId = interaction.message.id; // on retient où est affiché l'arbre
      }
      const res = faire(t);
      if (res.erreur) probleme = res.erreur;
      return res;
    });
    return { ...r, erreur: r.erreur || probleme };
  }

  const majPrincipal = (r) => (r.erreur ? prive(r.erreur) : { type: REPONSE.MAJ_MESSAGE, data: messageTournoi(r.tournoi) });

  const uid = (i) => i.member.user.id;

  const CLICS = {
    insc: (i, id) => surTournoi(i, id, { principal: true }, (t) => inscrire(t, { id: uid(i), nom: nomAffiche(i) })).then(majPrincipal),
    desinsc: (i, id) => surTournoi(i, id, { principal: true }, (t) => desinscrire(t, uid(i))).then(majPrincipal),
    present: (i, id) => surTournoi(i, id, { principal: true }, (t) => marquerPresent(t, uid(i))).then(majPrincipal),
    checkin: (i, id) => surTournoi(i, id, { orga: true, principal: true }, (t) => ouvrirCheckin(t)).then(majPrincipal),
    lancer: (i, id) => surTournoi(i, id, { orga: true, principal: true }, (t) => lancer(t, aleatoire)).then(majPrincipal),
    annuler: (i, id) => surTournoi(i, id, { orga: true, principal: true }, (t) => annuler(t)).then(majPrincipal),

    // « Déclarer mon score » : ouvre la petite fenêtre de saisie.
    async score(i, id) {
      const r = await surTournoi(i, id, { principal: true }, (t) => {
        if (t.statut !== STATUT.EN_COURS) return { erreur: 'Le tournoi n’est pas en cours.' };
        const m = matchDuJoueur(t, uid(i));
        if (!m) {
          const joue = t.tours.flat().some((x) => x.a === uid(i) || x.b === uid(i));
          return { erreur: joue ? 'Tu n’as pas de match à jouer pour l’instant : attends que ton adversaire soit connu (ou tu as été éliminé).' : 'Tu ne joues pas dans ce tournoi.' };
        }
        if (m.statut === 'litige') return { erreur: 'Ton match est en litige : un modo va trancher.' };
        if (m.statut === 'declare' && m.declarePar !== uid(i)) {
          return { erreur: `${nomJoueur(t, m.declarePar)} a déjà déclaré : ${scoreDeclare(t, m)}. Utilise les boutons de son message : confirme ou conteste.` };
        }
        return { tournoi: t, match: m };
      });
      if (r.erreur) return prive(r.erreur);
      const t = r.tournoi;
      const m = r.match;
      const adv = nomJoueur(t, adversaire(m, uid(i))).replace(/\\/g, '');
      const champ = (custom_id, label) => ligne({ type: 4, custom_id, style: 1, label: label.slice(0, 45), min_length: 1, max_length: 2, required: true, placeholder: 'ex. 2' });
      return {
        type: REPONSE.FORMULAIRE,
        data: {
          custom_id: idBouton(t, 'fscore', m.id),
          title: `Score contre ${adv}`.slice(0, 45),
          components: [champ('moi', 'Ton score'), champ('adv', `Score de ${adv}`)],
        },
      };
    },

    // L'adversaire confirme : le match est terminé, l'arbre avance.
    async conf(i, id, idMatch, version) {
      const r = await surTournoi(i, id, {}, (t) => confirmerScore(t, idMatch, version, uid(i)));
      if (r.erreur) return prive(r.erreur);
      await rafraichirArbre(r.tournoi);
      return { type: REPONSE.MAJ_MESSAGE, data: { content: resultat(r.tournoi, r.match), components: [], allowed_mentions: { parse: [] } } };
    },

    // L'adversaire conteste : litige, l'orga est prévenu.
    async cont(i, id, idMatch, version) {
      const r = await surTournoi(i, id, {}, (t) => contesterScore(t, idMatch, version, uid(i)));
      if (r.erreur) return prive(r.erreur);
      const t = r.tournoi;
      const m = r.match;
      await rafraichirArbre(t);
      return {
        type: REPONSE.MESSAGE,
        data: {
          content: `⚠️ **Litige** (${lieu(t, m)}) : ${nomJoueur(t, m.declarePar)} déclare : ${scoreDeclare(t, m)}. ${nomJoueur(t, uid(i))} conteste.\n${mention(t.orgaId)}, à toi ou à un modo de trancher :`,
          components: [boutonsVictoire(t, m)],
          allowed_mentions: { users: [t.orgaId] },
        },
      };
    },

    // Un modo débloque le match d'un message de score (adversaire qui ne répond pas).
    async arb(i, id, idMatch) {
      const r = await surTournoi(i, id, { orga: true }, (t) => {
        const m = trouverMatch(t, idMatch);
        if (!m || !matchsATrancher(t).includes(m)) return { erreur: 'Ce match est déjà terminé.' };
        return { tournoi: undefined, match: m };
      });
      if (r.erreur) return prive(r.erreur);
      return prive(`Qui a gagné ${nomJoueur(r.tournoi, r.match.a)} vs ${nomJoueur(r.tournoi, r.match.b)} ?`, { components: [boutonsVictoire(r.tournoi, r.match)] });
    },

    // « Trancher un match (modos) » sur l'arbre : liste des matchs en cours.
    async trancher(i, id) {
      const r = await surTournoi(i, id, { orga: true, principal: true }, () => ({ tournoi: undefined }));
      if (r.erreur) return prive(r.erreur);
      const t = r.tournoi;
      const matchs = matchsATrancher(t);
      if (!matchs.length) return prive('Aucun match à trancher pour l’instant.');
      const etat = { attente: 'à jouer', declare: 'score à confirmer', litige: 'LITIGE' };
      return prive('Choisis le match à trancher :', {
        components: [ligne({
          type: 3,
          custom_id: idBouton(t, 'choix'),
          placeholder: 'Match à trancher',
          options: matchs.slice(0, 25).map((m) => ({
            value: m.id,
            label: `${nomJoueur(t, m.a)} vs ${nomJoueur(t, m.b)}`.replace(/\\/g, '').slice(0, 100),
            description: `${nomDuTour(t, Number(m.id.split('-')[0]))} · ${etat[m.statut]}`,
          })),
        })],
      });
    },

    async choix(i, id) {
      const idMatch = i.data.values?.[0];
      const r = await surTournoi(i, id, { orga: true }, (t) => {
        const m = trouverMatch(t, idMatch);
        if (!m || !matchsATrancher(t).includes(m)) return { erreur: 'Ce match est déjà terminé.' };
        return { tournoi: undefined, match: m };
      });
      if (r.erreur) return prive(r.erreur);
      return {
        type: REPONSE.MAJ_MESSAGE,
        data: { content: `Qui a gagné ${nomJoueur(r.tournoi, r.match.a)} vs ${nomJoueur(r.tournoi, r.match.b)} ?`, components: [boutonsVictoire(r.tournoi, r.match)] },
      };
    },

    // Décision du modo.
    async win(i, id, idMatch, cote) {
      const r = await surTournoi(i, id, { orga: true }, (t) => trancher(t, idMatch, cote));
      if (r.erreur) return prive(r.erreur);
      await rafraichirArbre(r.tournoi);
      const texte = `${resultat(r.tournoi, r.match)}\n*Tranché par ${echapper(nomAffiche(i))}.*`;
      return { type: REPONSE.MAJ_MESSAGE, data: { content: texte, components: [], allowed_mentions: { parse: [] } } };
    },
  };

  async function clic(interaction) {
    const [prefixe, idTournoi, action, ...args] = String(interaction.data.custom_id || '').split(':');
    const faire = prefixe === 'b' && Object.hasOwn(CLICS, action) ? CLICS[action] : null;
    if (!faire) return prive('Bouton inconnu.');
    return faire(interaction, idTournoi, ...args);
  }

  // Envoi de la fenêtre de score.
  async function formulaire(interaction) {
    const [prefixe, idTournoi, action, idMatch] = String(interaction.data.custom_id || '').split(':');
    if (prefixe !== 'b' || action !== 'fscore') return prive('Formulaire inconnu.');
    const valeurs = Object.fromEntries(
      (interaction.data.components || []).flatMap((l) => l.components || [l.component]).filter(Boolean).map((c) => [c.custom_id, c.value]),
    );
    const r = await surTournoi(interaction, idTournoi, {}, (t) =>
      declarerScore(t, idMatch, uid(interaction), lireScore(valeurs.moi), lireScore(valeurs.adv)));
    if (r.erreur) return prive(r.erreur);
    const t = r.tournoi;
    const m = r.match;
    const adv = adversaire(m, uid(interaction));
    await rafraichirArbre(t);
    return {
      type: REPONSE.MESSAGE,
      data: {
        content: `${mention(adv)} : ${nomJoueur(t, uid(interaction))} déclare (${lieu(t, m)}) :
${scoreDeclare(t, m)}.\nLe score ne compte que si tu confirmes :`,
        components: [ligne(
          bouton(t, 'Confirmer', BOUTON.SUCCES, 'conf', m.id, m.version),
          bouton(t, 'Contester', BOUTON.DANGER, 'cont', m.id, m.version),
          bouton(t, 'Trancher (modos)', BOUTON.SECONDAIRE, 'arb', m.id),
        )],
        allowed_mentions: { users: [adv] },
      },
    };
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
      case TYPE.FORMULAIRE:
        return formulaire(interaction);
      default:
        return prive('Action inconnue.');
    }
  };
}
