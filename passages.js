// Brackly : les passages d'une section à l'autre.
// Le défilement reste libre : entre deux sections, chaque passage suit la molette ou le doigt,
// on peut s'arrêter à n'importe quel moment, revenir en arrière, ou filer plus loin.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const $ = (s, r = document) => r.querySelector(s);
  const racine = document.documentElement;
  const duel = $('.duel'), salon = $('.salon'), cale = $('.salon__cale'), arene = $('.arene'), prix = $('.prix'), questions = $('.questions'), fin = $('.final');
  const monde = window.brackly;
  const borner = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const part = (v, a, b) => borner((v - a) / (b - a));
  const doux = (t) => t * t * (3 - 2 * t);
  const sortie = (t) => 1 - (1 - t) ** 3;
  const rebond = (t) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
  const mel = (a, b, t) => a + (b - a) * t;
  const ROUGE = '#d92a1c', BLEU = '#2350e0', OR = '#ffb547', ENCRE = '#0d0b16';

  // Le voile dessine les panneaux, par-dessus les sections.
  const voile = document.createElement('canvas');
  voile.className = 'voile';
  voile.setAttribute('aria-hidden', 'true');
  document.body.append(voile);
  const x = voile.getContext('2d');
  let L = 0, H = 0, dpr = 1;

  // Chaque section est entourée de deux cales : pendant la longueur d'une cale, elle reste épinglée,
  // et la section voisine se superpose à elle le temps du passage.
  const sections = [duel, salon, arene, prix, questions, fin];
  const boites = sections.map((s) => {
    const d = document.createElement('div');
    d.className = `tenue tenue--${s.classList[0]}`;
    s.before(d);
    const vide = () => { const c = document.createElement('div'); c.className = 'tenue__cale'; return c; };
    d.append(vide(), s, vide());
    return d;
  });

  /* ---------- Les passages ---------- */
  const polygone = (pts) => { x.beginPath(); pts.forEach((p) => x.lineTo(p[0], p[1])); x.closePath(); x.fill(); };

  // Sortir une section de la page le temps d'un passage, sans que le reste bouge.
  const detacher = (s, haut, style) => {
    const b = boites[sections.indexOf(s)];
    if (!b.style.height) b.style.height = `${b.offsetHeight}px`;
    Object.assign(s.style, { position: 'fixed', inset: `${haut}px auto auto 0`, width: `${L}px`, zIndex: 5 }, style);
  };
  const rattacher = (s) => { s.removeAttribute('style'); s.style.setProperty('--haut', `${s.offsetHeight}px`); boites[sections.indexOf(s)].style.height = ''; };

  // 1. Le rouge et le bleu se séparent.
  const [campR, campB] = duel.querySelectorAll('.camp'), textes = duel.querySelectorAll('.duel__texte, .duel__statut, .pause');
  function dechirure(q) {
    if (q <= 0 || q >= 1) {
      monde.ouvre = 0;
      rattacher(duel);
      for (const e of [campR, campB, ...textes]) e.style.cssText = '';
      return;
    }
    if (duel.style.position !== 'fixed') {
      detacher(duel, Math.min(0, H - duel.offsetHeight), { background: 'none' });
      for (const e of [campR, campB, ...textes]) e.style.willChange = 'transform, opacity';
    }
    const e = part(q, 0.06, 1) ** 2 * (L / H / 2 + 0.42);
    monde.ouvre = e;
    monde.fond?.();
    campR.style.transform = `translateX(${-e * H}px)`;
    campB.style.transform = `translateX(${e * H}px)`;
    const o = 1 - part(q, 0, 0.3);
    for (const t of textes) { t.style.opacity = o; t.style.transform = `scale(${0.85 + 0.15 * o})`; }
  }

  // 2. Discord passe en plein écran, puis un Alt+Tab amène la page suivante.
  const objet = [...document.querySelectorAll('.pas__objet')].at(-1), entete = $('.entete');
  const bureau = document.createElement('div');
  bureau.className = 'bureau';
  bureau.inert = true;
  bureau.setAttribute('aria-hidden', 'true');
  bureau.innerHTML = '<div class="bureau__panneau"></div><span class="bureau__nom">Discord</span><span class="bureau__nom">Brackly</span><div class="bureau__touches"><kbd>Alt</kbd><kbd>Tab</kbd></div><div class="bureau__fenetre"><div class="bureau__discord"></div></div>';
  cale.append(bureau);
  const copie = $('.bureau__discord', bureau), cadre = copie.parentNode, panneau = $('.bureau__panneau', bureau), noms = bureau.querySelectorAll('.bureau__nom'), touches = bureau.querySelectorAll('kbd');
  const discrets = [...document.querySelectorAll('.pas:last-child .pas__texte, .reperes, .salon__lignes')];
  let police = 0; // taille du texte sur l'ordinateur, par rapport au plein écran
  // La fenêtre copiée est en trois morceaux : quand elle s'agrandit, l'en-tête reste en haut et les messages en bas.
  let morceaux = [];
  function copier() {
    const app = $('.app', objet), c = app.cloneNode(true);
    $('.fenetre', c)?.remove();
    copie.replaceChildren(c);
    cadre.replaceChildren(copie);
    police = parseFloat(getComputedStyle(app).fontSize) / parseFloat(getComputedStyle(c).fontSize);
    const tete = $('.chat__tete', c), moi = $('.pc__moi', c), place = (e) => { const a = c.getBoundingClientRect(), b = e.getBoundingClientRect(), k = a.width / L || 1; return [(b.left - a.left) / k, (b.top - a.top) / k, (b.right - a.left) / k, (b.bottom - a.top) / k]; };
    // Une seule copie : trois, c'était trop lourd pour les petites machines.
    morceaux = [[copie, 1]];
    pret = true;
  }
  let pret = false;
  function altTab(q) {
    const entre = q > 0 && q < 1, z = entre ? q * 1.7 : 0;
    if (z < 0.4 || !entre) { monde.plongee = Math.min(1, z); monde.reveiller(); }
    const o = entre ? 1 - part(z, 0, 0.2) : '';
    for (const e of discrets) e.style.opacity = o;
    bureau.style.display = entre ? 'block' : '';
    entete.style.translate = entre ? `0 ${-105 * (doux(part(q, 0.2, 0.34)) - doux(part(q, 0.93, 1)))}%` : '';
    if (!entre) { objet.style.opacity = ''; rattacher(arene); if (q <= 0) pret = false; return; }
    const r = monde.ecran();
    if (arene.style.position !== 'fixed') {
      if (!pret) copier();
      detacher(arene, 0, { height: `${H}px`, minHeight: 0, overflow: 'hidden', transformOrigin: '0 0', willChange: 'transform, opacity' });
    }

    // L'écran de l'ordinateur grandit jusqu'à remplir la page.
    const K = L / r.l, e = doux(part(q, 0.1, 0.4)), a = K > 1.001 ? (K ** e - 1) / (K - 1) : e;
    const g = { x: r.x * (1 - a), y: r.y * (1 - a), l: mel(r.l, L, a), h: mel(r.h, H, a) };
    objet.style.opacity = 1 - part(q, 0.1, 0.16);

    // Alt+Tab : les deux fenêtres côte à côte, la sélection passe de l'une à l'autre.
    const grand = L > 800, m = grand ? 0.34 : 0.42, ecart = L * (grand ? 0.04 : 0.05), v = { y: (H - H * m) / 2, l: L * m, h: H * m };
    const gx = (L - 2 * v.l - ecart) / 2, dx = gx + v.l + ecart;
    const recul = sortie(part(q, 0.5, 0.62)), choix = sortie(part(q, 0.68, 0.73)), arrive = sortie(part(q, 0.53, 0.64)), ouvre = doux(part(q, 0.8, 0.98));
    bureau.classList.toggle('est-ouvert', q > 0.42);
    const visible = part(q, 0.53, 0.6) * (1 - part(q, 0.8, 0.86)), bord = grand ? 32 : 12;
    panneau.style.cssText = `left:${gx - bord}px;top:${v.y - bord - 36}px;width:${2 * (v.l + bord) + ecart}px;height:${v.h + 2 * bord + 36}px;opacity:${visible}`;
    noms.forEach((n, k) => { n.style.cssText = `left:${k ? dx : gx}px;top:${v.y - 38}px;width:${v.l}px;opacity:${visible}`; });
    touches[0].classList.toggle('bas', q > 0.5 && q < 0.79);
    touches[1].classList.toggle('bas', (q > 0.515 && q < 0.56) || (q > 0.67 && q < 0.71));
    touches[0].parentNode.style.opacity = part(q, 0.46, 0.5) * (1 - part(q, 0.8, 0.86));

    // Fenêtre Discord
    const s = mel(mel(police, 1, a), m, recul), coin = mel(mel(r.r, 0, a), 12, recul);
    const bx = mel(g.x, gx, recul), bas = mel(g.y + g.h, v.y + v.h, recul), vl = mel(g.l / mel(police, 1, a), L, recul), vh = mel(g.h / mel(police, 1, a), H, recul);
    cadre.style.opacity = part(q, 0.07, 0.1);
    const kw = (vl * s) / L, kh = (vh * s) / H;
    cadre.style.transform = `translate(${bx}px, ${bas - vh * s}px) scale(${kw}, ${kh})`;
    cadre.style.borderRadius = `${coin / kw}px / ${coin / kh}px`;
    for (const [e, bas] of morceaux) e.style.transform = `translateY(${bas ? ((vh - H) * s) / kh : 0}px) scale(${s / kw}, ${s / kh})`;

    // Fenêtre Brackly : la vraie section suivante
    const t = mel(m * (0.8 + 0.2 * arrive), 1, ouvre), cx = mel(dx + v.l / 2, L / 2, ouvre), cy = H / 2;
    arene.style.transform = `translate(${cx - (L * t) / 2}px, ${cy - (H * t) / 2}px) scale(${t})`;
    arene.style.opacity = part(q, 0.53, 0.6);
    arene.style.borderRadius = `${(12 * (1 - ouvre)) / t}px`;

    // Cadre de sélection
    const f = visible * part(q, 0.57, 0.6);
    if (f > 0) {
      const p = new Path2D(), o = 8;
      p.roundRect(mel(gx, dx, choix) - o, v.y - o, v.l + 2 * o, v.h + 2 * o, 18);
      x.strokeStyle = OR;
      for (const [l, al] of [[16, 0.1], [9, 0.2], [4, 1]]) { x.lineWidth = l; x.globalAlpha = al * f; x.stroke(p); }
      x.globalAlpha = 1;
    }
  }

  // 2 bis. Le rouge et le bleu balaient l'écran en biais, l'or à la jointure : simple et léger.
  function balayage(q) {
    const fermer = doux(part(q, 0, 0.45)), ouvrir = doux(part(q, 0.55, 1)), p = L * 0.18;
    const g = -p + (L / 2 + p) * fermer, d = L + p - (L / 2 + p) * fermer, h = (H + 100) * ouvrir;
    x.fillStyle = ROUGE;
    polygone([[-10, h - 10], [g + p / 2, h - 10], [g - p / 2, H + 110], [-10, H + 110]]);
    x.fillStyle = BLEU;
    polygone([[L + 10, h - 10], [d + p / 2, h - 10], [d - p / 2, H + 110], [L + 10, H + 110]]);
    const choc = part(q, 0.4, 0.5) * (1 - ouvrir);
    if (!choc) return;
    x.strokeStyle = OR; x.lineWidth = 6; x.globalAlpha = choc;
    x.beginPath(); x.moveTo(L / 2 + p / 2, h - 10); x.lineTo(L / 2 - p / 2, H + 110); x.stroke();
    x.globalAlpha = 1;
  }

  // 3. Les deux camps s'emboîtent : ils sont d'accord, l'or jaillit de la jointure.
  function accord(q) {
    const n = 7, d = Math.min(64, L * 0.085), h = (H + 120) / n, f = doux(part(q, 0, 0.4)), o = part(q, 0.54, 1) ** 2 * (3 - 2 * part(q, 0.54, 1)) * (L / 2 + 2 * d);
    const dents = (cx) => {
      const p = [];
      for (let i = 0; i < n; i++) { const v = cx + (i % 2 ? d : -d) * 0.5; p.push([v, i * h - 10], [v, (i + 1) * h - 10]); }
      return p;
    };
    const gauche = dents(o ? L / 2 - o : -d + (L / 2 + d) * f), droite = dents(o ? L / 2 + o : L + d - (L / 2 + d) * f);
    x.fillStyle = ROUGE;
    polygone([[-200, -10], ...gauche, [-200, H + 120]]);
    x.fillStyle = BLEU;
    polygone([[L + 200, -10], ...droite, [L + 200, H + 120]]);
    const choc = part(q, 0.38, 0.46);
    if (!choc) return;
    x.strokeStyle = OR;
    for (const bord of o ? [gauche, droite] : [gauche]) {
      for (const [l, a] of [[18, 0.12], [9, 0.25], [4, 1]]) {
        x.lineWidth = l; x.globalAlpha = a * choc;
        x.beginPath(); bord.forEach((p) => x.lineTo(p[0], p[1])); x.stroke();
      }
    }
    x.globalAlpha = 1;
  }

  // 4. Les questions arrivent en bulles de discussion, qui gonflent jusqu'à remplir l'écran.
  function bulles(q, sens) {
    const nc = L > 800 ? 4 : 2, nl = L > 800 ? 3 : 5, cl = L / nc, ch = (H + 100) / nl;
    const gonfle = doux(part(q, 0.52, 1)), fond = sens > 0 ? ROUGE : OR;
    for (let i = 0; i < nc * nl; i++) {
      const rang = (i * 7 + 3) % (nc * nl), debut = (rang / (nc * nl)) * 0.45, t = rebond(part(q, debut, debut + 0.22));
      if (q <= debut) continue;
      const cote = rang % 2 ? 1 : -1, l = (cl / 2) * (0.66 + (rang % 3) * 0.1 + gonfle * 1.1) * t, h = (ch / 2) * (0.42 + (rang % 2) * 0.12 + gonfle * 1.5) * t;
      const cx = ((i % nc) + 0.5) * cl, cy = (Math.floor(i / nc) + 0.5) * ch + (1 - t) * 60, r = Math.min(30, l, h), pt = cx + cote * (l - r);
      x.fillStyle = fond;
      x.beginPath();
      x.roundRect(cx - l, cy - h, 2 * l, 2 * h, r);
      x.fill();
      x.beginPath();
      x.moveTo(pt + cote * 10 * t, cy + h + 20 * t); x.lineTo(pt - cote * 22 * t, cy + h - 1); x.lineTo(pt + cote * 8 * t, cy + h - r); x.closePath();
      x.fill();
    }
    // Quelqu'un écrit…
    x.fillStyle = sens > 0 ? '#fff' : ENCRE;
    for (let i = 0; i < nc * nl; i++) {
      const rang = (i * 7 + 3) % (nc * nl), debut = (rang / (nc * nl)) * 0.45, t = rebond(part(q, debut, debut + 0.22)), o = borner(t) * (1 - part(q, 0.52, 0.72));
      if (q <= debut || !o) continue;
      const h = (ch / 2) * (0.42 + (rang % 2) * 0.12) * t, cx = ((i % nc) + 0.5) * cl, cy = (Math.floor(i / nc) + 0.5) * ch + (1 - t) * 60;
      for (let k = 0; k < 3; k++) {
        x.globalAlpha = o * (0.45 + 0.55 * Math.abs(Math.sin(q * 14 - k * 0.9 + rang)));
        x.beginPath(); x.arc(cx + (k - 1) * h * 0.42, cy, Math.max(0, h * 0.12), 0, 7); x.fill();
      }
    }
    x.globalAlpha = 1;
  }

  // 5. Un tournoi de bandes : la moitié est éliminée à chaque tour, la dernière devient la barre or du logo.
  const barre = $('.final__marque path:nth-child(3)');
  let arrivee = null;
  function logo() {
    const m = barre.getScreenCTM(), pt = (n) => barre.getPointAtLength(n * barre.getTotalLength()).matrixTransform(m);
    const a = pt(0), b = pt(1), e = parseFloat(getComputedStyle(barre).strokeWidth) * m.d;
    return [Math.min(a.x, b.x), a.y - e / 2, Math.abs(b.x - a.x), e];
  }
  function elimination(q, sens) {
    const bits = L > 800 ? 4 : 3, n = 2 ** bits, gagnant = n / 2 + 1, h = (H + 100) / n, retour = sens < 0;
    if (retour) q *= 0.76;
    if (q < 0.78) {
      x.fillStyle = retour ? ROUGE : ENCRE;
      for (let i = 0; i < n; i++) {
        let tour = 0;
        while (tour < bits && ((i >> tour) & 1) === ((gagnant >> tour) & 1)) tour++;
        if (tour === bits && !retour) continue;
        const debut = [0, 0.2, 0.38, 0.54, 0.56][tour] + (i / n) * 0.04, t = doux(part(q, debut, debut + 0.16));
        if (t > 0) x.fillRect(i % 2 ? L - t * L : 0, i * h - 0.6, t * L, h + 1.2);
      }
    }
    if (retour) return;
    const e = doux(part(q, 0.8, 0.98)), g = sortie(part(q, 0.6, 0.74)) * L;
    if (e > 0) arrivee ??= logo(); else arrivee = null;
    x.fillStyle = OR;
    if (g > 0) x.fillRect(...[0, gagnant * h, g, h].map((v, k) => (e > 0 ? mel(v, arrivee[k], e) : v)));
  }

  /* ---------- Les passages suivent le défilement ---------- */
  // longueur : en hauteurs d'écran ; repos : un temps immobile sur la section avant que le passage commence ; bascule : quand la section suivante se montre, sous le voile ; entree : l'arrivée de son contenu.
  const PASSAGES = [
    { fn: dechirure, longueur: 0.9, bascule: 0 },
    { fn: balayage, longueur: 1.2, bascule: 0.5, entree: 0.55 },
    { fn: accord, longueur: 1.2, bascule: 0.5, entree: 0.6 },
    { fn: bulles, longueur: 1, bascule: 1, entree: 1 },
    { fn: elimination, longueur: 1.3, repos: 0.8, bascule: 0.78, entree: 0.78 },
  ];
  racine.classList.add('en-passages');

  // Les titres arrivent mot par mot.
  for (const h of [arene, prix, questions, fin].map((s) => $('h2', s))) {
    let k = 0;
    h.innerHTML = h.textContent.split(' ').map((m) => `<span class="mot" style="--k:${k++}"><span>${m}</span></span>`).join(' ');
  }
  function entrer(s) {
    if (s.classList.contains('est-entre')) return;
    s.classList.add('est-entre');
    s.dispatchEvent(new Event('entree'));
  }

  // Le salon : une hauteur d'écran (ETAPE) par étape, et un palier immobile autour de chacune.
  const ETAPE = 0.9, BOUT = 4.3;
  let debuts = [], fins = [], Z = [], etape = 0;
  const aller = (y) => { if (Math.abs(scrollY - y) > 0.5) scrollTo({ top: y, behavior: 'instant' }); };
  const detache = (s) => s.style.position === 'fixed';
  const reperes = () => sections.flatMap((_, k) => [debuts[k], fins[k]]);
  // Où en est-on : le morceau de page (section ou passage) et la part parcourue.
  function ou(y) {
    const p = reperes();
    for (let i = p.length - 1; i >= 0; i--) if (y >= p[i]) return [i, i === p.length - 1 ? y - p[i] : (y - p[i]) / Math.max(1, p[i + 1] - p[i])];
    return [0, 0];
  }
  const cible = (s) => debuts[sections.indexOf(s)];

  // Une hauteur d'écran (100svh), mesurée sur un repère invisible.
  const mesure = document.createElement('div');
  mesure.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:100svh;visibility:hidden;pointer-events:none';
  document.body.append(mesure);
  function mesurer() {
    if (sections.some(detache)) return; // un passage est en cours : on garde les mesures
    const avant = debuts.length ? ou(scrollY) : null;
    H = mesure.offsetHeight; L = racine.clientWidth;
    dpr = 1;
    voile.width = L * dpr; voile.height = (H + 100) * dpr;
    voile.style.height = `${H + 100}px`;
    etape = ETAPE * H;
    Z = PASSAGES.map((p) => Math.round((p.longueur + (p.repos ?? 0)) * H));
    boites.forEach((b, k) => {
      b.firstChild.style.height = `${k ? Z[k - 1] : 0}px`;
      b.lastChild.style.height = `${k < 5 ? Z[k] : 0}px`;
      b.style.marginTop = k ? `${-(Z[k - 1] + H)}px` : '';
    });
    sections.forEach((s) => s.style.setProperty('--haut', `${s.offsetHeight}px`));
    debuts = boites.map((b, k) => b.getBoundingClientRect().top + scrollY + (k ? Z[k - 1] : 0));
    fins = sections.map((s, k) => debuts[k] + Math.max(0, s.offsetHeight - H));
    if (avant) {
      const p = reperes(), [i, f] = avant;
      aller(i === p.length - 1 ? p[i] + f : p[i] + f * (p[i + 1] - p[i]));
    }
    rendre(true);
  }

  // À chaque image où la page a bougé : chaque passage prend la position qui correspond au défilement.
  const derniers = PASSAGES.map(() => NaN);
  function rendre(force) {
    if (!debuts.length) return;
    const y = scrollY;
    if (monde.prepare && y > 8) { clearTimeout(minuteur); preparer([]); }
    // q : la part du passage déjà faite (à un demi-pixel près, pour tomber juste aux deux bouts).
    const qs = PASSAGES.map((p, k) => { const a = fins[k] + Math.round((p.repos ?? 0) * H), d = debuts[k + 1] - a, q = (y - a) / d; return y <= a + 0.5 ? Math.min(0, q) : y >= debuts[k + 1] - 0.5 ? Math.max(1, q) : q; });

    // Le fond de l'accueil s'arrête quand le salon le couvre.
    const couvert = qs[0] >= 1;
    if (couvert !== !!monde.couvert) { monde.couvert = couvert; if (!couvert) monde.reveillerFond?.(); }
    // La copie de Discord pour l'Alt+Tab se prépare pendant qu'on lit la dernière étape, pas au premier coup de molette.

    // D'abord les passages qu'on vient de quitter reprennent leur état de repos, puis celui en cours se dessine.
    let actif = -1;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    PASSAGES.forEach((p, k) => {
      const q = borner(qs[k]);
      if (q > 0 && q < 1) actif = k;
      else if (q !== derniers[k] || force) { derniers[k] = q; p.fn(q, 1); }
    });
    x.clearRect(0, 0, L, H + 100);
    if (actif >= 0) { derniers[actif] = borner(qs[actif]); PASSAGES[actif].fn(derniers[actif], 1); }
    voile.style.display = actif >= 0 ? 'block' : 'none';

    // La section suivante reste invisible tant que le voile ne la couvre pas.
    sections.forEach((s, k) => {
      if (!k) return;
      const p = PASSAGES[k - 1], q = qs[k - 1];
      s.classList.toggle('est-cache', !(q > 0 && q >= p.bascule));
      if (q > 0 && q >= (p.entree ?? 0)) entrer(s); else if (q <= 0) s.classList.remove('est-entre');
    });
    fin.classList.toggle('est-pose', qs[4] >= 1);
  }
  let rafR = 0;
  const bientot = () => { if (!rafR) rafR = requestAnimationFrame(() => { rafR = 0; rendre(); }); };

  // Le sommaire : un rideau sombre, la page change de section dessous, le rideau se lève.
  const rideau = document.createElement('div');
  rideau.className = 'rideau';
  document.body.append(rideau);
  monde.sauter = (s, titre) => {
    if (!sections.includes(s)) return;
    rideau.classList.add('est-tire');
    setTimeout(() => {
      clearTimeout(minuteur);
      if (monde.prepare) preparer([]);
      aller(cible(s));
      rendre();
      titre?.focus({ preventScroll: true });
      history.replaceState(null, '', `#${s.id}`);
      requestAnimationFrame(() => rideau.classList.remove('est-tire'));
    }, 230);
  };
  // Les repères du salon (et l'étape suivante après une action réussie) : la page y glisse.
  monde.aller = (j) => scrollTo({ top: debuts[1] + (j < 4 ? j : 4.05) * etape, behavior: 'smooth' });
  const lien = () => {
    const s = sections.find((e) => e.id && `#${e.id}` === location.hash);
    if (s) { aller(cible(s)); rendre(); }
  };
  // Au clavier, entrer dans une section encore cachée y amène la page.
  sections.forEach((s, k) => s.addEventListener('focusin', (ev) => {
    if (scrollY >= debuts[k] - 1 && scrollY <= fins[k] + 1) return;
    aller(cible(s)); rendre();
    ev.target.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }));
  let rafM = 0;
  const ro = new ResizeObserver(() => { if (!rafM) rafM = requestAnimationFrame(() => { rafM = 0; mesurer(); }); });
  [mesure, ...sections].forEach((e) => ro.observe(e));
  addEventListener('scroll', bientot, { passive: true });
  addEventListener('hashchange', lien);
  addEventListener('load', () => { mesurer(); lien(); });

  // Le salon est dessiné une première fois, invisible, pendant qu'on lit le haut de page :
  // son arrivée ne saccade plus.
  let minuteur = 0;
  function preparer(etapes) {
    const suite = etapes.length > 0 && scrollY < 8 && !sections.some(detache);
    monde.prepare = suite;
    cale.style.cssText = suite ? 'position:fixed;inset:0 0 auto;opacity:0.004;pointer-events:none' : '';
    monde.essai(suite ? etapes[0] : 0);
    if (!suite) monde.revoir?.();
    if (suite) minuteur = setTimeout(preparer, 160, etapes.slice(1));
  }

  // Les étapes du salon apparaissent en fondu, une fois, quand elles arrivent à l'écran.
  const vu = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('est-vu'); vu.unobserve(e.target); } }), { rootMargin: '0px 0px -15% 0px' });
  salon.querySelectorAll('.pas').forEach((p) => vu.observe(p));

  /* ---------- Relief sous la souris ---------- */
  addEventListener('pointermove', (ev) => {
    if (ev.pointerType !== 'mouse') return;
    // Seulement sur les deux sections qui s'en servent : changer la racine recalculait toute la page.
    for (const s of [prix, fin]) { s.style.setProperty('--mx', (ev.clientX / innerWidth - 0.5).toFixed(3)); s.style.setProperty('--my', (ev.clientY / innerHeight - 0.5).toFixed(3)); }
  }, { passive: true });
  mesurer();
})();
