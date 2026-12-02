# Mon idée - bot Discord d'organisation de tournois

> Pivot du 02/12/2026 : j'abandonne Créneli (échanges de créneaux). L'ancienne version de ce fichier est dans `archive/idee-creneli-2026-12-02.md`.
> Nom du bot : **Brackly** (choisi le 02/12/2026). Accroche : « Brackly, le bot de tournois Discord ».

## La piste
- **Problème :** organiser un tournoi amateur sur Discord (inscriptions, arbre, scores) se fait à la main : tableur, messages éparpillés, l'orga recopie chaque résultat.
- **Pour qui :** les orgas de tournois amateurs sur Discord : serveurs de jeu, assos, petites LAN, communautés de streamers (16 à 128 joueurs).
- **Accès :** Reddit / Discord gaming (r/discordapp, r/Discord_Bots, serveurs de jeux FR). Pas de communauté perso, à construire.
- C'était ma piste n°2 de départ (« organiser des tournois amateurs »), celle que je trouvais la plus motivante.

## Preuve 1 - Ils se plaignent

> Source : `preuve-discord.md`, extraits Google (`site:reddit.com`) relevés le 30/11/2026. Reddit est bloqué pour Claude : citations exactes mais tronquées (« ... »), dates approximatives, nombre de réponses au lieu des votes.
> **Limite :** cette recherche visait les événements Discord pour streamers, pas les tournois. Une seule citation parle de tournoi/ligue. **[À FAIRE : refaire une recherche ciblée « discord tournament bot » / « run a tournament on discord » pour avoir 3 citations sur les tournois.]**

| Citation exacte | Lien | Date | Réponses | Ce qu'ils font aujourd'hui | Lien avec le bot |
|---|---|---|---|---|---|
| « If you've got, say, 20–100 players in a Discord and want to run: * ... » | [r/DotA2](https://www.reddit.com/r/DotA2/comments/1piaqn0/how_do_you_run_community_leagues_for_a_dota/) | ~déc. 2025 | 18 | Bricolage ; réponse top = quelqu'un qui construit déjà l'outil | **direct** (ligue communautaire) |
| « Are there any bots other than Sesh & Apollo to be aware of as they don't quite fit the bill of what I'm looking for. » | [r/discordapp](https://www.reddit.com/r/discordapp/comments/1i03cmv/event_organization_bots_which_do_you_recommend/) | ~2025 | 29 | Sesh / Apollo, insatisfait | indirect (orga d'événements) |
| « a steamer I watch does custom viewer games, but in order to join you have to verify your account by joining the discord server and join a queue. » | [r/Twitch](https://www.reddit.com/r/Twitch/comments/1j7sm38/playing_with_viewers/) | ~2025 | 60+ | Serveur Discord + file à la main | indirect (inscription) |

Autre signal : [« I don't think there's a bot for that »](https://www.reddit.com/r/discordapp/comments/1g444vu/event_sign_up_bot/) (bot d'inscription, 2 commentaires).
**Phrase qui parle d'argent :** « Because of api rate limits you are unlikely to find a bot like this that is free » ([r/discordbots](https://www.reddit.com/r/discordbots/comments/1m2cwgz/free_way_to_autoping_discord_roles_when_google/), ~2025).

**Verdict : non concluant.** 1 citation directe sur 5. Le besoin d'inscription et d'orga est réel, mais il me manque des plaintes d'orgas de tournois.

## Preuve 2 - Ils cherchent (Google Trends)
**[À FAIRE : moi, 5 min]** trends.google.fr, Monde, 5 ans : `discord tournament bot` comparé à `challonge`. Capture `trends-bot.png` dans ma-startup. Forme de la courbe : ... Conclusion : ...

## Preuve 3 - Ils paient déjà (concurrents)

| Concurrent | Ce qu'il fait | Prix | Source |
|---|---|---|---|
| Débrouille | Tableur + messages Discord, l'orga recopie les scores | 0 €, du temps d'orga | Preuve 1 |
| **Tourney Bot** | Bot Discord de tournois : brackets, seeding, équipes, leaderboards | Gratuit : 3 tournois/mois, 8 joueurs, bracket affiché sur leur site. Bronze 1,99 $ (32 j.), Silver 2,99 $ (64), Gold 4,99 $ (128), White 15,99 $ (512) | [top.gg](https://top.gg/bot/551608985900417024) (27 959 serveurs, 4,56/5 sur 18 avis) + tourneybot.gg/premium, relevé le 02/12/2026. Détail : `analyse-tourneybot.md` |
| Challonge / Start.gg / Toornament | Plateformes web de brackets, hors Discord | plans gratuits ; prix payants **[à vérifier]** | sites officiels |
| Sesh | Événements et rappels Discord (pas de bracket) | Gratuit ; Premium 6,99 $/mois | [sesh.fyi/premium](https://sesh.fyi/premium) (30/11/2026) |
| Apollo | Événements et inscriptions Discord (pas de bracket) | Gratuit ; Premium 8 $/mois (6 $ à l'année) | [apollo.fyi/premium](https://apollo.fyi/premium) (30/11/2026) |
| MEE6 | Bot tout-en-un | Gratuit ; 11,99 $/mois | [mee6.xyz/en/premium](https://mee6.xyz/en/premium) (30/11/2026) |

**Mon angle (validé le 02/12/2026) :** un score ne compte que quand les deux joueurs sont d'accord (chez Tourney Bot, un seul joueur reporte et le bracket avance tout de suite, le litige vient après). **Accroche :** bracket affiché dans Discord, gratuit jusqu'à 16 joueurs (Tourney Bot : 8 joueurs en gratuit, bracket dans Discord réservé au Premium). Challonge / Start.gg obligent à sortir de Discord.
**Point dur :** Tourney Bot fait déjà inscription, check-in, brackets et litiges, et il est installé partout. Ses manques vérifiés (doc + commentaires) : limite gratuite à 8 joueurs (plainte n°1), score validé par un seul joueur, bracket Discord payant, équipes payantes. Limite : personne ne se plaint des faux scores dans ce qu'on a lu, cette douleur est supposée.

## Mon audience
- Mes contacts concernés : ... **[À FAIRE : 2 amis qui organisent ou modèrent un Discord de jeu]**
- Les communautés où est ma cible : r/discordapp, r/Discord_Bots, r/esports, serveurs Discord de jeux FR (Valorant, LoL, Smash, Rocket League)
- Mon canal principal : LinkedIn (build in public) + Discord

## Ce que l'IA m'a apporté
**5 raisons d'échec, de la plus grave à la moins grave :**
1. **Tourney Bot existe et est gratuit pour l'essentiel.** *Preuve qui manque :* ce qu'il fait mal (test sur serveur).
2. **Les orgas amateurs n'ont pas d'argent** et Challonge / Start.gg sont gratuits. *Preuve qui manque :* un orga qui paie déjà un outil.
3. **Preuve de douleur faible** (1 citation directe). *Preuve qui manque :* 3 orgas qui décrivent leur galère.
4. **Un bot doit tourner 24 h/24** : hébergement à payer et à surveiller. *Preuve qui manque :* coût réel d'un petit hébergement (VPS ou offre gratuite).
5. **La double confirmation de score peut bloquer un tournoi** si un joueur ne répond pas. *Preuve qui manque :* comment les orgas gèrent ça aujourd'hui (délai, victoire par défaut).

**Raison d'échec la plus sérieuse :** n°1, Tourney Bot.

## MVP
Must (3, choisis par moi le 02/12/2026) :
1. **Inscription en 1 clic** : un bouton sous le message du tournoi pour s'inscrire, puis un check-in avant le début.
2. **Bracket automatique** : élimination simple, double élimination ou poules, mis à jour à chaque résultat.
3. **Report de score par les joueurs** : un joueur déclare le score, l'adversaire confirme ; en cas de désaccord, le match passe en litige aux modos.

Won't (roadmap, pas cette semaine) :
- Classement ELO entre les tournois
- Salon créé automatiquement pour chaque match
- Rappels en message privé
- Dashboard web pour l'orga
- Limite gratuite à 16 joueurs et fonctions Premium (le freemium, voir plus bas)

Lundi prochain, un orga doit pouvoir **lancer un tournoi de 8 joueurs sur son serveur, du bouton d'inscription au vainqueur**, sans toucher un tableur.

## Qui paie, combien (modèle freemium)
- Qui utilise : l'orga (crée le tournoi), les joueurs (s'inscrivent, reportent). Qui paie : l'orga ou le serveur, avec son argent ou celui de l'asso.
- **Gratuit :** tournois jusqu'à 16 joueurs, toutes les fonctions du MVP.
- **Premium : 2,99 €/mois par serveur (hypothèse, revue le 02/12/2026).** Des fonctions qui font gagner du temps à l'orga :
  - jusqu'à 128 joueurs par tournoi ;
  - tournoi récurrent en 1 clic (relancer le tournoi de la semaine avec les mêmes réglages) ;
  - rappels automatiques en message privé avant le check-in et avant chaque match ;
  - équipes (duos, squads) ;
  - classement ELO et stats entre les tournois ;
  - export des résultats.
- Pourquoi 2,99 € : Tourney Bot fait payer 1,99 $ pour 32 joueurs seulement et 4,99 $ pour 128. À 2,99 €, Brackly donne 128 joueurs plus les fonctions ci-dessus. Reste sous Sesh (6,99 $), Apollo (8 $), MEE6 (11,99 $). Coût = hébergement du bot + commission de paiement.
- Clients pour 1 000 € par mois : 1 000 ÷ 2,99 ≈ **335 serveurs premium**
- Visiteurs nécessaires (2 % de conversion) : 335 × 50 ≈ **16 750**
- Est-ce réaliste ? Difficile sans communauté. Levier : chaque bracket posté sur un serveur montre le nom du bot à tous les joueurs (jusqu'à 16 par tournoi gratuit).
- **[À VÉRIFIER]** la limite de 16 : si la plupart des tournois amateurs font moins de 16 joueurs, personne ne passe premium.

## Le nom
**Choisi : Brackly** (02/12/2026), parmi les 5 noms vérifiés ci-dessous (~9 h 30). brackly.fr pas encore réservé.
Méthode : RDAP de l'AFNIC pour le .fr ; TMview (INPI + EUIPO + autres offices) pour les marques, recherche « contient » ; recherche top.gg pour les bots Discord.

| Nom | Ce qu'il évoque | .fr | Marques (TMview) | Bot Discord du même nom (top.gg) |
|---|---|---|---|---|
| **Brackly** | bracket (l'arbre du tournoi) | **libre** | **aucune** | aucun |
| **Duelia** | duel | **libre** | **aucune** | aucun |
| **Joutia** | joute (tournoi de chevaliers) | **libre** | **aucune** | aucun |
| **Elimia** | élimination | **libre** | aucune au nom exact (seulement Kelimia, Melimia : autres secteurs) | aucun |
| **Arenly** | arène | **libre** | 1 : « arenly » déposée en Turquie (classes 18, 20, 28, 35 : sacs, meubles, jouets, commerce), pas en France ni en logiciel | aucun |

Écartés : Tourni (TOURNIO en logiciel au Royaume-Uni, TOURNI GAY en classe 41 en France), Bracka, Rivalia, Finalia, Pouli, Duelix (.fr pris), Bracky (trop proche de Brackly, marque UE en mobilier).
Limites : TMview n'est pas un registre officiel ; noms exacts seulement ; top.gg n'est pas la seule liste de bots.

### 2e série (02/12/2026, ~9 h 50) : autres styles
| Nom | Style | Ce qu'il évoque | .fr | Bot top.gg | Marques |
|---|---|---|---|---|---|
| **Entrelice** | expression FR | « entrer en lice » = s'inscrire à un tournoi | **libre** | aucun | **[à vérifier]** |
| **Arbitrebot** | FR | le bot arbitre les scores et les litiges | **libre** | aucun | **[à vérifier]** |
| **Tournebot** | jeu de mots FR | tournoi + « ça tourne » | **libre** | aucun | **[à vérifier]** |
| **Poulebot** | jeu de mots FR | les poules du tournoi | **libre** | aucun | **[à vérifier]** |
| **Gongbot** | mot court | le gong du début de combat | **libre** | aucun | **[à vérifier]** |
| **Clutchbot** | anglais gaming | le « clutch », gagner sous pression | **libre** | aucun | **[à vérifier]** |
| **Pickban** | jargon gaming | phase de sélection en MOBA (peut tromper : ce n'est pas un bracket) | **libre** | aucun | **[à vérifier]** |

Marques non vérifiées : TMview a bloqué mes requêtes ce matin. À refaire avant de choisir.
Écartés (.fr pris) : Mêlée, Rixe, Rematch, Lalice, Faceoff, Poulpe, Tournicoti, Checkin, Nextmatch, GGWP, Brak. Seedbot : .fr libre mais un bot « SeedBot » existe sur top.gg.

## Ma promesse
Titre : **[À ÉCRIRE après le choix du nom]** Piste : « Ton tournoi Discord, sans tableur. »
Sous-titre (piste) : « Les joueurs s'inscrivent en un clic, l'arbre se met à jour tout seul, les scores sont confirmés par les deux joueurs. »
Règle : je ne promets que les 3 Must.

## Ce qu'il me reste à faire (moi seul)
- [x] Choisir le nom : Brackly
- [ ] Réserver brackly.fr
- [x] Analyser Tourney Bot (`analyse-tourneybot.md`)
- [ ] Recherche Reddit ciblée tournois : 3 citations d'orgas
- [ ] Google Trends (5 min)
- [ ] 2 contacts dans « Mon audience »
