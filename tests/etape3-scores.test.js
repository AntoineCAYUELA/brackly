import { test } from 'node:test';
import assert from 'node:assert/strict';
import { creerGestionnaire } from '../lib/gestionnaire.js';
import { stockageMemoire } from '../lib/stockage.js';
import { discordFactice } from '../lib/discord.js';
import { matchDuJoueur, adversaire, STATUT } from '../lib/tournoi.js';
import { membre, commande, clic, formulaire, trouverBouton, estPrive, SALON } from './aide.js';

const orga = membre(1, { nom: 'Orga' });
const modo = membre(50, { nom: 'Modo', modo: true });

// Prépare un tournoi lancé avec n joueurs (ids 2..n+1), renvoie de quoi le piloter.
async function tournoiLance(n, options = {}) {
  const stockage = stockageMemoire();
  const discord = discordFactice();
  const traiter = creerGestionnaire({ stockage, discord });
  const r = await traiter(commande(orga, { nom: 'Coupe', ...options }));
  const insc = trouverBouton(r, 'S’inscrire');
  for (let i = 0; i < n; i++) await traiter(clic(membre(i + 2, { nom: `J${i + 2}` }), insc));
  const lance = await traiter(clic(orga, trouverBouton(r, 'Lancer'), 'arbre1'));
  const lireT = async () => JSON.parse(await stockage.lire(SALON));
  return { traiter, discord, lireT, idScore: trouverBouton(lance, 'Déclarer mon score'), idTrancher: trouverBouton(lance, 'Trancher') };
}

async function declarer(ctx, joueurId, moi, adv) {
  const ouvrir = await ctx.traiter(clic(membre(joueurId), ctx.idScore, 'arbre1'));
  if (ouvrir.type !== 9) return ouvrir;
  return ctx.traiter(formulaire(membre(joueurId), ouvrir.data.custom_id, { moi: String(moi), adv: String(adv) }, 'arbre1'));
}

test('score déclaré puis confirmé : ✅, l’arbre avance, l’adversaire est mentionné', async () => {
  const ctx = await tournoiLance(4);
  const t = await ctx.lireT();
  const m = t.tours[0][0];
  const decl = await declarer(ctx, Number(m.a), 2, 1);
  assert.equal(decl.type, 4);
  assert.notEqual(decl.data.flags, 64, 'message public');
  assert.match(decl.data.content, new RegExp(`<@${m.b}>`));
  assert.deepEqual(decl.data.allowed_mentions, { users: [m.b] });
  assert.equal(ctx.discord.appels.at(-1).messageId, 'arbre1', 'arbre mis à jour (📝)');
  assert.match(ctx.discord.appels.at(-1).contenu.embeds[0].fields[0].value, /📝/);

  const confirmer = trouverBouton(decl, 'Confirmer');
  assert.ok(estPrive(await ctx.traiter(clic(membre(Number(m.a)), confirmer))), 'le déclarant ne confirme pas lui-même');
  assert.ok(estPrive(await ctx.traiter(clic(membre(99), confirmer))), 'un spectateur ne confirme pas');
  const ok = await ctx.traiter(clic(membre(Number(m.b)), confirmer));
  assert.equal(ok.type, 7);
  assert.match(ok.data.content, /✅/);

  const apres = await ctx.lireT();
  assert.equal(apres.tours[0][0].statut, 'termine');
  assert.equal(apres.tours[1][0].a, m.a, 'le gagnant passe en finale');
  assert.match(ctx.discord.appels.at(-1).contenu.embeds[0].fields[0].value, /✅/);
});

test('contestation : litige, l’orga est mentionné, seul un modo tranche', async () => {
  const ctx = await tournoiLance(2);
  const m = (await ctx.lireT()).tours[0][0];
  const decl = await declarer(ctx, Number(m.a), 2, 0);
  const litige = await ctx.traiter(clic(membre(Number(m.b)), trouverBouton(decl, 'Contester')));
  assert.equal(litige.type, 4);
  assert.match(litige.data.content, /Litige/);
  assert.deepEqual(litige.data.allowed_mentions, { users: ['1'] });
  assert.equal((await ctx.lireT()).tours[0][0].statut, 'litige');

  // Le score contesté ne peut plus être confirmé.
  assert.ok(estPrive(await ctx.traiter(clic(membre(Number(m.b)), trouverBouton(decl, 'Confirmer')))));

  const victoireB = trouverBouton(litige, 'Victoire de J' + m.b);
  assert.ok(estPrive(await ctx.traiter(clic(membre(Number(m.a)), victoireB))), 'un joueur ne tranche pas');
  const fin = await ctx.traiter(clic(modo, victoireB));
  assert.equal(fin.type, 7);
  assert.match(fin.data.content, /remporte le tournoi/);
  assert.match(fin.data.content, /Tranché par Modo/);
  const t = await ctx.lireT();
  assert.equal(t.statut, STATUT.TERMINE);
  assert.equal(t.vainqueur, m.b);
  assert.equal(t.tours[0][0].scoreA, null, 'score contesté non retenu');
  assert.match(ctx.discord.appels.at(-1).contenu.embeds[0].description, /Vainqueur/);
  assert.equal(ctx.discord.appels.at(-1).contenu.components.length, 0);
});

test('adversaire silencieux : le modo débloque depuis le message de score', async () => {
  const ctx = await tournoiLance(2);
  const m = (await ctx.lireT()).tours[0][0];
  const decl = await declarer(ctx, Number(m.a), 1, 0);
  const arb = trouverBouton(decl, 'Trancher');
  assert.ok(estPrive(await ctx.traiter(clic(membre(Number(m.a)), arb))));
  const choix = await ctx.traiter(clic(modo, arb));
  assert.ok(estPrive(choix));
  await ctx.traiter(clic(modo, choix.data.components[0].components[0].custom_id));
  const t = await ctx.lireT();
  assert.equal(t.vainqueur, m.a);
  assert.equal(t.tours[0][0].scoreA === 1 || t.tours[0][0].scoreB === 1, true, 'score déclaré gardé car validé');
});

test('match jamais déclaré : le modo le choisit dans la liste « Trancher un match »', async () => {
  const ctx = await tournoiLance(4);
  assert.ok(estPrive(await ctx.traiter(clic(membre(2), ctx.idTrancher, 'arbre1'))));
  const liste = await ctx.traiter(clic(orga, ctx.idTrancher, 'arbre1'));
  const menu = liste.data.components[0].components[0];
  assert.equal(menu.type, 3);
  assert.equal(menu.options.length, 2);
  const select = clic(orga, menu.custom_id, 'eph');
  select.data.values = [menu.options[1].value];
  const boutons = await ctx.traiter(select);
  assert.equal(boutons.type, 7);
  await ctx.traiter(clic(orga, boutons.data.components[0].components[0].custom_id, 'eph'));
  assert.equal((await ctx.lireT()).tours[0][1].statut, 'termine');
});

test('BO3 : un score impossible est refusé, avec un exemple', async () => {
  const ctx = await tournoiLance(2, { format: 'BO3' });
  const m = (await ctx.lireT()).tours[0][0];
  for (const [a, b] of [[3, 1], [1, 1], [2, 2], ['x', 1]]) {
    const r = await declarer(ctx, Number(m.a), a, b);
    assert.ok(estPrive(r), `${a}-${b} devrait être refusé`);
  }
  assert.equal((await declarer(ctx, Number(m.a), 1, 2)).type, 4, '1–2 (défaite) est valide');
});

test('correction de son propre score : l’ancien bouton Confirmer ne marche plus', async () => {
  const ctx = await tournoiLance(2);
  const m = (await ctx.lireT()).tours[0][0];
  const v1 = await declarer(ctx, Number(m.a), 3, 0);
  const v2 = await declarer(ctx, Number(m.a), 2, 0);
  assert.ok(estPrive(await ctx.traiter(clic(membre(Number(m.b)), trouverBouton(v1, 'Confirmer')))));
  await ctx.traiter(clic(membre(Number(m.b)), trouverBouton(v2, 'Confirmer')));
  assert.equal((await ctx.lireT()).tours[0][0].scoreA, 2);
});

test('l’adversaire ne peut pas déclarer par-dessus : il doit confirmer ou contester', async () => {
  const ctx = await tournoiLance(2);
  const m = (await ctx.lireT()).tours[0][0];
  await declarer(ctx, Number(m.a), 2, 0);
  const r = await declarer(ctx, Number(m.b), 2, 0);
  assert.ok(estPrive(r));
  assert.match(r.data.content, /confirme ou conteste/);
});

test('un spectateur ou un joueur éliminé n’a pas de score à déclarer', async () => {
  const ctx = await tournoiLance(2);
  const spectateur = await ctx.traiter(clic(membre(99), ctx.idScore, 'arbre1'));
  assert.match(spectateur.data.content, /ne joues pas/);
});

for (const n of [2, 3, 5, 8, 13, 16]) {
  test(`tournoi complet de ${n} joueurs, du lancement au vainqueur`, async () => {
    const ctx = await tournoiLance(n);
    let tours = 0;
    for (;;) {
      const t = await ctx.lireT();
      if (t.statut === STATUT.TERMINE) {
        assert.ok(t.vainqueur);
        const finale = t.tours.at(-1)[0];
        assert.equal(finale.gagnant, t.vainqueur);
        // Chaque match joué a un gagnant, aucun match oublié.
        assert.ok(t.tours.flat().every((m) => m.statut === 'termine' || m.statut === 'exempt'));
        break;
      }
      const enCours = t.participants.map((id) => matchDuJoueur(t, id)).find((m) => m && m.statut === 'attente');
      assert.ok(enCours, 'il reste un match jouable');
      const decl = await declarer(ctx, Number(enCours.a), 1, 0);
      await ctx.traiter(clic(membre(Number(adversaire(enCours, enCours.a))), trouverBouton(decl, 'Confirmer')));
      assert.ok(++tours < 40, 'boucle infinie');
    }
  });
}

test('arbre supprimé du salon : le bot le reposte et retient le nouveau message', async () => {
  const stockage = stockageMemoire();
  const discord = discordFactice();
  discord.modifierMessage = async () => { throw new Error('Discord 404 : Unknown Message'); };
  const traiter = creerGestionnaire({ stockage, discord });
  const r = await traiter(commande(orga, { nom: 'Coupe' }));
  const insc = trouverBouton(r, 'S’inscrire');
  await traiter(clic(membre(2), insc));
  await traiter(clic(membre(3), insc));
  const lance = await traiter(clic(orga, trouverBouton(r, 'Lancer'), 'arbre1'));
  const ouvrir = await traiter(clic(membre(2), trouverBouton(lance, 'Déclarer'), 'arbre1'));
  await traiter(formulaire(membre(2), ouvrir.data.custom_id, { moi: '1', adv: '0' }));
  assert.equal(discord.appels.at(-1).type, 'envoyer');
  assert.equal(JSON.parse(await stockage.lire(SALON)).messageId, 'nouveau1');
});

test('E1 : le score déclaré se lit sans ambiguïté, gagnant nommé (joueur b déclare sa victoire)', async () => {
  const ctx = await tournoiLance(2);
  const m = (await ctx.lireT()).tours[0][0];
  const decl = await declarer(ctx, Number(m.b), 2, 0); // b : « 2 pour moi, 0 pour toi »
  const texte = decl.data.content;
  assert.ok(texte.includes(`victoire de **J${m.b}**`), texte);
  assert.ok(texte.includes(`J${m.a} 0–2 **J${m.b}**`), texte);
  assert.doesNotMatch(texte, /déclare \*\*0–2\*\*/);
  // Le même format dans le litige et dans le refus « déjà déclaré ».
  const litige = await ctx.traiter(clic(membre(Number(m.a)), trouverBouton(decl, 'Contester')));
  assert.ok(litige.data.content.includes(`victoire de **J${m.b}**`), litige.data.content);
});

test('E1 : refus « déjà déclaré » avec le gagnant nommé', async () => {
  const ctx = await tournoiLance(2);
  const m = (await ctx.lireT()).tours[0][0];
  await declarer(ctx, Number(m.b), 2, 1);
  const r = await ctx.traiter(clic(membre(Number(m.a)), ctx.idScore, 'arbre1'));
  assert.ok(r.data.content.includes(`victoire de **J${m.b}**`), r.data.content);
});
