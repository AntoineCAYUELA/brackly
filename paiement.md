# Paiement : Brackly Premium

## Flags

- A3 · **Produit Stripe « Brackly Premium »** · abonnement **2,99 € par mois** (prix de idee.md et contenu.md) · lien de paiement en **mode test** : https://buy.stripe.com/test_eVq7sK8gR0LidLd3680co00 · **Managed Payments non coché**. · Vérifié par Claude le 02/12/2026 : le lien répond (page Stripe ouverte, code 200). Le produit, le prix et la case Managed Payments ont été configurés par moi dans le tableau de bord Stripe ; Claude ne les voit pas.
- B4 · **Bouton + page merci** · bouton « Passer à Premium » ajouté en bas de la carte Premium de index.html (seule modification de la page, exception à la règle 1 autorisée pour cette tâche) · nouvelle page `merci.html` dans le style du site : « Merci, ton abonnement Brackly Premium est actif. », une ligne qui précise que les fonctions Premium arrivent après le lancement, et un lien « Retour à l’accueil ». Textes ajoutés à contenu.md.
- B5 · **Paiement test réussi** · avec la carte de test `4242 4242 4242 4242` · la redirection vers `merci.html` fonctionne.
- A4 · **2 refus compris** · `4000 0000 0000 0002` = carte refusée (`generic_decline`) ; `4000 0000 0000 9995` = fonds insuffisants (`insufficient_funds`). C'est la banque du client qui refuse le paiement, pas Stripe ni Brackly. En mode test, Stripe simule la réponse de la banque selon le numéro de carte utilisé.
- D2 · **Commission Stripe** · carte EEE standard : 1,5 % + 0,25 € → **0,29 €** sur 2,99 € · reste **≈ 2,70 € par mois et par abonné** (frais ≈ 9,9 %). Source : tarif vérifié par moi sur [stripe.com/fr/pricing](https://stripe.com/fr/pricing) le 02/12/2026.
  - **Avec Stripe Billing (abonnement)** : + 0,7 % du montant (≈ 0,02 €) → **≈ 0,32 € de frais**, reste **≈ 2,67 € par mois et par abonné** (frais ≈ 10,6 %). Source : [stripe.com/fr/billing/pricing](https://stripe.com/fr/billing/pricing), « Paiement à l'utilisation : 0,7 % du volume traité via Billing » (factures ponctuelles exclues), vérifié le 02/12/2026.

## À savoir
- **Mode test** : le lien commence par `test_`, donc aucun vrai paiement n'est possible. Carte de test Stripe : `4242 4242 4242 4242`, n'importe quelle date future, n'importe quel code.
- **Redirection après paiement** : pour que l'acheteur arrive sur la page merci, dans Stripe → *Liens de paiement* → ce lien → *Après le paiement* → « Ne pas afficher la page de confirmation, rediriger vers votre site » : `https://www.creneli.fr/merci.html`.
- **Le bot ne sait pas encore qui est Premium** : aucune fonction Premium n'existe encore dans le bot (voir plan.md, « Plus tard »).
- **Aucune clé Stripe** (`sk_…`, `pk_…`) dans le dépôt : le lien de paiement est public par nature, et ce n'est pas un secret.
