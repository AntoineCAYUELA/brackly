# Plan

## Flags

- D1 · **grill-me** · dépôt [mattpocock/skills](https://github.com/mattpocock/skills) (auteur vérifié : Matt Pocock) · 1,6 M installations (skills.sh) · Fait poser à Claude des séries de questions numérotées, chacune avec sa réponse recommandée, jusqu'à ce que chaque décision du plan soit tranchée. · Décision : **maintenant**, pour challenger mon plan.
- D1 · **stripe-best-practices** (skill officiel Stripe) · dépôt [stripe/ai](https://github.com/stripe/ai) (auteur vérifié : organisation Stripe) · 105,2 K installations (skills.sh) · Fait suivre à Claude les bonnes pratiques Stripe à jour pour intégrer le paiement (Checkout Sessions, webhooks obligatoires, clé API restreinte, sandbox de test). · Décision : **maintenant**, pour le paiement de cet après-midi.
- D1 · **hyperframes** · dépôt [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) (auteur vérifié : organisation HeyGen) · 1,8 M installations (skills.sh) · Fait écrire à Claude une vidéo en HTML animé, puis la rend en MP4 avec la CLI HyperFrames. · Décision : **plus tard**, pour ma vidéo de lundi.

## Bot Brackly : version 1 (validé le 02/12/2026)


### 1. Ce qu'on construit
Brackly, un bot Discord de tournois, en version 1 :
- inscription en un clic, avec un **check-in** facultatif ;
- un **arbre automatique** en élimination simple (2 à 16 joueurs, tirage au sort, exempts automatiques), affiché en message texte mis à jour en place ;
- un **score confirmé par les deux joueurs**, avec litige tranché par les modos.

Ensuite, dans cet ordre (choix A) : **image de l'arbre**, puis le format **poules**, puis la **double élimination**. Reportées : voir « Plus tard » plus bas.
Hors version 1 : tout le Premium, l'ELO, les rappels en MP, les équipes, la validation automatique après délai, les têtes de série.

### 2. Les commandes et les écrans (dans Discord)
| Qui | Quoi | Ce qu'il voit |
|---|---|---|
| Orga (« Gérer le serveur ») | `/tournoi nom:… [jeu] [format BO1/BO3]` | Le message du tournoi : nom, jeu, inscrits (x/16), boutons |
| Joueur | **S'inscrire / Se désinscrire** | Son nom ajouté ou retiré de la liste (fermé à 16) |
| Orga | **Ouvrir le check-in** (facultatif) | Bouton **Je suis là** pour les inscrits, compteur des présents |
| Orga | **Lancer le tournoi** | L'arbre : `Quarts : ✅ Kira 2–1 Nox · ⏳ Vega vs Toad · ⚠️ Lia vs Max` + les exempts annoncés |
| Joueur d'un match | **Déclarer mon score** | Une petite fenêtre « Mon score / Score adverse » |
| Adversaire | **Confirmer / Contester** | ✅ : l'arbre avance. ⚠️ : le match passe en litige |
| Modo ou orga | **Victoire de X / Victoire de Y** | Litige ou adversaire silencieux tranché, l'arbre avance |
| Orga | **Annuler** | Tournoi annulé, salon libéré |
| Tous | Fin | Annonce du vainqueur 🏆 |

Un bouton réservé cliqué par la mauvaise personne affiche un message visible par elle seule (« Réservé à l'orga et aux modos », « Ce n'est pas ton match »). Un seul tournoi actif par salon.

### 3. L'approche technique (en clair)
- **Interactions Endpoint sur Vercel** : Discord appelle l'adresse `https://<ton-site>/api/discord` à chaque commande ou clic. Le bot se réveille, répond en moins de 3 secondes, puis se rendort. Rien ne tourne en permanence, donc rien à payer ni à surveiller.
- **Sécurité** : chaque appel est vérifié avec la clé publique Discord (signature), sinon il est refusé. C'est exigé par Discord.
- **Mémoire** : Upstash Redis (base de données gratuite, ajoutée depuis Vercel). Un tournoi = une fiche, lue puis réécrite à chaque clic.
- **Langage** : JavaScript (Node.js), avec très peu de dépendances (`@upstash/redis`, puis plus tard la bibliothèque d'image de Vercel `@vercel/og`).
- **Fichiers** : tout le bot va dans `api/` (l'adresse), `lib/` (les règles : arbre, scores, check-in) et `tests/`. On ajoute `package.json` et `.env.example`. **Aucune modification** de index.html, style.css, partage.png ni des favicons. Après chaque déploiement, je vérifie que la page vitrine est identique à l'octet près.
- **Image de l'arbre** (étape 4) : une adresse `/api/arbre.png` dessine l'arbre à la demande, et le message texte l'affiche en dessous.
- **Tests** : des tests automatiques simulent un tournoi complet de 2 à 16 joueurs (exempts, litiges, faux clics), avant le test réel dans un serveur Discord.

Limites gratuites vérifiées le 02/12/2026 (elles peuvent changer) :
- Upstash : 500 000 commandes par mois, 256 Mo. Un clic fait environ 2 commandes, donc des centaines de tournois par mois.
- Vercel Hobby : 1 million d'appels par mois.

⚠️ **Point à savoir :** l'offre Vercel Hobby est réservée à un **usage non commercial**. Pour le lancement gratuit, ça passe. Le jour où le Premium est payant (et la page Stripe de cet après-midi est déjà une forme de vente), il faudra passer sur Vercel Pro (payant) ou héberger le bot ailleurs. C'est à décider plus tard, mais il ne faut pas l'ignorer.

### 4. La difficulté
- Étapes 1 à 3 (le cœur) : **moyenne**. Le plus délicat, c'est l'arbre avec exempts et les droits sur les boutons.
- Étape 4 (image) : **moyenne**.
- Étape 5 (poules) : **simple à moyenne**.
- Étape 6 (double élimination) : **ambitieuse**. C'est elle qui saute si le temps manque avant lundi.

### 5. Ce dont j'ai besoin de toi
À ton retour de pause, ~10 min, je te guide clic par clic :
1. **Discord Developer Portal** (gratuit) : créer l'application « Brackly ». Secrets : ID d'application, clé publique, token du bot. Tu les colles dans `.env` (jamais dans le dépôt) et dans les réglages Vercel.
2. **Upstash Redis via le Marketplace Vercel** (gratuit) : un clic sur « Add ». Vercel ajoute lui-même l'URL et le token.
3. **Un serveur Discord de test**, avec toi et un 2e compte (ou un ami), pour jouer un vrai match. C'est la règle 6 du CLAUDE.md.
4. Coller l'adresse `/api/discord` dans le champ « Interactions Endpoint URL » du portail Discord.

### 6. Les étapes
Pendant ta pause, je construis les étapes 1 à 3 et je les contrôle avec les tests automatiques (un commit par étape). Je m'arrête quand il faut tes comptes. Ensuite, les contrôles réels se font avec toi dans Discord.

| # | Étape | Ton contrôle (moins d'une minute) | État |
|---|---|---|---|
| 1 | **Fondations + inscription** : adresse sécurisée, `/tournoi`, S'inscrire/Se désinscrire, plafond 16, Annuler | Sur ton téléphone, tape `/tournoi nom:Test`, clique sur S'inscrire : ton nom apparaît (1/16). Ouvre la page vitrine : elle est inchangée. | ✅ validée en réel (02/12/2026) |
| 2 | **Check-in + lancement + arbre texte** : tirage au sort, exempts | Ouvre le check-in, clique sur Je suis là avec 2 comptes, puis Lancer : l'arbre s'affiche avec ⏳. | ✅ validée en réel (02/12/2026) |
| 3 | **Scores confirmés + litiges + vainqueur** | Déclare 2-1, l'autre compte confirme : ✅ et 🏆. Refais-le en contestant : ⚠️, puis tranche avec Victoire de X. | ✅ validée en réel (02/12/2026) |

Bot en ligne : `https://www.creneli.fr/api/discord`. Phase 4 (finitions) non faite : décision du 02/12/2026 de passer directement à la phase 5 (README.md).

### Plus tard
Reportées le 02/12/2026 (décision produit), dans cet ordre :

| # | Étape | Ton contrôle (moins d'une minute) |
|---|---|---|
| 4 | **Image de l'arbre** sous le message texte | L'image s'affiche sous l'arbre et reste lisible sur ton téléphone. |
| 5 | **Format poules** (choix du format dans `/tournoi`) | Tournoi en poules à 3 ou 4 joueurs : le classement se met à jour après chaque score confirmé. |
| 6 | **Double élimination** | Tournoi à 4 joueurs : le perdant du 1er match apparaît dans l'arbre des perdants. |

À garder en tête aussi :
- La page vitrine annonce déjà « double élimination ou poules » : écart avec le bot tant que les étapes 5 et 6 ne sont pas faites.
- Quand l'orga joue dans son propre tournoi, il peut trancher son propre litige (affiché « Tranché par X »). À revoir si ça pose problème.
- Vercel Hobby = usage non commercial : à régler avant que le Premium devienne payant.

### Vérification de bout en bout
- `npm test` : simulation complète de tournois de 2, 3, 5, 8 et 16 joueurs, avec litige, joueur silencieux et clics interdits.
- Appel de l'adresse déployée avec une fausse signature : elle doit être refusée (401).
- Comparaison de la page vitrine (index.html et style.css) avant et après déploiement : identiques.
- Test réel dans le serveur Discord de test, avec 2 comptes et depuis un téléphone. Je ne dis « terminé » qu'après ce test.

### E1 · Tests par 4 agents (02/12/2026)
3 testeurs en parallèle : (T1) un orga qui découvre Brackly sur téléphone, avec la page, le README et le lien d'invitation ; (T2) un joueur qui s'inscrit, joue et conteste, en simulation complète ; (T3) un testeur qui cherche à casser le bot (faux clics, clics simultanés, entrées piégées, 200 tournois joués au hasard). Puis un 4e agent vérificateur a contrôlé chaque remarque dans le code et l'a classée.

**Bilan : 2 bloquants (corrigés), 14 mineurs, 9 faux problèmes.**

| # | Remarque | Verdict | Suite |
|---|---|---|---|
| T2-1 | Score affiché dans l'ordre de l'arbre : « Nox déclare 0–2 » alors que Nox a gagné. Risque de confirmer sa propre élimination | **bloquant** | ✅ corrigé (commit `fa68bac`) : « Kira 0–2 **Nox** → victoire de **Nox** » |
| T1-6 / T2-6 / T3-1 | Un double clic sur « S'inscrire / Se désinscrire » désinscrit sans prévenir, y compris un joueur présent au check-in | **bloquant** | ✅ corrigé (commit `955091c`) : boutons « S'inscrire » et « Se désinscrire » séparés, un reclic ne change rien |
| T3-2 | Formulaire forgé : score déclaré sur un match dont l'adversaire n'est pas connu (client modifié nécessaire) | mineur | à corriger (1 ligne dans `declarerScore`) |
| T3-5 | Discord très lent : réponse > 3 s, « Échec de l'interaction » alors que le score est enregistré | mineur | à voir |
| T3-8b | 16 pseudos spécialement construits : liste > 1024 caractères, message refusé par Discord (598 avec des pseudos réalistes) | mineur | à corriger (couper la liste) |
| T1-7 | Nom du tournoi coupé à 64 caractères (80 acceptés), `\` orphelin possible | mineur | à corriger |
| T1-5 | « Annuler (orga) » sans confirmation, irréversible | mineur | **décision produit** |
| T1-4 | Les modos ont rarement « Gérer le serveur » | mineur | **décision produit** (qui est modo ?) |
| T2-2 / T2-8 | Personne n'est mentionné au lancement, au tour suivant, ni le perdant d'un match tranché | mineur | **décision produit** (rappels en MP = Premium) |
| T2-3 | Litige : pas de marche à suivre, seul l'orga est mentionné | mineur | **décision produit** |
| T2-5 | Même message pour exempt, éliminé ou en attente d'adversaire | mineur | à améliorer |
| T2-7 | Score corrigé : l'ancien message n'est pas barré (ses boutons sont bien désactivés) | mineur | à améliorer |
| T1-1 | Aucun lien d'invitation sur la page vitrine (seulement dans le README) | mineur (vitrine) | **décision du fondateur** (page vitrine) |
| T1-2 | La page promet double élimination et poules | mineur (connu) | **décision du fondateur** (page vitrine) |
| T1-9 | Petits écarts de libellés ; la page présente le check-in comme systématique | mineur | **décision du fondateur** (page vitrine) |
| T3-4 | « Trop de clics » quand Redis met 100 ms à répondre | faux problème | à 20 ms (latence réaliste à Francfort) : 16/16 inscrits |
| T1-3 | Bouton Premium vers Stripe en mode test | faux problème | ajouté à la demande du fondateur |
| T1-8 | Boutons des modos visibles par tous | faux problème | Discord ne peut pas masquer un bouton selon la personne ; réponse privée |
| T2-4 | Adversaire silencieux : le joueur ne peut rien faire seul | faux problème | choix assumé (déblocage à la main par un modo) |
| T2-9 | Erreur de saisie : il faut tout retaper | faux problème | 2 champs de 2 chiffres |
| T3-3 | L'orga-joueur tranche son propre match | faux problème | déjà noté dans « Plus tard », affiché « Tranché par X » |
| T3-6 | Boutons des modos encore actifs après annulation | faux problème | le clic final est refusé |
| T3-7 | Clic sans `member` : erreur interne | faux problème | la commande n'existe que dans un serveur ; la route répond quand même |
| T3-8c | `custom_id` forgés, horodatage rejoué | faux problème | réservé aux modos ou protégé par `version` ; HTTPS empêche l'interception |

Ce qui a tenu face au testeur T3 : boutons d'anciens tournois ou d'autres salons, actions et matchs forgés, auto-confirmation, clics simultanés (40 inscriptions pour 16 places, deux modos qui tranchent en même temps), scores piégés (`-1`, `1e1`, chiffres arabes), pseudos piégés (@everyone, mise en forme), requêtes non signées, et 200 tournois joués au hasard sans aucune incohérence.

Tests après correction : **47 tests automatiques, tous verts** (3 lancements de suite) ; le script du testeur T3 (double clic simultané) passe.

## À faire plus tard (audit SEO du 03/12)
- Ajouter un vrai formulaire « Être prévenu du lancement » dans #lancement (les 2 liens y mènent, mais la section n'a pas de formulaire).
- Avant le lancement public : décider du sort du bouton « Passer à Premium » (paiement Stripe en mode test).
