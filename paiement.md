# Paiement : Brackly Premium

## Flags

- A3 · **Produit Stripe « Brackly Premium »** · abonnement **2,99 € par mois** (prix de idee.md et contenu.md) · lien de paiement en **mode test** : https://buy.stripe.com/test_eVq7sK8gR0LidLd3680co00 · **Managed Payments non coché**. · Vérifié par Claude le 02/12/2026 : le lien répond (page Stripe ouverte, code 200). Le produit, le prix et la case Managed Payments ont été configurés par moi dans le tableau de bord Stripe ; Claude ne les voit pas.
- B4 · **Bouton + page merci** · bouton « Passer à Premium » ajouté en bas de la carte Premium de index.html (seule modification de la page, exception à la règle 1 autorisée pour cette tâche) · nouvelle page `merci.html` dans le style du site : « Merci, ton abonnement Brackly Premium est actif. », une ligne qui précise que les fonctions Premium arrivent après le lancement, et un lien « Retour à l’accueil ». Textes ajoutés à contenu.md.
- B5 · **Paiement test réussi** · avec la carte de test `4242 4242 4242 4242` · la redirection vers `merci.html` fonctionne.
- A4 · **2 refus compris** · `4000 0000 0000 0002` = carte refusée (`generic_decline`) ; `4000 0000 0000 9995` = fonds insuffisants (`insufficient_funds`). C'est la banque du client qui refuse le paiement, pas Stripe ni Brackly. En mode test, Stripe simule la réponse de la banque selon le numéro de carte utilisé.
- D2 · **Commission Stripe** · carte EEE standard : 1,5 % + 0,25 € → **0,29 €** sur 2,99 € · reste **≈ 2,70 € par mois et par abonné** (frais ≈ 9,9 %). Source : tarif vérifié par moi sur [stripe.com/fr/pricing](https://stripe.com/fr/pricing) le 02/12/2026.
  - **Avec Stripe Billing (abonnement)** : + 0,7 % du montant (≈ 0,02 €) → **≈ 0,32 € de frais**, reste **≈ 2,67 € par mois et par abonné** (frais ≈ 10,6 %). Source : [stripe.com/fr/billing/pricing](https://stripe.com/fr/billing/pricing), « Paiement à l'utilisation : 0,7 % du volume traité via Billing » (factures ponctuelles exclues), vérifié le 02/12/2026.
- C2 · **Aucun secret dans le dépôt ni dans l'historique git** · vérifié le 02/12/2026 sur les 23 commits (toutes branches) et les 104 fichiers actuels (hors node_modules). Résultat :
  - **Token du bot Discord** et **clé publique Discord** : valeur exacte du `.env` trouvée 0 fois (historique et fichiers).
  - **Clés Stripe** `sk_` / `pk_` / `rk_` (live ou test) et secrets de webhook `whsec_` : 0.
  - **Upstash** : aucune URL `*.upstash.io`, aucune variable `KV_REST_API_*` / `UPSTASH_REDIS_REST_*` avec une valeur. Ces valeurs vivent seulement dans Vercel ; elles sont vides dans le `.env` local, donc testées par motif et non par valeur.
  - **Token Discord** (motif `xxx.yyy.zzz`) : 0.
  - **Fichier `.env`** : jamais commité (aucun commit ne le contient), non suivi, ignoré par la règle `.env` de `.gitignore` (ligne 5). Seul `.env.example`, aux valeurs vides, est dans le dépôt.
  - Faux positifs écartés : 7 suites hexadécimales de 64 caractères = empreintes SHA-256 de skills (`skills-lock.json`, `.claude/skills/…`), pas des secrets. L'ID d'application Discord apparaît dans le lien d'invitation du README : il est public par nature.
  - **Méthode** : un script compare les valeurs réelles du `.env` à tout le texte de `git log --all -p` et des fichiers actuels, sans jamais les afficher, puis cherche les motifs de secrets connus (token Discord, `sk_`/`pk_`/`rk_`, `whsec_`, `*.upstash.io`, `NOM_SECRET=valeur`, clé hexadécimale de 64 caractères). Enfin, `git log --all --name-only` pour un `.env` passé, et `git check-ignore -v .env`.

## À savoir
- **Mode test** : le lien commence par `test_`, donc aucun vrai paiement n'est possible. Carte de test Stripe : `4242 4242 4242 4242`, n'importe quelle date future, n'importe quel code.
- **Redirection après paiement** : pour que l'acheteur arrive sur la page merci, dans Stripe → *Liens de paiement* → ce lien → *Après le paiement* → « Ne pas afficher la page de confirmation, rediriger vers votre site » : `https://www.creneli.fr/merci.html`.
- **Le bot ne sait pas encore qui est Premium** : aucune fonction Premium n'existe encore dans le bot (voir plan.md, « Plus tard »).
- **Aucune clé Stripe** (`sk_…`, `pk_…`) dans le dépôt : le lien de paiement est public par nature, et ce n'est pas un secret.
