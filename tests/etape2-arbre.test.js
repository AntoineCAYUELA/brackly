import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerGestionnaire } from '../lib/gestionnaire.js';
import { stockageMemoire } from '../lib/stockage.js';
import { creerTournoi, basculerInscription, lancer, ordrePlaces, STATUT } from '../lib/tournoi.js';
import { membre, commande, clic, trouverBouton, estPrive } from './aide.js';

const orga = membre(1, { nom: 'Orga' });

function tournoiAvec(n, aleatoire = Math.random) {
  const t = creerTournoi({ id: 't', salonId: 's', serveurId: 'g', nom: 'T', orgaId: '1' });
  for (let i = 0; i < n; i++) basculerInscription(t, { id: `j${i}`, nom: `J${i}` });
  return lancer(t, aleatoire).tournoi;
}

test('ordre des places : 1 contre 8, 4 contre 5…', () => {
  assert.deepEqual(ordrePlaces(4), [1, 4, 2, 3]);
  assert.deepEqual(ordrePlaces(8), [1, 8, 4, 5, 2, 7, 3, 6]);
});

for (const n of [2, 3, 5, 6, 7, 8, 9, 11, 12, 15, 16]) {
  test(`arbre de ${n} joueurs : bonne taille, chacun une fois, exempts jamais face à face`, () => {
    const t = tournoiAvec(n);
    let taille = 2;
    while (taille < n) taille *= 2;
    assert.equal(t.tours[0].length, taille / 2);
    assert.equal(t.tours.at(-1).length, 1);
    const places = t.tours[0].flatMap((m) => [m.a, m.b]).filter(Boolean);
    assert.equal(places.length, n);
    assert.equal(new Set(places).size, n);
    const exempts = t.tours[0].filter((m) => m.statut === 'exempt');
    assert.equal(exempts.length, taille - n);
    for (const m of t.tours[0]) assert.ok(m.a || m.b, 'un match vide (exempt contre exempt)');
    // Chaque exempt est déjà placé au tour 2.
    if (t.tours.length > 1) {
      const tour2 = t.tours[1].flatMap((m) => [m.a, m.b]);
      for (const m of exempts) assert.ok(tour2.includes(m.gagnant));
    }
    assert.equal(t.statut, STATUT.EN_COURS);
  });
}

test('le tirage au sort change l’arbre (pas l’ordre d’inscription)', () => {
  const ordres = new Set();
  for (let i = 0; i < 20; i++) ordres.add(tournoiAvec(8).tours[0].map((m) => m.a + m.b).join());
  assert.ok(ordres.size > 1);
});

test('lancer sans check-in : tous les inscrits jouent, arbre affiché avec ⏳', async () => {
  const traiter = creerGestionnaire({ stockage: stockageMemoire() });
  const r = await traiter(commande(orga, { nom: 'Test' }));
  const insc = trouverBouton(r, 'S’inscrire');
  for (const [id, nom] of [[2, 'Kira'], [3, 'Nox'], [4, 'Vega']]) await traiter(clic(membre(id, { nom }), insc));

  const refus = await traiter(clic(membre(2), trouverBouton(r, 'Lancer')));
  assert.ok(estPrive(refus), 'un joueur ne peut pas lancer');

  const lance = await traiter(clic(orga, trouverBouton(r, 'Lancer')));
  assert.equal(lance.type, 7);
  const e = lance.data.embeds[0];
  assert.deepEqual(e.fields.map((f) => f.name), ['Demi-finales', 'Finale']);
  assert.match(e.fields[0].value, /⏳/);
  assert.match(e.fields[0].value, /exempt/);
  assert.ok(trouverBouton(lance, 'Déclarer mon score'));
  assert.ok(trouverBouton(lance, 'Trancher'));
});

test('check-in : seuls les présents jouent, un non-inscrit ne peut pas pointer', async () => {
  const stockage = stockageMemoire();
  const traiter = creerGestionnaire({ stockage });
  const r = await traiter(commande(orga, { nom: 'Test' }));
  const insc = trouverBouton(r, 'S’inscrire');
  for (const id of [2, 3, 4, 5]) await traiter(clic(membre(id), insc));

  const ouvert = await traiter(clic(orga, trouverBouton(r, 'Ouvrir le check-in')));
  assert.match(ouvert.data.embeds[0].description, /Check-in ouvert/);
  const present = trouverBouton(ouvert, 'Je suis là');

  assert.ok(estPrive(await traiter(clic(membre(9), present))));
  await traiter(clic(membre(2), present));
  const r3 = await traiter(clic(membre(3), present));
  assert.match(r3.data.embeds[0].description, /2\/4/);
  assert.ok(estPrive(await traiter(clic(membre(3), present))), 'double pointage signalé');

  await traiter(clic(orga, trouverBouton(r, 'Lancer')));
  const t = JSON.parse(await stockage.lire('200'));
  const joueurs = t.tours[0].flatMap((m) => [m.a, m.b]).filter(Boolean).sort();
  assert.deepEqual(joueurs, ['2', '3']);
  assert.equal(t.tours.length, 1, '2 présents = une finale directe');
});

test('lancer avec moins de 2 joueurs est refusé avec une explication', async () => {
  const traiter = creerGestionnaire({ stockage: stockageMemoire() });
  const r = await traiter(commande(orga, { nom: 'Test' }));
  await traiter(clic(membre(2), trouverBouton(r, 'S’inscrire')));
  const refus = await traiter(clic(orga, trouverBouton(r, 'Lancer')));
  assert.ok(estPrive(refus));
  assert.match(refus.data.content, /au moins 2/);
});

test('les inscriptions ferment au lancement', async () => {
  const traiter = creerGestionnaire({ stockage: stockageMemoire() });
  const r = await traiter(commande(orga, { nom: 'Test' }));
  const insc = trouverBouton(r, 'S’inscrire');
  await traiter(clic(membre(2), insc));
  await traiter(clic(membre(3), insc));
  await traiter(clic(orga, trouverBouton(r, 'Lancer')));
  const tard = await traiter(clic(membre(4), insc));
  assert.ok(estPrive(tard));
  assert.match(tard.data.content, /fermées/);
});
