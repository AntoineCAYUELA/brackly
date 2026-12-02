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

export function basculerInscription(t, joueur) {
  if (t.statut !== STATUT.INSCRIPTIONS && t.statut !== STATUT.CHECKIN) {
    return { erreur: 'Les inscriptions sont fermées : le tournoi a commencé.' };
  }
  const deja = t.joueurs.findIndex((j) => j.id === joueur.id);
  if (deja >= 0) {
    t.joueurs.splice(deja, 1);
    t.presents = t.presents.filter((id) => id !== joueur.id);
    return { tournoi: t, info: 'Tu es désinscrit.' };
  }
  if (t.joueurs.length >= MAX_JOUEURS) {
    return { erreur: `Tournoi complet (${MAX_JOUEURS} joueurs maximum).` };
  }
  t.joueurs.push({ id: joueur.id, nom: joueur.nom });
  return { tournoi: t, info: 'Tu es inscrit !' };
}

export function annuler(t) {
  if (!estActif(t)) return { erreur: 'Ce tournoi est déjà terminé ou annulé.' };
  t.statut = STATUT.ANNULE;
  return { tournoi: t };
}
