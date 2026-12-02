---
projet: Brackly
tp: Hackathon startup, jours 2 et 3 (la page en ligne, puis le bot)
objectif: un bot Discord de tournois utilisable par de vrais serveurs, montré au jury lundi
tags: [brackly, hackathon, bts-sio]
---

# Suivi Brackly

Notes liées : [[idee]] · [[contenu]] · [[plan]] · [[paiement]] · [[README]]

> [!note] Pivot du 02/12/2026
> Le projet s'appelait Créneli (échanges de créneaux) jusqu'au jour 2. Le 02/12, pivot vers **Brackly**, le bot de tournois Discord. Site : `https://brackly.fr` (redirige vers `www.brackly.fr`).
> **Interactions Endpoint URL Discord : `https://brackly-bot.vercel.app/api/discord`** (vérifié le 02/12 : le bot y répond, alors que www.creneli.fr redirige vers brackly).

## Jour 2 (01/12) : la page en ligne

- [x] B1 : retours recueillis
- [x] B2 : nom choisi (Créneli, remplacé par Brackly au jour 3)
- [x] D1 : classes visées (42)
- [x] B3 : [[contenu]] rédigé
	- [ ] reste le test des 5 secondes
- [x] A1 : première version de la page + commit · `09c2a4f` (FLAG-A1-09c2a4f)
- [x] E1 : relecture multi-agents · `85b5fa2`
- [x] A2 : GitHub + Vercel + domaine creneli.fr · `d848c55`
- [ ] B4 : retouches, consignées dans [[recette]]
	- retouches faites : `1787a94` (hiérarchie mobile), `89202e4` (espaces insécables) ; la note [[recette]] n'existe pas dans le dossier
- [ ] B5 : identité visuelle + vérification mobile (à confirmer)
- [ ] C1 / D2 : formulaire Formspree branché (pas encore : la page dit « le formulaire ouvre très vite »)
- [ ] B6 : recette par un autre groupe (à confirmer)
- [ ] B7 : post LinkedIn avec le lien (à confirmer)

## Jour 3 (02/12) : pivot Brackly, le bot, le paiement

- [x] Pivot : page Brackly (angle « score confirmé », Premium 2,99 €) · `15f8a08`
- [x] Partage LinkedIn, favicon, [[contenu]] Brackly · `6a7568e` · lien LinkedIn · `2ca0875`
- [x] Règles du projet dans CLAUDE.md · `799a91f`
- [x] B1 : mémoire du projet · `6c6ad1d`
- [x] D1 : flags des skills (grill-me, Stripe, HyperFrames) dans [[plan]] · `ebab589`
- [x] Phase 2 : [[plan]] du bot v1 · `e9cc2e8`
- [x] A1 : bot v1, 3 étapes validées dans un vrai serveur Discord · FLAG-A1 : 3 étapes · `42339c4`
	- [x] Étape 1 : inscription en un clic · `fcdad4f`
	- [x] Étape 2 : check-in, lancement, arbre en texte · `329f0a1`
	- [x] Étape 3 : score confirmé par les deux joueurs, litiges · `2da2e99`
	- [x] Mise en ligne sur Vercel (Francfort) · `415f50f`, `4e460e7`
	- [x] [[README]] pour non-codeurs, étapes 4 à 6 reportées · `42339c4`
- [x] A3 : produit Stripe « Brackly Premium » 2,99 €/mois, lien de paiement test, Managed Payments non coché · noté dans [[paiement]] · `5e460a2`
- [x] B4 : bouton « Passer à Premium » + page merci · `5e460a2`
- [x] B5 : paiement test réussi (4242…), redirection vers merci.html · `9f6c505`
- [x] A4 : 2 refus compris (generic_decline, insufficient_funds) · `9f6c505`
- [x] D2 : commission Stripe ≈ 0,32 € sur 2,99 €, reste ≈ 2,67 € par abonné · `7b11338`, `47bd20c`
- [x] C2 : aucun secret dans le dépôt ni l'historique · `b6d08c8`
- [x] E1 : 4 agents testeurs, 2 bloquants corrigés · `fa68bac`, `955091c`, tableau dans [[plan]] · `c81c81b`
	- [ ] tester les 2 correctifs dans le vrai serveur Discord (règle 6 de CLAUDE.md)
- [x] Renommage : Créneli → Brackly dans les notes, dépôt GitHub renommé « brackly » · `9b0c2c4`
- [x] Adresse Vercel : `creneli.vercel.app` → `brackly-bot.vercel.app` (vérifiée : même site, bot en ligne, requête non signée refusée)

## Migration Brackly

Fait :
- [x] Acheter le domaine **brackly.fr**
- [x] brackly.fr relié à Vercel ; creneli.fr, www.creneli.fr et creneli.vercel.app redirigent en 308 vers www.brackly.fr ; app Discord renommée Brackly
- [x] Liens creneli.fr remplacés par https://brackly.fr dans la page, le README et la note de redirection Stripe ([[paiement]])

À faire :
- [ ] Renommer le produit Stripe + libellé sur le relevé bancaire : BRACKLY
- [ ] Mettre la success URL du lien de paiement sur `https://brackly.fr/merci.html` dans le tableau de bord Stripe
- [ ] Vercel Hobby = usage non commercial : passer sur Vercel Pro ou héberger ailleurs avant que le Premium devienne payant

## Plus tard (voir [[plan]])

- [ ] Étape 4 : image de l'arbre
- [ ] Étape 5 : poules
- [ ] Étape 6 : double élimination
- [ ] Décisions vitrine : lien d'invitation du bot, promesse « poules / double élimination », check-in présenté comme obligatoire
