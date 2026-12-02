# Brackly, le bot de tournois Discord

**Ton tournoi Discord, sans tableur.**
Les joueurs s'inscrivent en un clic, l'arbre se met à jour tout seul, les scores sont confirmés par les deux joueurs.

---

## À quoi sert Brackly ?

Organiser un tournoi amateur sur Discord se fait souvent à la main : un tableur pour les inscriptions, des messages éparpillés pour les scores, et l'orga qui recopie chaque résultat.

Brackly fait ce travail directement dans ton salon Discord :

1. **Inscription en un clic** : un bouton sous le message du tournoi, puis un check-in (facultatif) avant le début.
2. **Arbre automatique** : le bot tire au sort les matchs et met l'arbre à jour à chaque résultat.
3. **Scores confirmés par les deux joueurs** : un joueur déclare le score, son adversaire confirme. En cas de désaccord, le match passe en litige et ce sont les modos qui tranchent.

Tout se fait avec des boutons, depuis un téléphone comme depuis un ordinateur. Personne n'a besoin de quitter Discord, et personne n'a besoin de savoir coder.

**Ce que fait la version actuelle :**
- tournois en **élimination simple**, de **2 à 16 joueurs** ;
- matchs en BO1, BO3 ou BO5 (facultatif) ;
- un tournoi actif à la fois par salon (mais autant de salons que tu veux).

**Pas encore disponible :** l'image de l'arbre, les poules et la double élimination. Ils arrivent plus tard.

---

## Ajouter Brackly à ton serveur

Il faut être administrateur du serveur, ou avoir la permission « Gérer le serveur ».

1. Ouvre ce lien :
   **https://discord.com/oauth2/authorize?client_id=1577668797706412213&scope=bot+applications.commands&permissions=84992**
2. Choisis ton serveur dans la liste.
3. Clique sur **Autoriser**. Brackly demande seulement ce qu'il lui faut pour afficher l'arbre : voir les salons, envoyer des messages, intégrer des liens, voir l'historique des messages.

Brackly apparaît alors dans la liste des membres, **hors ligne**. C'est normal : il se réveille à chaque clic, il n'a pas besoin d'être « en ligne ».

**Qui peut créer un tournoi ?** Par défaut, les membres qui ont la permission « Gérer le serveur ». Pour ouvrir la commande à un rôle « Orga » par exemple, va dans *Paramètres du serveur → Intégrations → Brackly*.

---

## Lancer un tournoi, pas à pas

### 1. Créer le tournoi (l'orga)
Dans le salon de ton choix, tape :
```
/tournoi nom:Coupe du vendredi
```
Tu peux aussi remplir **jeu** (ex. Rocket League) et **format** (BO1, BO3, BO5). Le message du tournoi apparaît avec la liste des inscrits.

### 2. Les inscriptions (les joueurs)
Chaque joueur touche **« S'inscrire »**. Toucher le bouton une deuxième fois ne change rien : le joueur reste inscrit, et Brackly le lui confirme en message privé. Pour se retirer, il touche **« Se désinscrire »**. Les inscriptions ferment automatiquement à 16 joueurs.

### 3. Le check-in (facultatif, l'orga puis les joueurs)
Juste avant de commencer, l'orga touche **« Ouvrir le check-in »**. Les inscrits touchent **« Je suis là »**. Au lancement, seuls les joueurs présents entrent dans l'arbre : fini les absents qui bloquent un match.
Pour un petit tournoi entre amis, tu peux sauter cette étape.

### 4. Le lancement (l'orga)
L'orga touche **« Lancer le tournoi »**. Brackly tire les matchs au sort et affiche l'arbre, tour par tour :

```
✅ confirmé · 📝 à confirmer · ⏳ à jouer · ⚠️ litige
```

Si le nombre de joueurs ne tombe pas juste (6, 11…), certains passent directement au tour suivant : ils sont « exempts », et c'est indiqué dans l'arbre.

### 5. Les matchs (les joueurs)
Les joueurs jouent leur match dans leur jeu, puis reviennent sur Discord :
1. L'un des deux touche **« Déclarer mon score »** et remplit la petite fenêtre (son score, celui de l'adversaire).
2. L'adversaire est mentionné et reçoit deux boutons : **Confirmer** ou **Contester**.
3. Il confirme : le match est validé et l'arbre avance tout seul.

**Un score ne compte que quand les deux joueurs sont d'accord.**

### 6. Les litiges (l'orga ou un modo)
- **Si l'adversaire conteste**, le match passe en litige. L'orga est mentionné, et un modo choisit le gagnant avec **« Victoire de … »**.
- **Si l'adversaire ne répond pas**, un modo touche **« Trancher (modos) »** sous le score déclaré.
- **Si personne n'a déclaré**, un modo touche **« Trancher un match (modos) »** sous l'arbre et choisit le match dans la liste.

Un « modo », pour Brackly, c'est le créateur du tournoi ou tout membre ayant la permission « Gérer le serveur ». Le nom de celui qui a tranché est affiché.

### 7. La fin
Quand la finale est confirmée, Brackly annonce le vainqueur 🏆 et l'arbre final reste dans le salon. Tu peux créer le tournoi suivant dans le même salon.

Besoin d'arrêter ? L'orga peut toucher **« Annuler »** à tout moment.

---

## Questions fréquentes

**Un joueur a tapé le mauvais score.**
S'il n'a pas encore été confirmé, il touche à nouveau « Déclarer mon score » et corrige : l'ancien message ne peut plus être confirmé.

**Un joueur clique sur un bouton qui n'est pas pour lui.**
Brackly lui répond par un message visible par lui seul (« Réservé à l'orga… », « Ce n'est pas ton match »). Rien ne change dans le tournoi.

**Quelqu'un a supprimé le message de l'arbre.**
Brackly le reposte au prochain score.

**C'est gratuit ?**
Oui, jusqu'à 16 joueurs par tournoi.

---

## Pour la personne qui s'occupe du bot (sans coder)

Brackly ne tourne pas sur un ordinateur allumé jour et nuit. Discord appelle une adresse web à chaque clic, le bot répond, puis se rendort.

| Élément | Où | À quoi ça sert |
|---|---|---|
| Le bot | Vercel, même projet que le site (https://brackly.fr) : `https://brackly-bot.vercel.app/api/discord`, l'adresse enregistrée dans le portail Discord | Reçoit les clics et y répond |
| La mémoire | Upstash Redis (connectée au projet Vercel, région Francfort) | Garde les tournois en cours (effacés 30 jours après le dernier clic) |
| L'identité du bot | Discord Developer Portal, application « Brackly » | Nom, avatar, lien d'invitation, adresse ci-dessus |

**Les secrets** (ne jamais les mettre sur GitHub ni les envoyer par message) :
- dans **Vercel → projet → Environment Variables** : `DISCORD_APPLICATION_ID`, `DISCORD_PUBLIC_KEY`, `DISCORD_BOT_TOKEN`, plus les 2 variables Upstash ajoutées automatiquement ;
- en copie dans le fichier `.env` sur l'ordinateur du projet (modèle : `.env.example`). Ce fichier n'est jamais envoyé sur GitHub.

**Mettre à jour le bot :** chaque modification envoyée sur la branche `main` de GitHub est mise en ligne automatiquement par Vercel, en moins d'une minute.

**Si le bot ne répond plus :**
1. Ouvre `https://brackly-bot.vercel.app/api/discord` dans un navigateur. Tu dois lire « Brackly est en ligne ».
2. Si ce n'est pas le cas, regarde le dernier déploiement dans Vercel (onglet *Deployments*).
3. Si le token du bot a été changé dans le portail Discord, mets la nouvelle valeur dans Vercel et dans `.env`.

**Pour la personne qui code :** `npm install`, puis `npm test` (simulation de tournois complets), puis `npm run commandes`, qui enregistre la commande `/tournoi` chez Discord après toute modification de `lib/commandes.js`.

---

*Brackly, le bot de tournois Discord.*
