# Brief : page d'accueil de Créneli

> Archive : ce brief date d'avant le pivot du 02/12/2026. Le projet s'appelle désormais **Brackly** (bot de tournois Discord) ; voir [[idee]] et [[contenu]].

## Contexte
Créneli sert aux échanges de créneaux entre collègues d'une petite équipe à temps partiel. L'employé propose son créneau, un collègue le prend, et le manager reçoit une demande complète à valider.

## Cible
Le gérant ou le manager d'un petit commerce, d'un restaurant ou d'un drive (10 à 40 salariés). Il lit sur un téléphone de 375 px, entre deux tâches, souvent debout, avec peu de temps.

## Objectif
Une seule action : laisser son contact pour être prévenu du lancement.
Tous les boutons portent le même texte, « Prévenez-moi du lancement », et mènent à la section d'id `liste-attente`, en bas de page.
Cette section contient pour l'instant un emplacement vide : le formulaire Formspree sera branché plus tard (étape C1). Aucun texte n'y est ajouté s'il n'est pas dans `contenu.md`.

## Contenu
Utiliser `contenu.md` à la lettre, dans l'ordre de ses sections : En-tête, Haut de page, Le problème, La solution, La preuve, Le prix, Questions fréquentes, Dernier appel.
Ne rien réécrire, ne rien ajouter, ne rien couper. Les libellés « Titre : », « Texte : », « Q : », « R : », etc. de `contenu.md` sont des repères, pas du texte à afficher.
La citation en anglais reste en anglais, entre guillemets, avec sa source exacte.
Langue de la page : français (`lang="fr"`), vouvoiement.

## Technique
- Deux fichiers seulement, à la racine : `index.html` et `style.css`.
- HTML et CSS simples : aucun framework, aucune dépendance, aucun JavaScript, aucun `package.json`, aucune étape de construction.
- Conçu d'abord pour 375 px de large, puis élargi pour l'ordinateur.
- Balises `header`, `main`, `section`, `footer`. Un seul `h1` (le titre du haut de page).
- Pied de page : uniquement le nom « Créneli ».
- `<meta charset="utf-8">` et `<meta name="viewport">` dans le `head`.
- Police du système, aucune police téléchargée.
- Contraste lisible en plein soleil (niveau AA au minimum), cibles tactiles de 44 px au moins.

## Style
Fond clair, texte presque noir, une seule couleur d'accent, réservée aux boutons. Beaucoup d'espace, des phrases courtes bien lisibles. L'identité visuelle définitive viendra plus tard (étape B5) : rester sobre.

## Interdits
- Aucun texte inventé : ni avis, ni chiffre, ni logo, ni témoignage, ni nombre d'inscrits.
- Aucune image ni ressource d'un autre site (pas de CDN, pas de police en ligne, pas d'icônes externes).
- Aucun « Lorem ipsum ».
- Aucun mot de passe ni clé dans les fichiers.
- Aucune promesse absente de `contenu.md`, aucun lien vers une page qui n'existe pas.
- Aucun autre bouton ni autre action que « Prévenez-moi du lancement ».
