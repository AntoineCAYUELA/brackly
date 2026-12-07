// Brackly : animations et démos de la page d'accueil. Aucune dépendance.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calme = matchMedia('(prefers-reduced-motion: reduce)');
  const racine = document.documentElement;
  racine.classList.add('js');
  window.brackly = { ouvre: 0, plongee: 0 }; // partagé avec salon.js et passages.js

  /* ---------- Le duel ---------- */
  const duel = $('.duel');
  const entete = $('.entete');
  const titre = $('.duel h1');
  const statut = $('.duel__statut');
  const [scoreR, scoreB] = $$('.camp__score');
  const [campR, campB] = $$('.camp');
  // penche : la frontière (+ = le rouge avance) ; or : la vague d'or ; litige : la frontière se brise.
  const cible = { penche: 0, or: 0, litige: 0 };
  const etat = { penche: 0, or: 0, litige: 0, x: 0, y: 0, force: 0 };
  const souris = { x: 0, y: 0, force: 0 };
  let peindre = () => {};

  const ETATS = {
    debut: { penche: 0, or: 0, litige: 0, r: 0, b: 0, texte: 'Essaie : tu joues les deux joueurs. Kira commence.' },
    declare: { penche: 0.3, or: 0, litige: 0, r: 2, b: 1, texte: 'Kira déclare 2–1. Ça ne compte pas encore : à Nox de confirmer.' },
    litige: { penche: 0, or: 0, litige: 1, r: 2, b: 1, texte: 'Nox conteste : match en litige. Tu es modo, tranche.' },
    valide: { penche: 0, or: 1, litige: 0, r: 2, b: 1, texte: 'Les deux sont d’accord : le score compte, l’arbre avance.' },
  };

  function passer(nom, special = {}) {
    const e = { ...ETATS[nom], ...special };
    duel.dataset.etat = nom;
    entete.classList.toggle('sur-or', nom === 'valide');
    cible.penche = e.penche; cible.or = e.or; cible.litige = e.litige;
    scoreR.textContent = e.r;
    scoreB.textContent = e.b;
    campR.classList.toggle('a-perdu', nom === 'valide' && e.gagnant === 'b');
    campB.classList.toggle('a-perdu', nom === 'valide' && e.gagnant !== 'b');
    statut.textContent = e.texte.replace(/ ([:?!])/g, '\u00a0$1');
    peindre();
  }

  const ACTIONS = {
    declarer: () => passer('declare'),
    confirmer: () => passer('valide'),
    contester: () => passer('litige'),
    kira: () => passer('valide', { texte: 'Le modo valide le score : Kira passe, l’arbre avance.' }),
    nox: () => passer('valide', { r: '–', b: 'V', gagnant: 'b', texte: 'Le modo donne la victoire à Nox, l’arbre avance.' }),
    rejouer: () => passer('debut'),
  };
  duel.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-action]');
    if (!b) return;
    ACTIONS[b.dataset.action]();
    // Le bouton cliqué disparaît : on donne le focus au suivant.
    $(`.camp [data-si="${duel.dataset.etat}"].touche`)?.focus({ preventScroll: true });
  });
  duel.addEventListener('pointermove', (ev) => {
    const r = duel.getBoundingClientRect();
    souris.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
    souris.y = 0.5 - (ev.clientY - r.top) / r.height;
    souris.force = 1;
  });
  duel.addEventListener('pointerleave', () => { souris.force = 0; });

  const FRAGMENT = `precision highp float;
  uniform vec2 R, M; uniform float T, P, O, L, F, E;
  float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float s = 0., a = .5; for(int i=0;i<4;i++){ s += a*n(p); p = mat2(1.6,1.2,-1.2,1.6)*p; a *= .5; } return s; }
  void main(){
    vec2 uv = gl_FragCoord.xy / R; float w = R.x / R.y;
    vec2 p = vec2((uv.x - .5) * w, uv.y - .5);
    // La frontière ondule, suit le pointeur et se brise en cas de litige.
    float b = P * w * .5 + (fbm(vec2(p.y * 2.4, T * .22)) - .47) * .42 * min(w, 1.);
    b += M.x * w * .26 * F * exp(-pow((p.y - M.y) * 2.6, 2.));
    float dent = abs(fract(p.y * 5. + T * .35) - .5) - .25 + (abs(fract(p.y * 13. - T * .8) - .5) - .25) * .5;
    b += L * dent * .42 * min(w, 1.);
    // Les deux camps s'écartent, et laissent voir la section suivante entre eux.
    float ecart = p.x - b, cote = ecart < 0. ? 1. : -1.;
    p.x += E * cote;
    float d = p.x - b, vide = d * cote;
    float v = fbm(p * 1.7 + vec2(T * .05, -T * .07));
    // Ondes de pression, serrées près du contact.
    float onde = sin(log(abs(d) + .045) * 11. + v * 7. + T * .9);
    float pli = smoothstep(-.15, .15, onde) * .5 + smoothstep(.6, 1., onde) * .25;
    float px = 1.5 / R.y;
    vec3 rouge = mix(vec3(.851,.165,.110), vec3(.700,.085,.085), pli);
    vec3 bleu = mix(vec3(.137,.314,.878), vec3(.085,.205,.700), pli);
    vec3 c = mix(rouge, bleu, smoothstep(-px, px, d));
    c *= 1. - .45 * exp(-abs(d) * 26.);
    // L'or part du point de contact et recouvre tout.
    float r = length(p - vec2(0., -.1)) + (v - .5) * .5;
    float front = O * (length(vec2(w * .5, .6)) + .35) - .03;
    vec3 or = mix(vec3(1.,.71,.278), vec3(1.,.80,.46), smoothstep(-.1, .1, sin(r * 22. - T * .9 + v * 5.)) * .7);
    float m = smoothstep(front, front - px * 2., r);
    c = mix(c, vec3(1.), smoothstep(front + .035, front + .03, r) * step(.001, O) * (1. - step(.995, O)));
    c = mix(c, or, m * step(.001, O));
    float a = E > 0. ? smoothstep(px, -px, vide) : 1.;
    c = mix(c, vec3(1.,.93,.82), exp(-abs(d) * 60.) * step(.001, E));
    gl_FragColor = vec4(c * a, a);
  }`;

  function lancerFond() {
    const toile = $('.duel__fond');
    const gl = toile.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
    if (!gl) return false;
    const prog = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }'], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, code);
      gl.compileShader(s);
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(prog, 0, 'a');
    gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(['R', 'M', 'T', 'P', 'O', 'L', 'F', 'E'].map((k) => [k, gl.getUniformLocation(prog, k)]));

    let lenteur = 0, finesse = 1, temps = 8, avant = 0, visible = true, fige = false, image = 0, largeurAvant = 0;
    const dessiner = () => {
      gl.uniform2f(u.R, toile.width, toile.height);
      gl.uniform2f(u.M, etat.x, etat.y);
      gl.uniform1f(u.T, temps); gl.uniform1f(u.P, etat.penche); gl.uniform1f(u.O, etat.or);
      gl.uniform1f(u.L, etat.litige); gl.uniform1f(u.F, etat.force); gl.uniform1f(u.E, window.brackly.ouvre);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const boucle = (t) => {
      image = 0;
      const dt = Math.min((t - avant) / 1000, 0.05);
      // Machine lente : on baisse la finesse du fond plutôt que la fluidité.
      lenteur = dt > 0.024 ? lenteur + 1 : Math.max(0, lenteur - 1);
      if (lenteur > 30 && finesse > 0.4) { finesse *= 0.7; lenteur = 0; tailler(); }
      avant = t;
      if (!fige) temps += dt;
      const k = (v) => 1 - Math.exp(-dt * v);
      etat.penche += (cible.penche - etat.penche) * k(5);
      etat.litige += (cible.litige - etat.litige) * k(9);
      etat.x += (souris.x - etat.x) * k(7);
      etat.y += (souris.y - etat.y) * k(7);
      etat.force += (souris.force - etat.force) * k(4);
      // La vague d'or avance à vitesse régulière, puis se retire plus vite.
      etat.or = cible.or > etat.or ? Math.min(1, etat.or + dt * 0.95) : Math.max(0, etat.or - dt * 1.8);
      // Le chiffre du camp qui pousse s'élargit, l'autre se tasse.
      const l = Math.round(Math.max(-1, Math.min(1, etat.penche * 2 + etat.x * etat.force * 0.8)) * 45);
      if (l !== largeurAvant) {
        scoreR.style.setProperty('--largeur', `${100 + l}%`);
        scoreB.style.setProperty('--largeur', `${100 - l}%`);
        largeurAvant = l;
      }
      // Caché sous le salon : le fond ne se dessine plus.
      if (window.brackly.couvert) return;
      if (!window.brackly.ouvre) dessiner();
      const bouge = Math.abs(cible.or - etat.or) + Math.abs(cible.penche - etat.penche) + Math.abs(cible.litige - etat.litige) > 0.004;
      if (visible && (!fige || bouge)) demarrer();
    };
    const demarrer = () => { image ||= requestAnimationFrame(boucle); };

    const tailler = () => {
      const e = 0.6 * (innerWidth > 1600 ? 0.8 : 1) * finesse; // fond flou par nature : moins de pixels, même rendu
      toile.width = duel.clientWidth * e;
      toile.height = duel.clientHeight * e;
      gl.viewport(0, 0, toile.width, toile.height);
      dessiner();
    };
    new ResizeObserver(tailler).observe(duel);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !calme.matches) demarrer(); }).observe(duel);
    toile.addEventListener('webglcontextlost', () => racine.classList.add('sans-gl'));

    window.brackly.reveillerFond = () => { if (visible && !calme.matches) demarrer(); };
    window.brackly.fond = dessiner; // pendant l'ouverture, passages.js dessine lui-même chaque image
    peindre = () => {
      if (!calme.matches) return demarrer();
      Object.assign(etat, cible, { force: 0 });
      dessiner();
    };
    $('.pause').addEventListener('click', (ev) => {
      fige = !fige;
      ev.currentTarget.setAttribute('aria-pressed', fige);
      demarrer();
    });
    return true;
  }
  if (!lancerFond()) racine.classList.add('sans-gl');

  /* ---------- Sommaire ---------- */
  const sommaire = $('.sommaire'), ouvrir = $('.ouvrir-sommaire'), liens = $$('a', sommaire);
  const ailleurs = [$('main'), $('.pied'), $('.evitement'), $('.marque'), $('.entete .bouton')];
  function montrerSommaire(oui) {
    sommaire.hidden = !oui;
    ouvrir.setAttribute('aria-expanded', oui);
    if (!oui) return;
    // La section à l'écran est signalée.
    const ici = $$('main > * section, main > section').findLast((x) => { const r = x.getBoundingClientRect(); return !x.classList.contains('est-cache') && r.top <= innerHeight / 2 && r.bottom > innerHeight / 2; });
    liens.forEach((l) => l.toggleAttribute('aria-current', !!ici && l.hash === `#${ici.id}`));
    liens[0].focus();
  }
  ouvrir.addEventListener('click', () => montrerSommaire(sommaire.hidden));
  // Un clic ailleurs referme le menu.
  document.addEventListener('click', (ev) => { if (!sommaire.hidden && !sommaire.contains(ev.target) && !ouvrir.contains(ev.target)) montrerSommaire(false); });
  $('.sommaire__fermer').addEventListener('click', () => { montrerSommaire(false); ouvrir.focus(); });
  sommaire.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { montrerSommaire(false); ouvrir.focus(); } });
  liens.forEach((l) => l.addEventListener('click', (ev) => {
    montrerSommaire(false);
    const cible = $(l.hash), titre = $('h1, h2', cible);
    if (window.brackly.sauter) { ev.preventDefault(); window.brackly.sauter(cible, titre); return; }
    setTimeout(() => titre?.focus({ preventScroll: true }), 50);
  }));

  /* ---------- Effets liés au défilement ---------- */
  const zones = [$('.prix'), $('.final')];
  let prevu = false;
  function defiler() {
    prevu = false;
    const H = innerHeight;
    // Avec les passages, la position seule suffit : pas de mesure de la page à chaque image.
    if (racine.classList.contains('en-passages')) { entete.classList.toggle('est-colle', scrollY > H * 0.25); return; }
    entete.classList.toggle('est-colle', scrollY > 8 && (titre.getBoundingClientRect().top < 76 || scrollY > duel.offsetHeight - H * 0.7));
    if (calme.matches) return;
    for (const z of zones) {
      const r = z.getBoundingClientRect();
      if (r.top < H && r.bottom > 0) z.style.setProperty('--p', Math.max(0, Math.min(1, (H - r.top) / Math.min(H, r.height))).toFixed(3));
    }
  }
  const demander = () => { if (!prevu) { prevu = true; requestAnimationFrame(defiler); } };
  addEventListener('scroll', demander, { passive: true });
  addEventListener('resize', demander);
  defiler();

  /* ---------- L'arbre jouable (mêmes règles de tirage que le bot) ---------- */
  const arbre = $('.arbre');
  const reglages = $('.reglages');
  const champion = $('.champion');
  const NOMS = ['Kira', 'Nox', 'Vega', 'Toad', 'Lia', 'Max', 'Juno', 'Riko', 'Milo', 'Zed', 'Aya', 'Onyx', 'Pixel', 'Sora', 'Tao'];
  let tours = [], moi = 'Toi', minuteur = 0;

  const melanger = (l) => {
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    return l;
  };
  const places = (taille) => {
    let o = [1];
    while (o.length < taille) { const m = o.length * 2; o = o.flatMap((p) => [p, m + 1 - p]); }
    return o;
  };

  function tirer() {
    clearTimeout(minuteur);
    const nb = +reglages.joueurs.value;
    reglages.nombre.value = nb;
    moi = reglages.pseudo.value.trim() || 'Toi';
    const tires = melanger([{ nom: moi, toi: true }, ...NOMS.slice(0, nb - 1).map((nom) => ({ nom }))]);
    let taille = 2;
    while (taille < nb) taille *= 2;
    const p = places(taille).map((x) => tires[x - 1] ?? null);
    tours = [];
    for (let k = taille / 2; k >= 1; k /= 2) tours.push(Array.from({ length: k }, () => ({ j: [null, null], s: ['', ''], g: -1 })));
    tours[0].forEach((m, i) => { m.j = [p[2 * i], p[2 * i + 1]]; });
    champion.textContent = 'À qui la coupe ?';
    champion.classList.remove('est-sacre');
    construire();
    tours[0].forEach((m, i) => { if (!m.j[0] || !m.j[1]) { m.exempt = true; gagner(0, i, m.j[0] ? 0 : 1); } });
  }

  function construire() {
    const W = arbre.clientWidth, T = tours.length;
    const ailes = W >= 820 && T >= 3;
    const colonnes = ailes ? 2 * T - 1 : T;
    const col = W / colonnes;
    const boite = Math.min(col - (W < 600 ? 12 : 28), 210);
    const feuilles = tours[0].length / (ailes ? 2 : 1);
    const H = Math.max(feuilles * (W >= 820 ? Math.max(92, Math.min(112, (innerHeight - 500) / 4)) : 92), 200);
    const demi = W >= 820 ? 22 : 19;
    const pos = (t, i) => {
      const n = tours[t].length;
      if (!ailes || n === 1) return { x: (t + 0.5) * col, y: ((i + 0.5) / n) * H, sens: 1 };
      const droite = i >= n / 2;
      return { x: ((droite ? colonnes - 1 - t : t) + 0.5) * col, y: (((i % (n / 2)) + 0.5) / (n / 2)) * H, sens: droite ? -1 : 1 };
    };
    arbre.style.height = `${H}px`;
    let traits = '';
    const blocs = document.createDocumentFragment();
    tours.forEach((ms, t) => ms.forEach((m, i) => {
      const a = pos(t, i);
      if (t < T - 1) {
        const b = pos(t + 1, i >> 1);
        const x1 = a.x + (a.sens * boite) / 2, x2 = b.x - (a.sens * boite) / 2;
        const d = `M${x1} ${a.y}H${(x1 + x2) / 2}V${b.y + (i % 2 ? demi : -demi)}H${x2}`;
        traits += `<path pathLength="1" style="--d:${t}" d="${d}"/><path class="or" pathLength="1" data-m="${t}-${i}" d="${d}"/>`;
      }
      const bloc = document.createElement('div');
      bloc.className = 'match';
      bloc.style.cssText = `left:${a.x}px;top:${a.y}px;width:${boite}px;--d:${t};--i:${i % 4};--s:${a.sens}`;
      m.el = [0, 1].map((c) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.append(document.createElement('span'), document.createElement('span'));
        b.addEventListener('click', () => { if (m.g < 0 && m.j[0] && m.j[1]) gagner(t, i, c); });
        bloc.append(b);
        return b;
      });
      blocs.append(bloc);
    }));
    arbre.innerHTML = `<svg aria-hidden="true">${traits}</svg>`;
    arbre.append(blocs);
    tours.forEach((ms, t) => ms.forEach((m, i) => afficher(t, i)));
  }

  function afficher(t, i) {
    const m = tours[t][i];
    const jouable = m.g < 0 && m.j[0] && m.j[1];
    m.el.forEach((b, c) => {
      const j = m.j[c];
      b.className = 'joueur';
      b.classList.toggle('est-vide', !j);
      b.classList.toggle('est-toi', !!j?.toi);
      b.classList.toggle('a-gagne', m.g === c);
      b.classList.toggle('a-perdu', m.g >= 0 && m.g !== c);
      b.setAttribute('aria-disabled', !jouable);
      b.tabIndex = jouable ? 0 : -1;
      b.children[0].textContent = j ? j.nom : m.exempt ? 'exempt' : '…';
      b.children[1].textContent = m.s[c];
      b.setAttribute('aria-label', jouable ? `Victoire de ${j.nom}` : `${b.children[0].textContent} ${m.s[c]}`.trim());
    });
    $(`[data-m="${t}-${i}"]`, arbre)?.classList.toggle('est-passe', m.g >= 0);
  }

  function gagner(t, i, c) {
    const m = tours[t][i];
    m.g = c;
    if (!m.exempt) { m.s[c] = 2; m.s[1 - c] = Math.random() < 0.5 ? 0 : 1; }
    afficher(t, i);
    if (t < tours.length - 1) {
      tours[t + 1][i >> 1].j[i % 2] = m.j[c];
      afficher(t + 1, i >> 1);
      return;
    }
    champion.textContent = m.j[c].nom === 'Toi' ? 'Tu remportes le tournoi' : `${m.j[c].nom} remporte le tournoi`;
    champion.classList.add('est-sacre');
    feter(m.el[c]);
  }

  function feter(depuis) {
    if (calme.matches) return;
    const zone = $('.arene');
    const z = zone.getBoundingClientRect(), r = depuis.getBoundingClientRect();
    for (let k = 0; k < 60; k++) {
      const e = document.createElement('i');
      e.className = 'eclat';
      e.style.cssText = `left:${r.left - z.left + r.width / 2}px;top:${r.top - z.top}px`;
      zone.append(e);
      const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 420;
      const x = Math.cos(a) * v, y = Math.sin(a) * v * 0.7 - 120, tour = Math.random() * 900 - 450;
      e.animate([
        { transform: 'translate(0,0) scale(.3)', opacity: 1 },
        { transform: `translate(${x}px,${y}px) rotate(${tour}deg)`, opacity: 1, offset: 0.45, easing: 'cubic-bezier(.4,0,1,1)' },
        { transform: `translate(${x * 1.15}px,${y + 420}px) rotate(${tour * 1.6}deg)`, opacity: 0 },
      ], { duration: 1500 + Math.random() * 900, easing: 'cubic-bezier(.16,1,.3,1)' }).onfinish = () => e.remove();
    }
  }

  // Joue les matchs restants, un par un ; le visiteur gagne les siens.
  function jouerSeul(jusquAu = Infinity) {
    clearTimeout(minuteur);
    for (let t = 0; t < tours.length && t <= jusquAu; t++) {
      const i = tours[t].findIndex((m) => m.g < 0 && m.j[0] && m.j[1]);
      if (i < 0) continue;
      const toi = tours[t][i].j.findIndex((j) => j.toi);
      gagner(t, i, toi >= 0 ? toi : Math.random() < 0.5 ? 0 : 1);
      minuteur = setTimeout(() => jouerSeul(jusquAu), calme.matches ? 0 : 190);
      return;
    }
  }

  reglages.addEventListener('submit', (ev) => { ev.preventDefault(); tirer(); });
  reglages.joueurs.addEventListener('input', tirer);
  reglages.pseudo.addEventListener('input', () => {
    moi = reglages.pseudo.value.trim() || 'Toi';
    tours.flat().forEach((m) => m.j.forEach((j) => { if (j?.toi) j.nom = moi; }));
    tours.forEach((ms, t) => ms.forEach((m, i) => afficher(t, i)));
  });
  $('[data-auto]').addEventListener('click', () => {
    if (tours.at(-1)[0].g >= 0) tirer();
    if (arbre.getBoundingClientRect().top > innerHeight * 0.5) arbre.scrollIntoView({ block: 'start', behavior: calme.matches ? 'auto' : 'smooth' });
    jouerSeul();
  });
  let largeur = 0;
  new ResizeObserver(() => {
    if (arbre.clientWidth === largeur) return;
    largeur = arbre.clientWidth;
    if (tours.length) construire();
  }).observe(arbre);
  tirer();
  // À l'arrivée sur l'arbre, le premier tour se joue sous les yeux du visiteur.
  const guet = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    guet.disconnect();
    if (tours.length > 2 && tours[0].every((m) => m.g < 0)) jouerSeul(0);
  }, { threshold: 0.35 });
  if (calme.matches) guet.observe(arbre);
  else $('.arene').addEventListener('entree', () => setTimeout(() => { if (tours.length > 2 && tours[0].every((m) => m.g < 0)) jouerSeul(0); }, 1500));
})();
