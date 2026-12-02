// Les règles du tournoi, sans rien savoir de Discord : faciles à tester.
// Chaque fonction reçoit le tournoi et renvoie { tournoi } (modifié) ou { erreur } (message pour le joueur).

export const MAX_JOUEURS = 16; // offre gratuite promise sur le site
export const MIN_JOUEURS = 2;

export const STATUT = {
  INSCRIPTIONS: 'inscriptions',
  CHECKIN: 'checkin',
  EN_COURS: 'en_cours',
  TERMINE: 'termine',
  ANNULE: 'annule',
};

export function estActif(t) {
  return !!t && (t.statut === STATUT.INSCRIPTIONS || t.statut === STATUT.CHECKIN || t.statut === STATUT.EN_COURS);
}

export function creerTournoi({ id, salonId, serveurId, nom, jeu, format, orgaId, maintenant = Date.now() }) {
  return {
    id,
    salonId,
    serveurId,
    messageId: null,
    nom: nom.trim().slice(0, 80),
    jeu: jeu ? jeu.trim().slice(0, 40) : null,
    format: format || null,
    orgaId,
    statut: STATUT.INSCRIPTIONS,
    joueurs: [],
    presents: [],
    tours: [],
    vainqueur: null,
    creeLe: maintenant,
  };
}

const INSCRIPTIONS_FERMEES = 'Les inscriptions sont fermées : le tournoi a commencé.';
const inscriptionsOuvertes = (t) => t.statut === STATUT.INSCRIPTIONS || t.statut === STATUT.CHECKIN;

// Recliquer ne change rien : un double appui ne désinscrit jamais un joueur.
export function inscrire(t, joueur) {
  if (!inscriptionsOuvertes(t)) return { erreur: INSCRIPTIONS_FERMEES };
  if (t.joueurs.some((j) => j.id === joueur.id)) {
    return { erreur: 'Tu es déjà inscrit ✅ (pour te retirer : bouton « Se désinscrire »).' };
  }
  if (t.joueurs.length >= MAX_JOUEURS) {
    return { erreur: `Tournoi complet (${MAX_JOUEURS} joueurs maximum).` };
  }
  t.joueurs.push({ id: joueur.id, nom: joueur.nom });
  return { tournoi: t };
}

export function desinscrire(t, joueurId) {
  if (!inscriptionsOuvertes(t)) return { erreur: INSCRIPTIONS_FERMEES };
  if (!t.joueurs.some((j) => j.id === joueurId)) return { erreur: 'Tu n’es pas inscrit à ce tournoi.' };
  t.joueurs = t.joueurs.filter((j) => j.id !== joueurId);
  t.presents = t.presents.filter((id) => id !== joueurId);
  return { tournoi: t };
}

export function annuler(t) {
  if (!estActif(t)) return { erreur: 'Ce tournoi est déjà terminé ou annulé.' };
  t.statut = STATUT.ANNULE;
  return { tournoi: t };
}

export function ouvrirCheckin(t) {
  if (t.statut !== STATUT.INSCRIPTIONS) return { erreur: 'Le check-in est déjà ouvert ou le tournoi a commencé.' };
  t.statut = STATUT.CHECKIN;
  t.presents = [];
  return { tournoi: t };
}

export function marquerPresent(t, joueurId) {
  if (t.statut !== STATUT.CHECKIN) return { erreur: 'Le check-in n’est pas ouvert.' };
  if (!t.joueurs.some((j) => j.id === joueurId)) return { erreur: 'Inscris-toi d’abord avec le bouton « S’inscrire ».' };
  if (t.presents.includes(joueurId)) return { erreur: 'C’est noté, tu es déjà marqué présent ✅' };
  t.presents.push(joueurId);
  return { tournoi: t };
}

// Ordre classique des places dans un arbre : 1 contre 8, 4 contre 5, etc.
// Les exempts prennent les dernières places, donc ne se rencontrent jamais entre eux.
export function ordrePlaces(taille) {
  let ordre = [1];
  while (ordre.length < taille) {
    const m = ordre.length * 2;
    ordre = ordre.flatMap((p) => [p, m + 1 - p]);
  }
  return ordre;
}

export function melanger(liste, aleatoire = Math.random) {
  const copie = [...liste];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(aleatoire() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

const nouveauMatch = (tour, numero, a = null, b = null) => ({
  id: `${tour}-${numero}`,
  a,
  b,
  statut: 'attente', // attente | declare | litige | termine | exempt
  scoreA: null,
  scoreB: null,
  declarePar: null,
  gagnant: null,
});

export function lancer(t, aleatoire = Math.random) {
  if (t.statut !== STATUT.INSCRIPTIONS && t.statut !== STATUT.CHECKIN) return { erreur: 'Le tournoi a déjà été lancé.' };
  const participants = t.statut === STATUT.CHECKIN ? t.joueurs.filter((j) => t.presents.includes(j.id)) : t.joueurs;
  if (participants.length < MIN_JOUEURS) {
    const qui = t.statut === STATUT.CHECKIN ? 'joueurs présents (check-in)' : 'inscrits';
    return { erreur: `Il faut au moins ${MIN_JOUEURS} ${qui} pour lancer le tournoi (actuellement ${participants.length}).` };
  }
  const tires = melanger(participants.map((j) => j.id), aleatoire);
  let taille = 2;
  while (taille < tires.length) taille *= 2;
  const places = ordrePlaces(taille).map((p) => tires[p - 1] ?? null);

  t.participants = tires;
  t.tours = [];
  for (let nb = taille / 2, tour = 0; nb >= 1; nb /= 2, tour++) {
    t.tours.push(Array.from({ length: nb }, (_, i) => nouveauMatch(tour, i)));
  }
  t.tours[0].forEach((m, i) => {
    m.a = places[2 * i];
    m.b = places[2 * i + 1];
  });
  t.statut = STATUT.EN_COURS;
  for (const m of t.tours[0]) {
    if (m.a === null || m.b === null) {
      m.statut = 'exempt';
      m.gagnant = m.a ?? m.b;
      faireAvancer(t, m);
    }
  }
  return { tournoi: t };
}

export function trouverMatch(t, idMatch) {
  const [tour, numero] = String(idMatch).split('-').map(Number);
  return t.tours[tour]?.[numero] ?? null;
}

// Envoie le gagnant d'un match au tour suivant (ou le déclare vainqueur).
export function faireAvancer(t, m) {
  const [tour, numero] = m.id.split('-').map(Number);
  if (tour === t.tours.length - 1) {
    t.vainqueur = m.gagnant;
    t.statut = STATUT.TERMINE;
    return;
  }
  const suivant = t.tours[tour + 1][Math.floor(numero / 2)];
  if (numero % 2 === 0) suivant.a = m.gagnant;
  else suivant.b = m.gagnant;
}

export function nomDuTour(t, tour) {
  const nb = t.tours[tour].length;
  return { 1: 'Finale', 2: 'Demi-finales', 4: 'Quarts de finale', 8: 'Huitièmes de finale' }[nb] ?? `Tour ${tour + 1}`;
}

// --- Scores -------------------------------------------------------------

const MANCHES_GAGNANTES = { BO1: 1, BO3: 2, BO5: 3 };
const ENCORE_A_JOUER = ['attente', 'declare', 'litige'];

// Le match que ce joueur doit jouer maintenant (adversaire connu, pas encore terminé).
export function matchDuJoueur(t, joueurId) {
  for (const matchs of t.tours) {
    for (const m of matchs) {
      if ((m.a === joueurId || m.b === joueurId) && m.a && m.b && ENCORE_A_JOUER.includes(m.statut)) return m;
    }
  }
  return null;
}

export const adversaire = (m, joueurId) => (m.a === joueurId ? m.b : m.a);

export function lireScore(texte) {
  const s = String(texte ?? '').trim();
  if (!/^\d{1,2}$/.test(s)) return null;
  return Number(s);
}

export function validerScore(t, monScore, scoreAdverse) {
  if (monScore === null || scoreAdverse === null) return 'Écris seulement des nombres, par exemple 2 et 1.';
  if (monScore === scoreAdverse) return 'Pas d’égalité en élimination : il faut un gagnant.';
  const manches = MANCHES_GAGNANTES[t.format];
  if (manches && (Math.max(monScore, scoreAdverse) !== manches || Math.min(monScore, scoreAdverse) >= manches)) {
    return `En ${t.format}, le gagnant a ${manches} manche${manches > 1 ? 's' : ''} (ex. ${manches}–${manches - 1 || 0}).`;
  }
  return null;
}

export function declarerScore(t, idMatch, joueurId, monScore, scoreAdverse) {
  if (t.statut !== STATUT.EN_COURS) return { erreur: 'Le tournoi n’est pas en cours.' };
  const m = trouverMatch(t, idMatch);
  if (!m || (m.a !== joueurId && m.b !== joueurId)) return { erreur: 'Ce n’est pas ton match.' };
  if (m.statut === 'litige') return { erreur: 'Ce match est en litige : un modo va trancher.' };
  if (!ENCORE_A_JOUER.includes(m.statut)) return { erreur: 'Ce match est déjà terminé.' };
  if (m.statut === 'declare' && m.declarePar !== joueurId) {
    return { erreur: 'Ton adversaire a déjà déclaré un score : confirme ou conteste avec les boutons de son message.' };
  }
  const probleme = validerScore(t, monScore, scoreAdverse);
  if (probleme) return { erreur: probleme };
  const joueurEstA = m.a === joueurId;
  m.scoreA = joueurEstA ? monScore : scoreAdverse;
  m.scoreB = joueurEstA ? scoreAdverse : monScore;
  m.statut = 'declare';
  m.declarePar = joueurId;
  m.version = (m.version ?? 0) + 1; // une nouvelle déclaration rend les anciens boutons caducs
  return { tournoi: t, match: m };
}

function terminerMatch(t, m, gagnant) {
  m.gagnant = gagnant;
  m.statut = 'termine';
  faireAvancer(t, m);
}

export function confirmerScore(t, idMatch, version, joueurId) {
  const m = trouverMatch(t, idMatch);
  if (!m || t.statut !== STATUT.EN_COURS) return { erreur: 'Ce match n’est plus en cours.' };
  if (m.statut !== 'declare' || String(m.version) !== String(version)) return { erreur: 'Ce score n’est plus en attente de confirmation.' };
  if (joueurId === m.declarePar) return { erreur: 'C’est à ton adversaire de confirmer ton score.' };
  if (joueurId !== m.a && joueurId !== m.b) return { erreur: 'Seul l’adversaire peut confirmer ce score.' };
  terminerMatch(t, m, m.scoreA > m.scoreB ? m.a : m.b);
  return { tournoi: t, match: m };
}

export function contesterScore(t, idMatch, version, joueurId) {
  const m = trouverMatch(t, idMatch);
  if (!m || t.statut !== STATUT.EN_COURS) return { erreur: 'Ce match n’est plus en cours.' };
  if (m.statut !== 'declare' || String(m.version) !== String(version)) return { erreur: 'Ce score n’est plus en attente de confirmation.' };
  if (joueurId === m.declarePar) return { erreur: 'Tu peux corriger ton score avec « Déclarer mon score » sur le message du tournoi.' };
  if (joueurId !== m.a && joueurId !== m.b) return { erreur: 'Seul l’adversaire peut contester ce score.' };
  m.statut = 'litige';
  return { tournoi: t, match: m };
}

// Décision d'un modo (litige, adversaire silencieux, match jamais déclaré).
export function trancher(t, idMatch, cote) {
  const m = trouverMatch(t, idMatch);
  if (!m || t.statut !== STATUT.EN_COURS) return { erreur: 'Ce match n’est plus en cours.' };
  if (!m.a || !m.b || !ENCORE_A_JOUER.includes(m.statut)) return { erreur: 'Ce match est déjà terminé.' };
  const gagnant = cote === 'a' ? m.a : m.b;
  // Si le modo valide le score déclaré, on le garde ; sinon le score n'est pas connu.
  const valideLeScore = m.scoreA !== null && (m.scoreA > m.scoreB ? m.a : m.b) === gagnant;
  if (!valideLeScore) {
    m.scoreA = null;
    m.scoreB = null;
  }
  terminerMatch(t, m, gagnant);
  m.tranche = true;
  return { tournoi: t, match: m };
}

export function matchsATrancher(t) {
  return t.tours.flat().filter((m) => m.a && m.b && ENCORE_A_JOUER.includes(m.statut));
}
