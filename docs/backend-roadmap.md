# Backend & Stripe – Plan d'action

## 1. Variables d'environnement à prévoir

- `STRIPE_SECRET` (déjà présent) : clé secrète Stripe utilisée dans les routes `/api/create-checkout-session` et `/api/create-portal-session`.
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` : clé publique à utiliser côté client si on charge Stripe.js.
- `NEXT_PUBLIC_STRIPE_PRODUCT_LITE|PRO|ULTRA` : identifiants produits fournis par Stripe pour lier les plans Lite/Pro/Ultra.
- `NEXT_PUBLIC_BACKEND_URL` : URL du backend FastAPI déjà déployé (`https://prep-extention.vercel.app`). Elle servira pour les appels `/licenses/*` et `/proxy/pay`.
- `NEXT_PUBLIC_SITE_URL` / `SITE_URL` : pointez vers `https://prepmyfuture-inator.com` pour que Stripe redirige vers la bonne racine.
- À ajouter selon les besoins :
  - `BACKEND_API_KEY` : clé admin injectée dans les requêtes protégées (header `x-backend-key`). Elle est différente des `license_key` (même admin) : les licences servent aux clients/extension, alors que cette clé authentifie ton site lorsqu’il gère les comptes (création/suspension via `/licenses/register`).
  - `STRIPE_WEBHOOK_SECRET` : signature fournie par Stripe pour vérifier les webhooks.

## 2. Parcours d'abonnement _(déjà implémenté côté front + routes Stripe)_

1. **Sélection du plan**  
   Les cartes affichent désormais Lite/Pro/Ultra (voir `src/lib/plans.ts`). Chaque plan référence un `stripeProductId` et son quota.

2. **Création de la session Stripe**  
   `src/components/Home/Pricing.tsx` envoie un `POST /api/create-checkout-session` avec :
   ```json
   {
     "planTier": "lite|pro|ultra",
     "customerEmail": "...",
     "stripeCustomerId": "cus_xxx" (optionnel)
   }
   ```
   La route :
   - résout le prix associé au produit Stripe (via `stripe.products`/`stripe.prices`),
   - crée ou réutilise un customer,
   - renvoie `session.url` pour rediriger l'utilisateur vers Checkout.

3. **Retour utilisateur**  
   Stripe redirige vers `/payment?status=success|cancel`. Cette page devra consommer les webhooks pour afficher le statut le plus fiable.

4. **Webhook (en place, à configurer)**  
   - Route : `src/app/api/webhook/route.ts`. Elle vérifie `STRIPE_WEBHOOK_SECRET`, reconstitue l'événement et synchronise la licence via `registerLicense`.
   - Conditions pour que la synchro fonctionne : fournir `profile_id` dans les metadata lors de la création de la session (le front passera `profileId` s'il le connaît), définissez `BACKEND_API_KEY` pour que la route puisse appeler `POST ${NEXT_PUBLIC_BACKEND_URL}/licenses/register`.
   - Tant que `profile_id` est absent, l'événement est reçu mais la licence n'est pas mise à jour (log console).

5. **Synchro front**  
   Une fois le webhook passé, le backend du site doit :
   - Mettre à jour la fiche utilisateur (plan, quota, `stripe_customer_id`).
   - Répondre aux pages Next (profil, download) via nouvelles routes `/api/users`, `/api/licenses` qui liront Supabase ou votre BDD.

## 3. Gestion de compte et portail _(réimplémenté)_

- `/api/create-portal-session` (réintroduit) permet d'ouvrir le portail client Stripe pour gérer l'abonnement (annulation, carte, etc.).  
- En front, `DelicateSection` et d'autres composants peuvent réutiliser cette route (email ou `stripeCustomerId` requis).

## 4. Backlog priorisé

1. **Finaliser la synchro webhook**
   - Dans Stripe, configurer l’endpoint `/api/webhook` + renseigner `STRIPE_WEBHOOK_SECRET` et `BACKEND_API_KEY`.
   - S’assurer que la création de checkout reçoit bien `profileId` (stockage local ou via Supabase) pour que la licence soit rattachée.
   - Ajouter une persistance (`license_events` Supabase) si besoin d’audit.

2. **Connecter les pages au backend FastAPI**
   - Réutiliser `src/lib/backend-client.ts` (ou `axiosInstance`) pour interroger le backend authentifié/publique.
   - Mettre à jour le profil et la page download pour récupérer `plan_tier`, `request_usage`, `license_key` via `/licenses/check` et afficher les quotas en direct.

3. **Réintroduire les routes utilisateur**
   - Recréer `/api/users`, `/api/auth/*`, `/api/abonnements` pour que l’inscription/connexion et la synchro Stripe ↔ Supabase fonctionnent à nouveau.
   - Normaliser les données persistées côté front (`profile_id`, `plan_tier`, `stripe_customer_id`, `license_key`) afin que les metadata Stripe soient toujours complètes. `AuthContext` tente déjà de synchroniser le `profile_id` via `/api/profiles`, mais il faut brancher l’inscription/connexion pour récupérer les données officielles.

4. **Tests & monitoring**
   - Scénario manuel complet : checkout → webhook → extension qui vérifie la licence.
   - Mettre en place un suivi (logs Vercel, tables `proxy_logs`/`license_events`) pour détecter quotas ou erreurs.

Avec ces bases (plans unifiés, routes Stripe recréées, configuration centralisée), il ne reste plus qu'à intégrer le webhook et les appels FastAPI pour que tout le flux paiement → licence fonctionne de bout en bout.
