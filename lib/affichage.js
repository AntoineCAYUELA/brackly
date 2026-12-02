// Transforme l'état du tournoi en message Discord (texte + boutons).
import { MAX_JOUEURS, STATUT, nomDuTour } from './tournoi.js';

const COULEUR = 0x5865f2;
const PIED = { text: 'Brackly, le bot de tournois Discord' };
const BOUTON = { PRINCIPAL: 1, SECONDAIRE: 2, SUCCES: 3, DANGER: 4 };

// Empêche un pseudo comme « **x** » de casser la mise en forme.
export function echapper(texte) {
  return String(texte).replace(/([\\*_~`|>#\-\[\]()])/g, '\\$1').slice(0, 64);
}

export function idBouton(t, action, ...args) {
  return ['b', t.id, action, ...args].join(':');
}

function bouton(t, libelle, action, style = BOUTON.SECONDAIRE, args = [], desactive = false) {
  return { type: 2, style, label: libelle, custom_id: idBouton(t, action, ...args), disabled: desactive };
}

const ligne = (...composants) => ({ type: 1, components: composants });

function enTete(t) {
  const infos = [t.jeu && `🎮 ${echapper(t.jeu)}`, t.format && `Matchs en ${t.format}`].filter(Boolean);
  return infos.join(' · ');
}

function listeInscrits(t) {
  if (t.joueurs.length === 0) return '*Personne pour l’instant. Clique sur « S’inscrire » !*';
  return t.joueurs
    .map((j, i) => {
      const present = t.statut === STATUT.CHECKIN ? (t.presents.includes(j.id) ? ' ✅' : ' ⏳') : '';
      return `${i + 1}. ${echapper(j.nom)}${present}`;
    })
    .join('\n');
}

export function nomJoueur(t, id) {
  if (!id) return '?';
  return echapper(t.joueurs.find((j) => j.id === id)?.nom ?? 'Joueur parti');
}

export function ligneMatch(t, m) {
  const A = nomJoueur(t, m.a);
  const B = nomJoueur(t, m.b);
  const g = (id) => (m.gagnant === id ? `**${nomJoueur(t, id)}**` : nomJoueur(t, id));
  switch (m.statut) {
    case 'exempt':
      return `➡️ ${nomJoueur(t, m.gagnant)} passe au tour suivant (exempt)`;
    case 'termine':
      if (m.scoreA === null) return `✅ ${g(m.a)} vs ${g(m.b)} · tranché par un modo`;
      return `✅ ${g(m.a)} ${m.scoreA}–${m.scoreB} ${g(m.b)}${m.tranche ? ' · validé par un modo' : ''}`;
    case 'declare':
      return `📝 ${A} ${m.scoreA}–${m.scoreB} ${B} · à confirmer`;
    case 'litige':
      return `⚠️ ${A} ${m.scoreA}–${m.scoreB} ${B} · contesté, un modo tranche`;
    default:
      return m.a && m.b ? `⏳ ${A} vs ${B}` : `· ${A} vs ${B}`;
  }
}

function champsArbre(t) {
  return t.tours.map((matchs, tour) => ({
    name: nomDuTour(t, tour),
    value: matchs.map((m) => ligneMatch(t, m)).join('\n').slice(0, 1024),
  }));
}

export function messageTournoi(t) {
  const embed = { title: `🏆 ${echapper(t.nom)}`, color: COULEUR, footer: PIED, fields: [] };
  const lignes = [];
  const entete = enTete(t);
  if (entete) lignes.push(entete);

  if (t.statut === STATUT.EN_COURS || (t.statut === STATUT.TERMINE && t.tours.length)) {
    if (t.statut === STATUT.TERMINE) {
      lignes.push(`🥇 **Vainqueur : ${nomJoueur(t, t.vainqueur)}** · bravo !`);
    } else {
      lignes.push('**Tournoi en cours.** Après ton match, clique sur « Déclarer mon score » : ton adversaire confirme.');
    }
    lignes.push('✅ confirmé · 📝 à confirmer · ⏳ à jouer · ⚠️ litige');
    embed.description = lignes.join('\n');
    embed.fields = champsArbre(t);
    const components = [];
    if (t.statut === STATUT.EN_COURS) {
      components.push(ligne(
        bouton(t, 'Déclarer mon score', 'score', BOUTON.PRINCIPAL),
        bouton(t, 'Trancher un match (modos)', 'trancher'),
        bouton(t, 'Annuler (orga)', 'annuler', BOUTON.DANGER),
      ));
    }
    return { embeds: [embed], components, allowed_mentions: { parse: [] } };
  }

  if (t.statut === STATUT.INSCRIPTIONS) {
    lignes.push('**Inscriptions ouvertes.** Un clic sur « S’inscrire » et c’est fait.');
  } else if (t.statut === STATUT.CHECKIN) {
    lignes.push(`**Check-in ouvert.** Inscrits : clique sur « Je suis là ». Seuls les présents (${t.presents.length}/${t.joueurs.length}) joueront.`);
  } else if (t.statut === STATUT.ANNULE) {
    lignes.push('❌ **Tournoi annulé par l’orga.**');
  }
  embed.description = lignes.join('\n');
  embed.fields.push({ name: `Inscrits (${t.joueurs.length}/${MAX_JOUEURS})`, value: listeInscrits(t) });

  const components = [];
  if (t.statut === STATUT.INSCRIPTIONS || t.statut === STATUT.CHECKIN) {
    const complet = t.joueurs.length >= MAX_JOUEURS;
    const joueurs = [
      bouton(t, complet ? `S’inscrire (complet ${MAX_JOUEURS}/${MAX_JOUEURS})` : 'S’inscrire', 'insc', BOUTON.PRINCIPAL),
      bouton(t, 'Se désinscrire', 'desinsc'),
    ];
    if (t.statut === STATUT.CHECKIN) joueurs.push(bouton(t, 'Je suis là', 'present', BOUTON.SUCCES));
    components.push(ligne(...joueurs));
    const orga = [];
    if (t.statut === STATUT.INSCRIPTIONS) orga.push(bouton(t, 'Ouvrir le check-in (orga)', 'checkin'));
    orga.push(bouton(t, 'Lancer le tournoi (orga)', 'lancer', BOUTON.SUCCES));
    orga.push(bouton(t, 'Annuler (orga)', 'annuler', BOUTON.DANGER));
    components.push(ligne(...orga));
  }
  return { embeds: [embed], components, allowed_mentions: { parse: [] } };
}
