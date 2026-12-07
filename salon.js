// Brackly : chaque fonctionnalité se dessine en lignes, prend forme, puis redevient des lignes.
// Les messages et les boutons sont ceux du vrai bot (lib/affichage.js et lib/gestionnaire.js).
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // Version simple pour tout le monde : les étapes l'une sous l'autre, sans 3D ni dessin animé (fluide partout).
  const calme = true;
  const salon = $('.salon'), cale = $('.salon__cale'), toile = $('.salon__lignes');
  const pas = $$('.pas'), reperes = $$('.reperes button'), annonce = $('.salon__annonce');
  const monde = window.brackly;
  const OR = '#ffb547', TRAIT = '#cdd9ff', VERT = '#5fe39a';
  const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ================= Discord ================= */
  const icone = (n) => `<svg class="ic" aria-hidden="true"><use href="#ic-${n}"/></svg>`;
  const av = (n) => `<svg class="av" aria-hidden="true"><use href="#av-${n}"/></svg>`;
  const b = (t) => `<b>${t}</b>`;
  const insecable = (t) => t.replace(/« /g, '«\u00a0').replace(/ ([»:!?])/g, '\u00a0$1');
  const bouton = (texte, style = '', action = '') => (action
    ? `<button type="button" class="db ${style}" data-a="${action}"><span>${texte}</span></button>`
    : `<span class="db ${style}" aria-hidden="true"><span>${texte}</span></span>`);
  const rangee = (...l) => `<div class="rangee">${l.join('')}</div>`;

  document.body.insertAdjacentHTML('afterbegin', `<svg class="planche" aria-hidden="true">
    <defs>
      <linearGradient id="g1" x2="0" y2="1"><stop stop-color="#ff8a5c"/><stop offset="1" stop-color="#c2255c"/></linearGradient>
      <linearGradient id="g2" x2="0" y2="1"><stop stop-color="#1b2a6b"/><stop offset="1" stop-color="#5b6ee0"/></linearGradient>
      <linearGradient id="g3" x2="1" y2="1"><stop stop-color="#7b3ff2"/><stop offset="1" stop-color="#e05bb5"/></linearGradient>
      <linearGradient id="g4" x2="0" y2="1"><stop stop-color="#7ee0d2"/><stop offset="1" stop-color="#1f8a8f"/></linearGradient>
      <linearGradient id="g5" x2="0" y2="1"><stop stop-color="#ffd27a"/><stop offset="1" stop-color="#f0743e"/></linearGradient>
    </defs>
    <symbol id="av-Kira" viewBox="0 0 40 40"><path fill="url(#g1)" d="M0 0h40v40H0z"/><path fill="#ffe9da" d="M8 9l8 6h8l8-6 1 14-13 12L7 23z"/><path fill="#e8552f" d="M8 9l8 6h8l8-6 1 14-8-1-5 9-5-9-8 1z"/><circle cx="14.500" cy="20" r="1.700" fill="#2a0d18"/><circle cx="25.500" cy="20" r="1.700" fill="#2a0d18"/><path d="M18 30h4l-2 2.500z" fill="#2a0d18"/></symbol>
    <symbol id="av-Nox" viewBox="0 0 40 40"><path fill="url(#g2)" d="M0 0h40v40H0z"/><circle cx="24" cy="15" r="8" fill="#fff3c9"/><circle cx="20.500" cy="13" r="7" fill="#2a3a86"/><path d="M0 31l9-8 7 6 9-9 15 13v7H0z" fill="#0e1746"/><g fill="#fff"><circle cx="8" cy="9" r="1"/><circle cx="33" cy="7" r=".8"/><circle cx="12" cy="17" r=".7"/></g></symbol>
    <symbol id="av-Vega" viewBox="0 0 40 40"><path fill="url(#g3)" d="M0 0h40v40H0z"/><circle cx="20" cy="20" r="9" fill="#ffe0f4"/><path d="M12 24a9 9 0 0 0 16 0z" fill="#f3a8d8"/><ellipse cx="20" cy="20.500" rx="16" ry="4" fill="none" stroke="#fff" stroke-width="2" transform="rotate(-18 20 20)"/><path d="M11.500 17a9 9 0 0 1 17 0z" fill="#ffe0f4"/></symbol>
    <symbol id="av-Toi" viewBox="0 0 40 40"><path fill="url(#g4)" d="M0 0h40v40H0z"/><path fill="#16343c" d="M9 12l6 4h10l6-4v13a11 10 0 0 1-22 0z"/><path fill="#9ff5e6" d="M13.500 22q2.500-3.500 5 0-2.500 2.500-5 0zM21.500 22q2.500-3.500 5 0-2.500 2.500-5 0z"/><path d="M18.500 27h3L20 28.800z" fill="#ff9fb0"/></symbol>
    <symbol id="av-Sora" viewBox="0 0 40 40"><path fill="url(#g5)" d="M0 0h40v40H0z"/><circle cx="20" cy="20" r="8" fill="#fff4d6"/><path d="M0 24q5-3 10 0t10 0 10 0 10 0v16H0z" fill="#b63a52"/><path d="M0 30q5-3 10 0t10 0 10 0 10 0v10H0z" fill="#7a2350"/></symbol>
    <symbol id="av-Brackly" viewBox="0 0 64 64"><path fill="#0e1016" d="M0 0h64v64H0z"/><path d="M15 20h15v24H15M30 32h19" fill="none" stroke="#ffb547" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></symbol>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <symbol id="ic-diese" viewBox="0 0 24 24"><path d="M9.500 4l-2 16M16.500 4l-2 16M5 9h15M4 15h15"/></symbol>
      <symbol id="ic-voix" viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/></symbol>
      <symbol id="ic-cloche" viewBox="0 0 24 24"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 1.500h-15zM10 21h4"/></symbol>
      <symbol id="ic-gens" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.500"/><path d="M2.500 19c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14c2.500.7 3.700 2.500 3.700 5"/></symbol>
      <symbol id="ic-loupe" viewBox="0 0 24 24"><circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5"/></symbol>
      <symbol id="ic-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
      <symbol id="ic-rire" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 14q4 4.500 8 0M9 9.500v.1M15 9.500v.1"/></symbol>
      <symbol id="ic-micro" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/></symbol>
      <symbol id="ic-casque" viewBox="0 0 24 24"><path d="M4 18v-6a8 8 0 0 1 16 0v6M4 14h3v6H5a1 1 0 0 1-1-1zM20 14h-3v6h2a1 1 0 0 0 1-1z"/></symbol>
      <symbol id="ic-retour" viewBox="0 0 24 24"><path d="M14 6l-6 6 6 6"/></symbol>
      <symbol id="ic-bas" viewBox="0 0 24 24"><path d="M6 9.500l6 6 6-6"/></symbol>
    </g></svg>`);

  const message = (qui, heure, corps, { app = qui === 'Brackly', cmd = '', cls = '' } = {}) => insecable(`<article class="msg ${cls}">
    ${cmd ? `<p class="msg__cmd">${av(cmd)}<b>${cmd}</b> a utilisé <i>/tournoi</i></p>` : ''}
    ${av(qui)}<div class="msg__corps"><p class="msg__tete"><b>${qui}</b>${app ? '<i>APP</i>' : ''}<time>${heure}</time></p>${corps}</div></article>`);

  const ecrire = (salonVide) => `<div class="saisie">${icone('plus')}<span>${salonVide}</span>${icone('rire')}</div>`;

  // L'épaisseur de l'appareil : des tranches empilées derrière l'écran.
  const tranches = Array.from({ length: 9 }, (_, k) => `<i class="tranche" style="--k:${k + 1}"></i>`).join('');
  function ordinateur(contenu) {
    const canal = (n, cls = '', plus = '') => `<p class="canal ${cls}">${icone('diese')}<span>${n}</span>${plus}</p>`;
    return `<div class="appareil appareil--pc">${tranches}<i class="cou"></i><i class="socle"></i><div class="app pc">
      <div class="pc__rail" aria-hidden="true"><span class="srv srv--on">${av('Brackly')}</span><hr><span class="srv">${av('Sora')}</span><span class="srv">${av('Nox')}</span><span class="srv">${av('Vega')}</span><span class="srv srv--plus">${icone('plus')}</span></div>
      <div class="pc__canaux" aria-hidden="true">
        <p class="pc__serveur">Ton serveur ${icone('bas')}</p>
        <p class="canal__groupe">Salons textuels</p>${canal('général', 'lu')}${canal('annonces')}${canal('tournois', 'on')}${canal('clips', 'lu', '<em>2</em>')}${canal('entraide')}
        <p class="canal__groupe">Salons vocaux</p><p class="canal">${icone('voix')}<span>Vocal</span></p><p class="canal__voix">${av('Kira')}Kira</p><p class="canal__voix">${av('Nox')}Nox</p>
        <div class="pc__moi"><span class="enligne">${av('Toi')}</span><p><b>Toi</b>En ligne</p>${icone('micro')}${icone('casque')}</div>
      </div>
      <div class="chat"><div class="chat__tete" aria-hidden="true">${icone('diese')}<b>tournois</b><span></span>${icone('cloche')}${icone('gens')}${icone('loupe')}</div>
        <div class="fil">${contenu}</div>${ecrire('Envoyer un message dans #tournois')}</div>
    </div></div>`;
  }
  const telephone = (contenu, heure, cls = '') => `<div class="appareil appareil--tel ${cls}">${tranches}<div class="app tel"><div class="chat">
      <div class="tel__barre" aria-hidden="true"><span>${heure}</span><i></i><span class="tel__pile"></span></div>
      <div class="chat__tete" aria-hidden="true">${icone('retour')}${icone('diese')}<b>tournois</b><span></span>${icone('loupe')}</div>
      <div class="fil">${contenu}</div>${ecrire('Message #tournois')}<div class="tel__trait" aria-hidden="true"></div></div></div></div>`;

  const embed = (titre, lignes, champs) => insecable(`<h4>${titre}</h4>${lignes.map((l) => `<p>${l}</p>`).join('')}${champs.map(([n, v]) => `<p class="embed__champ"><b>${n}</b>${v.map((x) => `<span>${x}</span>`).join('')}</p>`).join('')}<small>Brackly, le bot de tournois Discord</small>`);
  const COUPE = '🏆 Coupe du vendredi', JEU = '🎮 Rocket League · Matchs en BO3';
  const neuf = (t) => `<span class="neuf">${t}</span>`;

  // Étape 1 : inscriptions
  const vueInscription = (toi, n) => embed(COUPE, [JEU, `${b('Inscriptions ouvertes.')} Un clic sur « S’inscrire » et c’est fait.`],
    [[`Inscrits (${toi ? 4 : 3}/16)`, ['1. Kira', '2. Nox', '3. Vega', ...(toi ? [n ? neuf('4. Toi') : '4. Toi'] : [])]]]);
  // Étape 2 : check-in
  const vueCheckin = (la, n) => embed(COUPE, [JEU, `${b('Check-in ouvert.')} Inscrits : clique sur « Je suis là ». Seuls les présents (${la ? 4 : 3}/4) joueront.`],
    [['Inscrits (4/16)', ['1. Kira ✅', '2. Nox ✅', '3. Vega ✅', la ? (n ? neuf('4. Toi ✅') : '4. Toi ✅') : '4. Toi ⏳']]]);
  // Étape 4 : l'arbre
  const vueArbre = (finale, vainqueur) => embed(COUPE, [JEU,
    vainqueur ? `🥇 ${b(`Vainqueur : ${vainqueur}`)} · bravo !` : `${b('Tournoi en cours.')} Après ton match, clique sur « Déclarer mon score » : ton adversaire confirme.`,
    '<span class="legende">✅ confirmé · 📝 à confirmer · ⏳ à jouer · ⚠️ litige</span>'],
  [['Demi-finales', [`✅ ${b('Kira')} 2–0 Nox`, `✅ ${b('Toi')} 2–1 Vega`]], ['Finale', [finale]]]);

  const DECLARE = `<p><mark>@Toi</mark> : Vega déclare (Coupe du vendredi · Demi-finales) :</p><p>${b('Toi')} 2–1 Vega → victoire de ${b('Toi')}.</p><p>Le score ne compte que si tu confirmes :</p>`;
  const boutonsScore = (actif) => rangee(bouton('Confirmer', 'db--vert', actif && 'confirmer'), bouton('Contester', 'db--rouge', actif && 'contester'), bouton('Trancher (modos)'));

  const avantMatch = message('Nox', '21:02', '<p>Bon match à tous</p>') + message('Vega', '21:04', '<p>Je crée la partie, je t’envoie le code</p>') + message('Toi', '21:05', '<p>Reçu, j’arrive</p>') + message('Vega', '21:30', '<p>GG, bien joué. Je déclare le score</p>');
  const OBJETS = [
    ordinateur(message('Sora', '18:02', '<p>Qui est chaud pour une coupe vendredi soir ?</p>', { cls: 'avant' })
      + message('Brackly', '18:04', `<div class="embed">${vueInscription(false)}</div>${rangee(bouton('S’inscrire', 'db--bleu', 'inscrire'), bouton('Se désinscrire', '', 'desinscrire'))}<div class="orga">${rangee(bouton('Ouvrir le check-in (orga)'), bouton('Lancer le tournoi (orga)', 'db--vert'), bouton('Annuler (orga)', 'db--rouge'))}</div>`, { cmd: 'Sora' })),
    telephone(message('Nox', '20:40', '<p>On commence à 21 h ?</p>') + message('Sora', '20:41', '<p>Oui, check-in juste avant</p>') + message('Brackly', '20:45', `<div class="embed">${vueCheckin(false)}</div>${rangee(bouton('S’inscrire', 'db--bleu'), bouton('Se désinscrire'), bouton('Je suis là', 'db--vert', 'present'))}`, { cmd: 'Sora' }), '20:52'),
    `<div class="duo">${telephone(avantMatch + message('Brackly', '21:31', `<div class="score">${DECLARE}${boutonsScore('')}</div>`), '21:31', 'tel--vega')}${telephone(avantMatch + message('Brackly', '21:31', `<div class="score">${DECLARE}${boutonsScore('1')}</div>`, { cls: 'mention' }), '21:31')}</div>`,
    ordinateur(message('Brackly', '18:04', `<div class="embed">${vueArbre('⏳ Kira vs Toi')}</div>${rangee(bouton('Déclarer mon score', 'db--bleu', 'declarer'), bouton('Trancher un match (modos)', 'orga'), bouton('Annuler (orga)', 'db--rouge orga'))}`, { cmd: 'Sora' })),
  ];
  const objets = $$('.pas__objet');
  objets.forEach((o, i) => { o.innerHTML = OBJETS[i]; });
  $('.chat', objets[3]).insertAdjacentHTML('beforeend', `<form class="fenetre" hidden aria-label="Score contre Kira"><div>
    <h4>Score contre Kira</h4>
    <label>Ton score<input name="moi" inputmode="numeric" maxlength="2" autocomplete="off" value="2" required></label>
    <label>Score de Kira<input name="adv" inputmode="numeric" maxlength="2" autocomplete="off" value="1" required></label>
    <p class="fenetre__note" role="alert"></p>
    <div class="rangee"><button type="button" class="db" data-a="fermer"><span>Annuler</span></button><button type="submit" class="db db--bleu"><span>Envoyer</span></button></div></div></form>`);

  /* ================= Interactions ================= */
  const fait = [false, false, false, false];
  let depart = 0;
  const dire = (t) => { annonce.textContent = t; };
  const peindre = (i, html) => { $$('.embed', objets[i]).forEach((e) => { e.innerHTML = html; }); relever(i); };
  function reussir(i, texte, delai = 1700) {
    fait[i] = true;
    dire(texte);
    pas[i].classList.add('est-fait');
    clearTimeout(depart);
    if (i < 3 && !calme) depart = setTimeout(() => { if (courant() === i) aller(i + 1); }, delai);
  }
  async function charger(el, ms = 480) {
    el.classList.add('charge');
    await attendre(calme ? 0 : ms);
    el.classList.remove('charge');
  }
  // Ajoute un message en bas du fil, comme Discord.
  function poster(fil, html) {
    fil.insertAdjacentHTML('beforeend', html);
    fil.lastElementChild.classList.add('arrive');
    return fil.lastElementChild;
  }

  const ACTIONS = {
    async inscrire(el) {
      await charger(el);
      const deja = fait[0];
      peindre(0, vueInscription(true, !deja));
      cerner($('.embed', objets[0]), TRAIT); eclater(el, TRAIT);
      reussir(0, 'Tu es inscrit.');
    },
    async desinscrire(el) {
      clearTimeout(depart);
      await charger(el);
      fait[0] = false;
      pas[0].classList.remove('est-fait');
      peindre(0, vueInscription(false));
      dire('Tu n’es plus inscrit.');
    },
    async present(el) {
      await charger(el);
      peindre(1, vueCheckin(true, true));
      cerner($('.embed', objets[1]), VERT); eclater(el, VERT);
      reussir(1, 'Tu es marqué présent.');
    },
    async confirmer(el) {
      await charger(el);
      valider('✅ <b>Toi</b> bat Vega 2–1 (Coupe du vendredi · Demi-finales).', el);
    },
    async contester(el) {
      await charger(el);
      $$('.fil', objets[2]).forEach((f, k) => {
        $$('.score .db', f).forEach((x) => { x.classList.add('eteint'); x.disabled = true; });
        poster(f, message('Brackly', '21:32', `<div class="litige"><p>⚠️ ${b('Litige')} (Coupe du vendredi · Demi-finales) : Toi conteste.</p><p><mark>@Sora</mark>, à toi ou à un modo de trancher :</p>${rangee(bouton('Victoire de Toi', 'db--vert', k && 'trancher-Toi'), bouton('Victoire de Vega', 'db--vert', k && 'trancher-Vega'))}</div>`));
      });
      dire('Match en litige : joue le modo et tranche.');
      relever(2);
    },
    async trancher(el, qui) {
      await charger(el);
      valider(`✅ <b>${qui}</b> bat ${qui === 'Toi' ? 'Vega' : 'Toi'} (Coupe du vendredi · Demi-finales).<br><i>Tranché par Sora.</i>`, el);
    },
    declarer() {
      const f = $('.fenetre', objets[3]);
      f.hidden = false;
      const c = f.elements.moi;
      c.focus({ preventScroll: true });
      c.select();
    },
    fermer() {
      $('.fenetre', objets[3]).hidden = true;
      $('[data-a="declarer"]', objets[3])?.focus({ preventScroll: true });
    },
  };
  // Les deux téléphones passent à l'or en même temps : c'est le seul moment où le score compte.
  function valider(texte, el) {
    eclater(el, OR);
    $$('.fil', objets[2]).forEach((f) => {
      const cible = $('.litige', f) ?? $('.score', f);
      cible.innerHTML = `<p class="neuf neuf--or">${texte}</p>`;
      cible.closest('.msg').classList.remove('mention');
    });
    $$('.tel', objets[2]).forEach((t) => cerner(t, OR, 1300));
    relever(2);
    reussir(2, 'Score validé, l’arbre avance.', 2100);
  }
  salon.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-a]');
    if (!el || $('.charge', salon)) return;
    const [nom, ...args] = el.dataset.a.split('-');
    ACTIONS[nom](el, ...args);
  });
  $('.fenetre', objets[3]).addEventListener('keydown', (ev) => { if (ev.key === 'Escape') ACTIONS.fermer(); });
  $('.fenetre', objets[3]).addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const f = ev.currentTarget, moi = +f.elements.moi.value, adv = +f.elements.adv.value;
    const juste = Math.max(moi, adv) === 2 && [0, 1].includes(Math.min(moi, adv)); // comme le bot en BO3
    $('.fenetre__note', f).textContent = juste ? '' : 'En BO3, le gagnant a 2 manches (ex. 2–1).';
    if (!juste) return;
    await charger($('[type="submit"]', f), 350);
    f.hidden = true;
    const gagnant = moi > adv ? 'Toi' : 'Kira', perdant = moi > adv ? 'Kira' : 'Toi';
    const g = (n) => (n === gagnant ? b(n) : n);
    peindre(3, vueArbre(neuf(`📝 Kira ${adv}–${moi} Toi · à confirmer`)));
    const fil = $('.fil', objets[3]);
    const m = poster(fil, message('Brackly', '22:10', `<div class="score"><p><mark>@Kira</mark> : Toi déclare (Coupe du vendredi · Finale) :</p><p>${g('Kira')} ${adv}–${moi} ${g('Toi')} → victoire de ${b(gagnant)}.</p><p>Le score ne compte que si tu confirmes :</p>${rangee(bouton('Confirmer', 'db--vert'), bouton('Contester', 'db--rouge'))}</div>`));
    dire('Score déclaré. Kira doit confirmer.');
    await attendre(1500);
    await charger($('.db--vert', m), 600);
    $('.score', m).innerHTML = `<p class="neuf neuf--or">✅ ${b(gagnant)} bat ${perdant} ${Math.max(moi, adv)}–${Math.min(moi, adv)} (Coupe du vendredi · Finale).<br>🏆 ${b(`${gagnant} remporte le tournoi « Coupe du vendredi » !`)}</p>`;
    peindre(3, vueArbre(neuf(`✅ ${g('Kira')} ${adv}–${moi} ${g('Toi')}`), gagnant));
    $$('.rangee', objets[3].querySelector('.msg')).forEach((r) => r.remove());
    relever(3);
    cerner($('.app', objets[3]), OR, 1500);
    eclater($('.embed', objets[3]), OR, 90);
    reussir(3, `${gagnant} remporte le tournoi.`);
  });

  /* ================= Les lignes ================= */
  const x = toile.getContext('2d');
  const borner = (v, a = 0, z = 1) => Math.min(z, Math.max(a, v));
  const part = (v, a, z) => borner((v - a) / (z - a));
  const doux = (t) => t * t * (3 - 2 * t);
  const sortie = (t) => 1 - (1 - t) ** 3;
  let L = 0, H = 0, f = 1000, dpr = 1, image = 0;
  const plans = [[], [], [], []], effets = [];

  // Relève le contour de chaque élément de l'interface : les lignes tombent pile dessus.
  function relever(i) {
    const o = objets[i], avant = o.style.transform;
    o.style.transform = 'none';
    o.classList.add('a-plat');
    // Un ancien message coupé par le haut du fil disparaît en entier.
    for (const fil of $$('.fil', o)) {
      const haut = fil.getBoundingClientRect().top;
      for (const m of $$('.msg', fil)) m.classList.toggle('coupe', !$('.embed', m) && m.getBoundingClientRect().top < haut - 1);
    }
    if (calme || !L) { o.style.transform = avant; o.classList.remove('a-plat'); return; }
    const c = cale.getBoundingClientRect(), r0 = o.getBoundingClientRect();
    const formes = [];
    const ajouter = (r, rayon, genre) => {
      if (r.width < 4 || r.height < 2 || r.right < r0.left || r.left > r0.right || r.bottom > r0.bottom + 2 || r.top < r0.top - 2) return;
      formes.push({ x: r.left - c.left, y: r.top - c.top, l: r.width, h: r.height, r: Math.min(rayon, r.height / 2, r.width / 2), genre });
    };
    for (const e of o.querySelectorAll('*')) {
      if (e.closest('.fenetre, .coupe, .tranche') || (e.closest('svg') && e.tagName !== 'svg')) continue;
      const r = e.getBoundingClientRect();
      if (!r.width) continue;
      const s = getComputedStyle(e);
      const fil = e.closest('.fil');
      if (fil && e !== fil && r.top < fil.getBoundingClientRect().top - 2) continue;
      if (e.classList.contains('app')) ajouter(r, parseFloat(s.borderTopLeftRadius), 'boite');
      else if (e.classList.contains('av')) ajouter(r, parseFloat(s.borderTopLeftRadius) || 99, 'fin');
      else if (e.tagName !== 'svg' && s.backgroundColor !== 'rgba(0, 0, 0, 0)') ajouter(r, parseFloat(s.borderTopLeftRadius), 'net');
      for (const n of e.childNodes) {
        if (n.nodeType !== 3 || !n.data.trim()) continue;
        const g = document.createRange();
        g.selectNodeContents(n);
        for (const t of g.getClientRects()) ajouter({ left: t.left, right: t.right, top: t.top + t.height * 0.55, bottom: t.bottom, width: t.width, height: 2 }, 0, 'texte');
      }
    }
    const appareils = $$('.appareil', o).filter((e) => e.offsetWidth).map((el) => {
      const r = el.getBoundingClientRect(), a = $('.app', el).getBoundingClientRect();
      return { el, cx: r.left - c.left + r.width / 2, cy: r.top - c.top + r.height / 2, rx: 0, ry: 0, x: a.left - c.left, y: a.top - c.top, l: a.width, h: a.height, r: parseFloat(getComputedStyle($('.app', el)).borderTopLeftRadius) };
    });
    plans[i] = { appareils, formes, cx: r0.left - c.left + r0.width / 2, cy: r0.top - c.top + r0.height / 2, l: r0.width, h: r0.height, x: r0.left - c.left, y: r0.top - c.top };
    o.style.transform = avant;
    o.classList.remove('a-plat');
  }

  // Même perspective que le CSS : un point de l'écran à plat donne sa place une fois l'appareil incliné.
  const FOCALE = 1500, RAD = Math.PI / 180;
  function incliner(p, a, px, py) {
    const X = px - a.cx, Y = py - a.cy, cb = Math.cos(a.ry * RAD), sb = Math.sin(a.ry * RAD), ca = Math.cos(a.rx * RAD), sa = Math.sin(a.rx * RAD);
    const z1 = -X * sb, z = Y * sa + z1 * ca, k = FOCALE / (FOCALE - z);
    return [p.cx + (a.cx + X * cb - p.cx) * k, p.cy + (a.cy + Y * ca - z1 * sa - p.cy) * k];
  }
  function contour(p, a, r, marge = 0) {
    const g = r.x - marge, h = r.y - marge, d = r.x + r.l + marge, b2 = r.y + r.h + marge, n = r.r + marge;
    x.beginPath();
    [[d - n, h + n, -90], [d - n, b2 - n, 0], [g + n, b2 - n, 90], [g + n, h + n, 180]].forEach(([cx, cy, deg]) => {
      for (let k = 0; k <= 6; k++) { const t = (deg + k * 15) * RAD; x.lineTo(...incliner(p, a, cx + Math.cos(t) * n, cy + Math.sin(t) * n)); }
    });
    x.closePath();
  }

  // Le décor : une pièce par étape, en unités de hauteur d'écran. Le sol est à y = 0.5.
  const boite = (cx, y, z, l, h, p) => {
    const s = [], P = (a, d, e) => [cx + (a * l) / 2, y - d * h, z + e * p];
    for (const [a, d] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) s.push([P(a, d, 0), P(a, d, 1)]);
    for (const e of [0, 1]) for (const [a, d, a2, d2] of [[-1, 0, 1, 0], [1, 0, 1, 1], [1, 1, -1, 1], [-1, 1, -1, 0]]) s.push([P(a, d, e), P(a2, d2, e)]);
    return s;
  };
  const M = 1.05, SOL = 0.56, HAUT = -0.62, FOND = 2.1;
  const mur = (cote, pts) => pts.map(([z1, y1, z2, y2]) => [[cote * M, y1, z1], [cote * M, y2, z2]]);
  const deuxMurs = (pts) => [...mur(-1, pts), ...mur(1, pts)];
  const cadre = (z, l, y, h) => [[z, y, z + l, y], [z + l, y, z + l, y + h], [z + l, y + h, z, y + h], [z, y + h, z, y]];
  const piece = [
    [[-M, HAUT, FOND], [M, HAUT, FOND]], [[M, HAUT, FOND], [M, SOL, FOND]], [[M, SOL, FOND], [-M, SOL, FOND]], [[-M, SOL, FOND], [-M, HAUT, FOND]],
    [[-M, HAUT, FOND], [-M, HAUT, -0.7]], [[M, HAUT, FOND], [M, HAUT, -0.7]], [[-M, SOL, FOND], [-M, SOL, -0.7]], [[M, SOL, FOND], [M, SOL, -0.7]],
  ];
  const decors = [
    // Des portes de salons, avec leur dièse.
    deuxMurs([-0.1, 0.65, 1.4].flatMap((z) => [...cadre(z, 0.5, -0.34, 0.9), [z + 0.18, -0.2, z + 0.14, 0.08], [z + 0.34, -0.2, z + 0.3, 0.08], [z + 0.1, -0.11, z + 0.4, -0.11], [z + 0.09, -0.01, z + 0.39, -0.01]])),
    // Quatre sièges, un par joueur.
    [-0.8, -0.5, 0.5, 0.8].flatMap((c) => [...boite(c, SOL, 0.5, 0.2, 0.16, 0.2), ...boite(c, SOL - 0.16, 0.66, 0.2, 0.3, 0.05)]).concat(deuxMurs(cadre(0.9, 0.9, -0.3, 0.45))),
    // Deux postes de jeu face à face.
    [-1, 1].flatMap((c) => [...boite(c * 0.76, SOL, 0.3, 0.44, 0.24, 0.5), ...boite(c * 0.76, SOL - 0.28, 0.5, 0.34, 0.22, 0.03)]).concat([[[0, SOL, -0.6], [0, SOL, FOND]]]),
    // Un podium, et l'arbre du tournoi sur les murs.
    [...boite(0, SOL, 1.2, 0.5, 0.34, 0.4), ...boite(-0.5, SOL, 1.2, 0.5, 0.22, 0.4), ...boite(0.5, SOL, 1.2, 0.5, 0.14, 0.4),
      ...deuxMurs([[0, -0.4, 0.35, -0.4], [0, -0.2, 0.35, -0.2], [0.35, -0.4, 0.35, -0.2], [0, 0.1, 0.35, 0.1], [0, 0.3, 0.35, 0.3], [0.35, 0.1, 0.35, 0.3], [0.35, -0.3, 0.8, -0.3], [0.35, 0.2, 0.8, 0.2], [0.8, -0.3, 0.8, 0.2], [0.8, -0.05, 1.4, -0.05]])],
  ].map((d) => [...piece, ...d]);

  let etroit = 1, pieces = decors; // sur téléphone, les murs se rapprochent
  const pointe = { x: 0.66, y: 0.5, cx: 0.66, cy: 0.5, on: false };
  const regard = { x: 0, y: 0, cx: 0, cy: 0 };
  function segment([a, z], dz, debut, fin, cx, cy) {
    if (fin <= debut) return;
    const m = (t) => [0, 1, 2].map((k) => (a[k] + (z[k] - a[k]) * t) * H);
    const p = m(debut), q = m(fin), pres = 0.12 * f;
    const dp = f + p[2] + dz, dq = f + q[2] + dz;
    if (dp < pres && dq < pres) return;
    const couper = (u, v, du, dv) => { const t = (pres - du) / (dv - du); return u.map((w, k) => w + (v[k] - w) * t); };
    const P = dp < pres ? couper(p, q, dp, dq) : p, Q = dq < pres ? couper(q, p, dq, dp) : q;
    for (const [pt, trace] of [[P, 'moveTo'], [Q, 'lineTo']]) {
      const k = f / (f + pt[2] + dz);
      x[trace](cx + pt[0] * k + regard.x * (1 - k), cy + pt[1] * k + regard.y * (1 - k));
    }
  }
  const rond = (r, l = r.l, h = r.h) => { x.beginPath(); x.roundRect(r.x, r.y, l, h, r.r); };

  function dessinerPlan(i, u, trace, gomme, reveil) {
    const p = plans[i];
    if (!p.formes || trace <= 0 || gomme >= 1) return;
    const dz = profondeur(u), k = f / (f + dz);
    // La pièce
    x.lineWidth = 1.1;
    x.strokeStyle = TRAIT;
    x.globalAlpha = (0.72 - 0.5 * reveil) * (1 - gomme * 0.4);
    const d = pieces[i];
    x.beginPath();
    d.forEach((s, j) => {
      const e = (j / d.length) * 0.55;
      segment(s, dz, sortie(part(gomme, e, e + 0.45)), sortie(part(trace, e, e + 0.45)), p.cx, p.cy);
    });
    x.stroke();
    // Rien ne passe devant l'interface une fois formée.
    if (reveil > 0) {
      x.save();
      x.translate(p.cx, p.cy); x.scale(k, k); x.translate(-p.cx, -p.cy);
      x.globalCompositeOperation = 'destination-out';
      x.globalAlpha = reveil;
      p.appareils.forEach((a) => { contour(p, a, a, a.el.classList.contains('appareil--pc') ? 10 : 3); x.fill(); });
      x.restore();
    }
    // L'interface, trait pour trait
    const force = (1 - reveil) * (1 - gomme);
    if (force < 0.01) return;
    x.save();
    x.translate(p.cx, p.cy); x.scale(k, k); x.translate(-p.cx, -p.cy);
    p.formes.forEach((r, j) => {
      const e = (j / p.formes.length) * 0.5, t = sortie(part(trace, 0.15 + e, 0.5 + e)) * (1 - gomme);
      if (t <= 0) return;
      x.lineWidth = (r.genre === 'boite' ? 1.8 : 1) / k;
      x.globalAlpha = force * { boite: 1, net: 0.6, fin: 0.8, texte: 0.42 }[r.genre];
      if (r.genre === 'texte') { x.beginPath(); x.moveTo(r.x, r.y); x.lineTo(r.x + r.l * t, r.y); x.stroke(); return; }
      const demi = r.l + r.h - 0.858 * r.r; // moitié du périmètre : deux traits partent des coins opposés
      if (t < 1) x.setLineDash([demi * t, demi * (1 - t) + 0.01]);
      rond(r);
      x.stroke();
      x.setLineDash([]);
    });
    x.restore();
    // L'épaisseur des appareils
    x.globalAlpha = force * 0.5;
    x.lineWidth = 1;
    x.beginPath();
    for (const r of p.formes) {
      if (r.genre !== 'boite') continue;
      const ep = 0.16, g = r.r * 0.3;
      const coins = [[r.x + g, r.y + g], [r.x + r.l - g, r.y + g], [r.x + r.l - g, r.y + r.h - g], [r.x + g, r.y + r.h - g]].map(([a, c]) => [(a - p.cx) / H, (c - p.cy) / H]);
      coins.forEach((c, n) => {
        const s = coins[(n + 1) % 4], t = sortie(part(trace, 0.5, 1)) * (1 - gomme);
        segment([[...c, 0], [...c, ep]], dz, 0, t, p.cx, p.cy);
        segment([[...c, ep], [...s, ep]], dz, 0, t, p.cx, p.cy);
      });
    }
    x.stroke();
  }

  // Le sol file sous la caméra d'une étape à l'autre.
  function dessinerSol(avance, force) {
    const p = plans[0];
    x.strokeStyle = '#7f9cff';
    x.lineWidth = 1;
    const pasZ = 0.3, dec = (avance * 1.8) % pasZ;
    for (let n = 0; n < 12; n++) {
      const z = -0.6 + n * pasZ - dec;
      x.globalAlpha = force * 0.3 * (1 - n / 12);
      x.beginPath();
      segment([[-M * etroit, SOL, z], [M * etroit, SOL, z]], 0, 0, 1, p.cx, p.cy);
      x.stroke();
    }
    x.globalAlpha = force * 0.16;
    x.beginPath();
    for (let n = 1; n < 8; n++) segment([[(n / 4 - 1) * M * etroit, SOL, -0.6], [(n / 4 - 1) * M * etroit, SOL, 2.8]], 0, 0, 1, p.cx, p.cy);
    x.stroke();
  }

  // Un trait de lumière fait le tour d'un élément.
  function cerner(el, couleur, duree = 1000) {
    if (calme) return;
    const i = objets.findIndex((o) => o.contains(el)), p = plans[i], a = p.appareils.find((d) => d.el.contains(el));
    if (!a) return;
    objets[i].classList.add('a-plat');
    const c = cale.getBoundingClientRect(), r = el.getBoundingClientRect(), rayon = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 8;
    const q = { x: r.left - c.left, y: r.top - c.top, l: r.width, h: r.height, r: rayon }, tour = 2 * (r.width + r.height) - 1.717 * rayon;
    objets[i].classList.remove('a-plat');
    effets.push({ debut: performance.now(), duree, dessin(t) {
      const a = sortie(t);
      x.strokeStyle = couleur;
      x.setLineDash([tour * Math.sin(Math.min(1, t * 1.1) * Math.PI) * 0.42 + 1, tour]);
      x.lineDashOffset = -tour * a * 0.98;
      for (const [l, o] of [[9, 0.12], [5, 0.25], [2, 1]]) { x.lineWidth = l; x.globalAlpha = o * (1 - t ** 4); contour(p, a, q); x.stroke(); }
      x.setLineDash([]); x.lineDashOffset = 0;
      x.lineWidth = 1.5; x.globalAlpha = 0.8 * Math.sin(t * Math.PI); contour(p, a, q); x.stroke();
    } });
    demarrer();
  }
  // Des traits jaillissent du bouton.
  function eclater(el, couleur, nb = 22) {
    if (calme) return;
    const c = cale.getBoundingClientRect(), r = el.getBoundingClientRect();
    const traits = Array.from({ length: nb }, (_, k) => {
      const a = (k / nb) * Math.PI * 2 + Math.random() * 0.2;
      return { a, v: nb > 40 ? 60 + Math.random() * 320 : 8 + Math.random() * 26, l: nb > 40 ? 8 + Math.random() * 20 : 6 + Math.random() * 8 };
    });
    const cx = r.left - c.left + r.width / 2, cy = r.top - c.top + r.height / 2;
    effets.push({ debut: performance.now(), duree: nb > 40 ? 1300 : 750, dessin(t) {
      const e = 1 - (1 - t) ** 4;
      x.strokeStyle = couleur; x.lineWidth = 2; x.globalAlpha = 1 - t ** 2;
      x.beginPath();
      for (const p of traits) {
        const ca = Math.cos(p.a), sa = Math.sin(p.a), d = p.v * e, q = p.l * (1 - t);
        const ox = cx + (ca * r.width) / 2, oy = cy + (sa * r.height) / 2;
        x.moveTo(ox + ca * d, oy + sa * d); x.lineTo(ox + ca * (d + q), oy + sa * (d + q));
      }
      x.stroke();
    } });
    demarrer();
  }

  /* ================= Le trajet ================= */
  // s : 0 = titre, 1 à 4 = les quatre étapes. Autour de chaque étape, un palier où rien ne bouge.
  let s = 0, but = 0, entree = 0, visible = false, avant = 0;
  const courant = () => Math.round(s) - 1;
  const profondeur = (u) => (u < 0 ? doux(part(-u, 0.14, 0.75)) * 0.95 : -0.66 * part(u, 0.12, 0.5) ** 2) * f;

  // Le trajet suit le défilement (passages.js) ; ici on le rattrape en douceur.
  const aller = (i) => monde.aller?.(i + 1);
  monde.cran = (n, net) => { but = n; if (net && !visible) s = n; demarrer(); };
  monde.essai = (v) => { s = but = v; entree = v ? 0.6 : 0; if (image) cancelAnimationFrame(image); boucle(performance.now()); };
  monde.arrive = () => s === but || !visible;

  function boucle(t) {
    image = 0;
    const dt = Math.min((t - avant) / 1000, 0.05);
    avant = t;
    const ecart = but - s;
    if (Math.abs(ecart) < 0.0005) s = but; else s += ecart * Math.min(1, dt * 11);
    entree = Math.min(1, entree + dt / 1.7);
    regard.x += (regard.cx - regard.x) * (1 - Math.exp(-dt * 5));
    regard.y += (regard.cy - regard.y) * (1 - Math.exp(-dt * 5));
    pointe.x += (pointe.cx - pointe.x) * (1 - Math.exp(-dt * 6));
    pointe.y += (pointe.cy - pointe.y) * (1 - Math.exp(-dt * 6));

    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, L, H);
    x.lineCap = 'round';
    const n = Math.floor(s), fr = s - n;
    dessinerSol(n + doux(part(fr, 0.12, 0.86)), entree);

    cale.style.setProperty('--titre-o', (1 - part(s, 0.12, 0.4)).toFixed(3));
    pas.forEach((p, i) => {
      const u = s - i - 1, o = objets[i];
      const trace = i ? part(u, -0.7, -0.32) : entree;
      const ouvre = doux(part(u, -0.42, -0.14)), ferme = doux(part(u, 0.12, 0.32));
      const reveil = ouvre * (1 - ferme), gomme = part(u, 0.28, 0.54);
      dessinerPlan(i, u, trace, gomme, reveil);

      const pose = reveil === 1;
      p.inert = !pose;
      p.classList.toggle('est-pose', pose);
      o.style.visibility = reveil > 0.005 ? 'visible' : 'hidden';
      if (pose) o.style.transform = o.style.clipPath = o.style.opacity = o.style.willChange = '';
      else if (reveil > 0.005) {
        const k = f / (f + profondeur(u)), c = (1 - reveil) * 46, r = plans[i];
        o.style.willChange = 'transform';
        o.style.transform = `scale(${k.toFixed(4)})`;
        o.style.clipPath = `inset(${c}% ${c}% ${c}% ${c}%)`;
        o.style.opacity = ferme ? (1 - ferme * 0.75) : Math.min(1, 0.35 + reveil);
        // Le bord lumineux de l'ouverture
        const m = c / 100, l = r.l * (1 - 2 * m) * k, h = r.h * (1 - 2 * m) * k;
        // Pas de trait sur ce qui a déjà pris forme
        x.globalCompositeOperation = 'destination-out';
        x.globalAlpha = 1;
        x.fillRect(r.cx - l / 2, r.cy - h / 2, l, h);
        x.globalCompositeOperation = 'source-over';
        x.strokeStyle = '#fff';
        for (const [w, a] of [[16, 0.07], [9, 0.14], [4, 0.35], [1.5, 1]]) {
          x.lineWidth = w;
          x.globalAlpha = a * Math.min(1, (1 - reveil) * 5);
          x.strokeRect(r.cx - l / 2, r.cy - h / 2, l, h);
        }
      }
      const texte = part(u, -0.36, -0.16) * (1 - part(u, 0.14, 0.3));
      p.style.setProperty('--o', texte.toFixed(3));
      p.style.setProperty('--y', `${((u < 0 ? 1 : -1) * (1 - texte) * 28).toFixed(1)}px`);
      reperes[i].style.setProperty('--p', part(s, i + 0.3, i + 0.86).toFixed(3));
      reperes[i].toggleAttribute('aria-current', courant() === i);
    });

    // Les appareils pivotent vers la souris (ou avec le défilement, au doigt).
    plans.forEach((p, i) => p.appareils?.forEach((a, n) => {
      const u = s - i - 1;
      if (Math.abs(u) > 0.5) return;
      const vie = doux(part(Math.min(doux(part(u, -0.42, -0.14)), 1 - doux(part(u, 0.12, 0.32))), 0.6, 1)) * (1 - part(monde.plongee, 0, 0.16));
      const grand = L >= 896, duo = p.appareils.length > 1 ? (n ? -17 : 17) : 0;
      const sx = pointe.x - a.cx / L, sy = pointe.y - a.cy / H, g = grand ? 1 : 0.62;
      const ry = duo || (i === 1 ? -25 : -13);
      a.ry = vie * g * (ry + (pointe.on ? sx * 22 : 0));
      a.rx = vie * g * (4 - (pointe.on ? sy * 13 : 0));
      a.el.style.transform = vie ? `rotateX(${a.rx.toFixed(2)}deg) rotateY(${a.ry.toFixed(2)}deg)` : '';
      a.el.style.setProperty('--eclat', `${(50 + a.ry * 3.2 + a.rx * 2).toFixed(1)}%`);
    }));

    x.globalAlpha = 1;
    for (let k = effets.length; k--;) {
      const e = effets[k], q = borner((t - e.debut) / e.duree);
      e.dessin(q);
      if (q === 1) effets.splice(k, 1);
    }
    x.globalAlpha = 1;
    // Derrière le texte, les lignes s'estompent.
    const large = L >= 896, g = large ? x.createLinearGradient(L * 0.22, 0, L * 0.36, 0) : x.createLinearGradient(0, 144, 0, 240);
    g.addColorStop(0, `rgb(0 0 0 / ${large ? 0.7 : 0.75})`);
    g.addColorStop(1, 'transparent');
    x.fillStyle = g;
    x.globalCompositeOperation = 'destination-out';
    x.fillRect(0, 0, large ? L * 0.36 : L, large ? H : 240);
    x.globalCompositeOperation = 'source-over';
    if (but !== s || entree < 1 || effets.length || Math.abs(regard.cx - regard.x) + Math.abs(regard.cy - regard.y) > 0.05 || Math.abs(pointe.cx - pointe.x) + Math.abs(pointe.cy - pointe.y) > 0.0005) demarrer();
  }
  function demarrer() {
    if (visible && !calme && !image) image = requestAnimationFrame(boucle);
  }

  // Pour la plongée dans l'ordinateur (passages.js)
  monde.reveiller = demarrer;
  monde.ecran = () => { const p = plans[3], a = p.appareils?.[0]; return a && { x: a.x, y: a.y, l: a.l, h: a.h, r: a.r, cx: p.cx, cy: p.cy }; };

  function tailler() {
    L = cale.clientWidth; H = cale.clientHeight;
    f = H * 1.15;
    etroit = borner((L / H) * 0.9, 0.4, 1);
    pieces = decors.map((d) => d.map((s) => s.map(([a, c, z]) => [a * etroit, c, z])));
    dpr = Math.min(devicePixelRatio, 1);
    toile.width = L * dpr; toile.height = H * dpr;
    objets.forEach((_, i) => relever(i));
    demarrer();
  }

  reperes.forEach((r, i) => r.addEventListener('click', () => aller(i)));
  if (calme) return;
  document.documentElement.classList.add('en-lignes');
  pas.forEach((p) => { p.inert = true; });
  salon.addEventListener('pointermove', (ev) => {
    if (ev.pointerType !== 'mouse') return;
    regard.cx = (0.5 - ev.clientX / innerWidth) * 70;
    regard.cy = (0.5 - ev.clientY / innerHeight) * 40;
    pointe.on = true;
    pointe.cx = ev.clientX / innerWidth;
    pointe.cy = ev.clientY / innerHeight;
    demarrer();
  });
  new ResizeObserver(tailler).observe(cale);
  document.fonts.ready.then(tailler);
  // Visible : à l'écran, pas caché sous la section voisine, et pas en train d'être préparé.
  let vu = false, montre = true;
  const voir = () => {
    const v = vu && montre && !monde.prepare;
    if (v !== visible) { visible = v; avant = performance.now(); }
    demarrer();
  };
  monde.montrer = (v) => { if (v !== montre) { montre = v; voir(); } };
  monde.revoir = voir;
  new IntersectionObserver(([e]) => { vu = e.isIntersecting; voir(); }, { threshold: 0.12 }).observe(cale);
  tailler();
})();
