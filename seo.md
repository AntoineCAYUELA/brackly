# Jeudi — RTK et référencement

## Consommation au départ
Session : 10 %
Semaine : 2 %
Heure : 10:30

## RTK
FLAG-A1-1.3.0-claude
[ok] Hook: rtk hook claude (native binary command)
/hooks : PreToolUse → Bash → rtk hook claude

## Test RTK
FLAG-B1-3-16
rtk gain : 3 commandes, 336 tokens en entrée, 284 en sortie, 52 économisés (15,5 %)
- git status : -86 % ; git log --oneline : -1 % ; git diff --stat : passthrough (0 %)
rtk gain --quota -t pro : quota mensuel estimé 6,0M, quota préservé 0,0 %
/usage maintenant (10:48) : Session 17 % / Semaine 3 %

## Mots du client (tirés de idee.md)
1. bot discord tournoi
2. organiser un tournoi sur discord
3. bot tournoi discord gratuit
4. bracket discord
5. arbre de tournoi en ligne

## Mots-clés
| Expression | Source | Intention | Résultats Google (top 10) | Décision |
|---|---|---|---|---|
| bot tournoi discord | suggestion Google | commerciale | 9 pages de bots (top.gg, tourneybot.gg, scoreboards.dev, TeamUp, DraftBot, Time To Clutch, TourneyHub, Clutch Booking) + Aperçu IA → commercial, jouable (petits sites présents) | **PRINCIPAL** : suggéré en 1er, top 10 = pages de bots (commercial), petits sites présents |
| bot discord tournois | suggestion Google | commerciale | à relever | écarté : même recherche que le principal (pluriel), Google les traite pareil |
| bot tournoi discord gratuit | suggestion Google (+ lettre) | transactionnelle | à relever | **SECONDAIRE** : transactionnel, colle à l'offre gratuite jusqu'à 16 joueurs |
| competition bot discord | suggestion Google | commerciale | à relever | **SECONDAIRE** : autre mot pour la même intention (« compétition ») |
| bot tournament discord | suggestion Google (anglais) | commerciale | à relever | écarté : anglais, la page est en français |
| bot discord tournament | suggestion Google (anglais) | commerciale | à relever | écarté : anglais, la page est en français |
| tourney bot discord | suggestion Google | navigationnelle (concurrent) | à relever | écarté : navigationnelle, cherche le concurrent par son nom |
| bot tourney | suggestion Google | navigationnelle (concurrent) | à relever | écarté : navigationnelle (concurrent) |
| tournoi bot | suggestion Google | ambiguë | à relever | écarté : ambiguë, trop vague |
| competition bot | suggestion Google | ambiguë | à relever | écarté : ambiguë, sans Discord |
| bot tournoi discord gaming / gestion / jeux | suggestion Google (+ lettre) | commerciale | à relever | écarté : simples variantes du principal |
| bot calendrier discord | recherche associée | hors sujet | — | écarté : hors sujet |
| bot discord calendrier de l'avent | recherche associée | hors sujet | — | écarté : hors sujet |
| bot pp fortnite | recherche associée | hors sujet | — | écarté : hors sujet |
| paidia bot | recherche associée | navigationnelle (autre bot) | — | écarté : nom d'un autre bot |
| yunite | recherche associée | navigationnelle (bot de tournois Fortnite) | — | écarté : nom d'un autre bot (Fortnite) |
| tournoi discord | Trends | commerciale/large | non relevé | **SECONDAIRE** : seule expression avec un signal dans Trends (pic récent à confirmer) |
| comment organiser un tournoi sur discord | mots du client | informationnelle | guide, YouTube, guide, guide, guide | **QUESTION** (page du ch. 11) : top 5 = guides, donc intention confirmée |
| quelle application pour organiser un tournoi | Autres questions posées | commerciale/info | non relevé | à reprendre comme intertitre dans la page question |
| comment créer un événement sur discord | Autres questions posées | informationnelle | non relevé | écarté : événements Discord, pas tournois |
| comment attirer des gens sur son serveur discord | Autres questions posées | informationnelle | non relevé | écarté : autre problème (croissance de serveur) |

### Page de résultats « bot tournoi discord » (navigation privée, 03/12 11:42, Lyon)
- Pas de bloc « Autres questions posées » : Google affiche un Aperçu IA (liste de bots : Tourney Bot, TeamUp, Time To Clutch, Clutch Booking).
- Top 10 = uniquement des pages de bots, dont des petits sites (scoreboards.dev, d4mntv.dev) → mot-clé commercial et accessible à un site neuf.
- ⚠️ Concurrent repéré : scoreboards.dev annonce « des résultats confirmés par les deux camps », soit le même angle que Brackly (idee.md). À analyser.

### « comment organiser un tournoi sur discord » (navigation privée, 03/12 ~11:50)
- Top 5 : guide, YouTube, guide, guide, guide → intention informationnelle.
- Autres questions posées : Comment organiser un tournoi ? ; Quelle application puis-je utiliser pour organiser un tournoi ? ; Comment créer un événement sur Discord ? ; Quelles sont les étapes pour organiser un événement ? ; Comment attirer des gens sur son serveur Discord ? (+ hors sujet : salaire, prix d'un serveur).

### Google Trends (France, 12 derniers mois, relevé 03/12 11:52, CSV time_series_FR_20251203-1152_20261203-1152.csv)
- bot tournoi discord, bot discord tournament, tourney bot : 0 toute l'année → volumes trop faibles pour Trends (ça ne veut pas dire zéro recherche).
- tournoi discord : 0 jusqu'à mi-novembre puis 96 et 100 sur les 2 dernières semaines (moyenne 4) → pic suspect, sans doute du bruit sur un très petit volume. À revérifier dans 1 mois.
- Conclusion : Trends ne sert pas à départager une niche aussi petite. Les suggestions Google (qui n'affichent que des recherches réelles) et le top 10 sont de meilleurs indices ici.
- Capture : captures/trends.png

### Décision
- Principal : bot tournoi discord
- Secondaires : bot tournoi discord gratuit ; competition bot discord ; tournoi discord
- Question : comment organiser un tournoi sur discord
- Écartés (exemples) : tourney bot discord (navigationnelle, concurrent) ; bot discord tournament (anglais) ; bot calendrier discord (hors sujet)

## Ma page (audit seo-audit du 03/12 13:22, sans modification)
| Élément | Avant | Après | Décision |
|---|---|---|---|
| title | Brackly, le bot de tournois Discord (35 car.) | Bot tournoi Discord, bientôt disponible \| Brackly (49 car.) | gardé |
| meta description | Ton tournoi Discord, sans tableur. Les joueurs s'inscrivent en un clic, l'arbre se met à jour tout seul, les scores sont confirmés par les deux joueurs. (152 car.) | Bot tournoi Discord bientôt disponible : inscription en un clic, arbre automatique, scores confirmés par les deux joueurs. Gratuit jusqu'à 16 joueurs. (150 car.) | gardé |
| h1 | Ton tournoi Discord, sans tableur. | Bot tournoi Discord : ton tournoi, sans tableur. (48 car.) | gardé |
| h2 n°4 | Gratuit jusqu'à 16 joueurs, arbre dans Discord compris. | Tournoi Discord gratuit jusqu'à 16 joueurs, arbre dans Discord compris. | gardé |
| premier paragraphe | Les joueurs s'inscrivent en un clic, l'arbre se met à jour tout seul, les scores sont confirmés par les deux joueurs. | Brackly, le bot tournoi Discord qui arrive bientôt : les joueurs s'inscrivent… (170 car.) | gardé |
| canonical | absent | <link rel="canonical" href="https://www.brackly.fr/"> | gardé |
| og:url / og:image | https://brackly.fr… | https://www.brackly.fr/ et https://www.brackly.fr/partage.png | gardé |

### Corrections refusées
- Remplacer le bouton « Passer à Premium » par « Être prévenu du lancement » : refusé. Hors du référencement, et le livret interdit de toucher au bouton de paiement à cette étape (c'est la preuve du jour 3). Noté dans plan.md pour plus tard.
- Remplacer le surtitre « Le bot de tournois Discord » par « Bientôt disponible » : refusé. Changement de design sans effet SEO, et « bientôt » serait alors répété 4 fois (title, description, premier paragraphe, surtitre).
- Ajouter un formulaire dans #lancement : reporté (hors SEO), noté dans plan.md.

## Google et Bing
- Search Console : propriété « Domaine » brackly.fr, validée le 03/12/2026 vers 10:57 par enregistrement TXT chez OVH (1er essai).
