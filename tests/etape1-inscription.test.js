import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerRoute } from '../api/discord.js';
import { creerGestionnaire } from '../lib/gestionnaire.js';
import { stockageMemoire } from '../lib/stockage.js';
import { verifierSignature } from '../lib/signature.js';
import { clesDeTest, membre, commande, clic, trouverBouton, estPrive } from './aide.js';

const orga = membre(1, { nom: 'Orga' });

function nouveauBot() {
  const stockage = stockageMemoire();
  return { stockage, traiter: creerGestionnaire({ stockage }) };
}

test('signature : acceptée si Discord a signé, refusée sinon', () => {
  const cles = clesDeTest();
  const corps = '{"type":1}';
  const { signature, horodatage } = cles.signer(corps);
  assert.equal(verifierSignature(corps, signature, horodatage, cles.clePublique), true);
  assert.equal(verifierSignature(corps + ' ', signature, horodatage, cles.clePublique), false);
  assert.equal(verifierSignature(corps, signature, horodatage, clesDeTest().clePublique), false);
  assert.equal(verifierSignature(corps, 'abc', horodatage, cles.clePublique), false);
  assert.equal(verifierSignature(corps, null, null, cles.clePublique), false);
});

test('adresse /api/discord : 401 sans signature, répond au PING de Discord', async () => {
  const cles = clesDeTest();
  const { traiter } = nouveauBot();
  const POST = creerRoute({ clePublique: () => cles.clePublique, obtenirTraitement: () => traiter });
  const corps = '{"type":1}';

  const refus = await POST(new Request('http://x/api/discord', { method: 'POST', body: corps }));
  assert.equal(refus.status, 401);

  const { signature, horodatage } = cles.signer(corps);
  const ok = await POST(new Request('http://x/api/discord', {
    method: 'POST',
    body: corps,
    headers: { 'x-signature-ed25519': signature, 'x-signature-timestamp': horodatage },
  }));
  assert.equal(ok.status, 200);
  assert.deepEqual(await ok.json(), { type: 1 });
});

test('/tournoi crée le message avec le bouton d’inscription', async () => {
  const { traiter } = nouveauBot();
  const r = await traiter(commande(orga, { nom: 'Coupe du vendredi', jeu: 'Rocket League', format: 'BO3' }));
  assert.equal(r.type, 4);
  const embed = r.data.embeds[0];
  assert.match(embed.title, /Coupe du vendredi/);
  assert.match(embed.description, /Rocket League/);
  assert.equal(embed.fields[0].name, 'Inscrits (0/16)');
  assert.ok(trouverBouton(r, 'S’inscrire'));
});

test('inscription en un clic, désinscription avec son propre bouton', async () => {
  const { traiter } = nouveauBot();
  const r = await traiter(commande(orga, { nom: 'Test' }));
  const insc = trouverBouton(r, 'S’inscrire');

  const r1 = await traiter(clic(membre(2, { nom: 'Kira' }), insc));
  assert.equal(r1.type, 7);
  assert.equal(r1.data.embeds[0].fields[0].name, 'Inscrits (1/16)');
  assert.match(r1.data.embeds[0].fields[0].value, /Kira/);

  const r2 = await traiter(clic(membre(2, { nom: 'Kira' }), trouverBouton(r, 'Se désinscrire')));
  assert.equal(r2.data.embeds[0].fields[0].name, 'Inscrits (0/16)');
});

test('plafond de 16 joueurs : le 17e est refusé', async () => {
  const { traiter } = nouveauBot();
  const insc = trouverBouton(await traiter(commande(orga, { nom: 'Test' })), 'S’inscrire');
  for (let i = 10; i < 26; i++) await traiter(clic(membre(i), insc));
  const refus = await traiter(clic(membre(99), insc));
  assert.ok(estPrive(refus));
  assert.match(refus.data.content, /complet/i);
});

test('16 clics au même moment : aucune inscription perdue', async () => {
  const { traiter, stockage } = nouveauBot();
  const insc = trouverBouton(await traiter(commande(orga, { nom: 'Test' })), 'S’inscrire');
  // Le stockage en mémoire « ralentit » pour que les lectures se croisent vraiment.
  const lire = stockage.lire;
  stockage.lire = async (c) => { const v = await lire(c); await new Promise((ok) => setTimeout(ok, Math.random() * 5)); return v; };
  await Promise.all(Array.from({ length: 16 }, (_, i) => traiter(clic(membre(100 + i), insc))));
  const t = JSON.parse(await lire('200'));
  assert.equal(t.joueurs.length, 16);
});

test('un seul tournoi actif par salon, un autre salon reste libre', async () => {
  const { traiter } = nouveauBot();
  await traiter(commande(orga, { nom: 'Premier' }));
  const refus = await traiter(commande(orga, { nom: 'Second' }));
  assert.ok(estPrive(refus));
  assert.match(refus.data.content, /déjà en cours/);
  const ailleurs = await traiter(commande(orga, { nom: 'Second' }, '201'));
  assert.equal(ailleurs.type, 4);
  assert.notEqual(ailleurs.data.flags, 64);
});

test('Annuler : réservé à l’orga ou aux modos, puis le salon est libéré', async () => {
  const { traiter } = nouveauBot();
  const r = await traiter(commande(orga, { nom: 'Test' }));
  const annuler = trouverBouton(r, 'Annuler');

  const refus = await traiter(clic(membre(5), annuler));
  assert.ok(estPrive(refus));
  assert.match(refus.data.content, /Réservé/);

  const ok = await traiter(clic(membre(6, { modo: true }), annuler));
  assert.equal(ok.type, 7);
  assert.match(ok.data.embeds[0].description, /annulé/);
  assert.equal(ok.data.components.length, 0);

  const nouveau = await traiter(commande(orga, { nom: 'Revanche' }));
  assert.equal(nouveau.type, 4);
  assert.notEqual(nouveau.data.flags, 64);
});

test('un bouton d’un ancien tournoi ne touche pas au nouveau', async () => {
  const { traiter } = nouveauBot();
  const ancien = await traiter(commande(orga, { nom: 'Ancien' }));
  await traiter(clic(orga, trouverBouton(ancien, 'Annuler')));
  await traiter(commande(orga, { nom: 'Nouveau' }));
  const r = await traiter(clic(membre(3), trouverBouton(ancien, 'S’inscrire')));
  assert.ok(estPrive(r));
  assert.match(r.data.content, /ancien tournoi/);
});

test('un pseudo avec de la mise en forme ne casse pas le message', async () => {
  const { traiter } = nouveauBot();
  const insc = trouverBouton(await traiter(commande(orga, { nom: 'Test' })), 'S’inscrire');
  const r = await traiter(clic(membre(2, { nom: '**Gros** _pseudo_' }), insc));
  assert.match(r.data.embeds[0].fields[0].value, /\\\*\\\*Gros\\\*\\\* \\_pseudo\\_/);
});

test('E1 : double clic ou clics simultanés sur S’inscrire : toujours inscrit, une seule fois', async () => {
  const { traiter, stockage } = nouveauBot();
  const r = await traiter(commande(orga, { nom: 'Test' }));
  const insc = trouverBouton(r, 'S’inscrire');
  await Promise.all([traiter(clic(membre(2), insc)), traiter(clic(membre(2), insc))]);
  const deuxieme = await traiter(clic(membre(2), insc));
  assert.ok(estPrive(deuxieme));
  assert.match(deuxieme.data.content, /déjà inscrit/);
  const t = JSON.parse(await stockage.lire('200'));
  assert.deepEqual(t.joueurs.map((j) => j.id), ['2']);
});

test('E1 : Se désinscrire est un bouton à part, et prévient si on n’était pas inscrit', async () => {
  const { traiter } = nouveauBot();
  const r = await traiter(commande(orga, { nom: 'Test' }));
  const desinsc = trouverBouton(r, 'Se désinscrire');
  assert.ok(estPrive(await traiter(clic(membre(2), desinsc))));
  await traiter(clic(membre(2), trouverBouton(r, 'S’inscrire')));
  const retire = await traiter(clic(membre(2), desinsc));
  assert.equal(retire.type, 7);
  assert.equal(retire.data.embeds[0].fields[0].name, 'Inscrits (0/16)');
});

test('E1 : pendant le check-in, un présent qui reclique sur S’inscrire reste inscrit et présent', async () => {
  const { traiter, stockage } = nouveauBot();
  const r = await traiter(commande(orga, { nom: 'Test' }));
  const insc = trouverBouton(r, 'S’inscrire');
  await traiter(clic(membre(2), insc));
  const ouvert = await traiter(clic(orga, trouverBouton(r, 'Ouvrir le check-in')));
  await traiter(clic(membre(2), trouverBouton(ouvert, 'Je suis là')));
  await traiter(clic(membre(2), insc));
  const t = JSON.parse(await stockage.lire('200'));
  assert.deepEqual(t.joueurs.map((j) => j.id), ['2']);
  assert.deepEqual(t.presents, ['2']);
});
