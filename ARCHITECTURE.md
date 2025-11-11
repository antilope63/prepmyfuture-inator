# Prep Extension – Fiche Système

## 1. Vue d’ensemble

- **Objectif** : vendre deux offres gérées (Lite/Pro/Ultra) de l’extension Prep sans dévoiler ta clé Pay/OpenAI.
- **Composants** :
  1. **Backend FastAPI** (hébergé sur Vercel) qui gère les licences, quotas et sert de proxy sécurisé vers l’API Pay.
  2. **Extension Chrome** qui collecte la licence, génère un `deviceId`, vérifie la licence et envoie les requêtes IA via le backend.
  3. **Site web** (hors de ce repo) pour créer les comptes clients, encaisser via Stripe et appeler `/licenses/register` afin de générer la licence envoyée au client.

## 2. Backend FastAPI

- **Stack** : Python 3.11, FastAPI, Supabase Postgres, déploiement Vercel (`backend/`, domaine actuel `https://prep-extention.vercel.app`).
- **Env vars clés** (`backend/.env` + Vercel) :
  - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ANON_KEY`
  - `PAY_API_KEY` (clé OpenAI/Pay à ne pas divulguer), `PAY_API_BASE_URL` (par défaut `https://api.openai.com`)
  - `BACKEND_API_KEY` (clé admin pour les endpoints protégés)
- **Tables Supabase** : `profiles`, `licenses` (colonnes `plan_tier`, `request_quota`, `request_usage`, `device_id`, `expires_at`), `license_events`, `proxy_logs`.
- **Plans & quotas** :

| Plan  | `plan_tier` | Prix indicatif | Quota total (`request_quota`) |
| ----- | ----------- | -------------- | ----------------------------- |
| Lite  | `lite`      | 5 €/mois       | 200 requêtes                  |
| Pro   | `pro`       | 8 €/mois       | 400 requêtes                  |
| Ultra | `ultra`     | 18 €/mois      | 1200 requêtes                 |
| Admin | libre       | ex. 100 000    | Usage interne/test            |

- **Endpoints** :

  - `POST /licenses/register` _(protégé par `x-backend-key`)_ : crée ou met à jour une licence (génère une clé `pi-xxxx` si absente). Payload minimal :
    ```json
    {
      "profile_id": "<uuid Supabase>",
      "plan_tier": "lite|pro|ultra",
      "plan": "managed",
      "status": "active",
      "expires_at": "2025-12-31T00:00:00Z"
    }
    ```
  - `POST /licenses/check` : appelé par l’extension avec `license_key`, `device_id`, `extension_version`. Retourne plan, quota, usage, statut. Bloque si quota atteint ou licence expirée.
  - `POST /licenses/ping` : heartbeat optionnel (rapporte erreurs côté extension).
  - `POST /licenses/release` _(protégé)_ : remet `device_id` à `null`.
  - `POST /proxy/pay` : proxy sécurisé. Vérifie licence + quota, incrémente `request_usage`, relaie le payload vers Pay avec ta clé, logue la requête dans `proxy_logs`.

- **Ajouts SQL** :
  - Annexe C de `Backend_plan.md` : ajoute `plan_tier`, `request_quota`, `request_usage`.
  - Annexe D : crée la licence admin `pi-admin-master`.

## 3. Extension Chrome

- **Options** (`options.html/js`) : champ “Licence” uniquement (l’URL backend est figée en dur dans `background.js`). La valeur est stockée dans `chrome.storage.sync`.
- **Device ID** : généré une fois (`crypto.randomUUID`) et conservé dans `chrome.storage.local`. Côté backend il sert uniquement à identifier une installation.
- **Flux d’appel** :
  1. L’utilisateur lance une action → `background.js` lit la licence + backend URL + `deviceId`.
  2. L’extension appelle `POST /licenses/check` (cache 5 min). Si erreur, elle bloque.
  3. Ensuite elle envoie la requête IA à `POST /proxy/pay` (payload OpenAI classique).
  4. Le backend relaie vers Pay et renvoie la réponse JSON originale, qui est retransmise à la page Prep.
- **Permissions** : `storage`, `scripting`, `activeTab` + `host_permissions` pour `prepmyfuture.com` et le backend Vercel (`https://prep-extention.vercel.app` tant que le domaine custom n’est pas prêt).
- **TODO côté extension** : mettre à jour `options.html` avec la vraie URL backend lorsque tu déploies ; recharger l’extension après chaque changement.

## 4. Site web / Stripe

- Rôle du site : authentifier l’utilisateur, encaisser via Stripe, puis appeler le backend pour créer/mettre à jour la licence.
- **Workflow recommandé** :
  1. L’utilisateur achète un plan (Lite/Pro/Ultra) via Stripe.
  2. Ton backend site reçoit le webhook `checkout.session.completed`.
  3. Il appelle `POST /licenses/register` avec le `profile_id` Supabase de l’utilisateur + `plan_tier` correspondant.
  4. La réponse contient la `license_key` (ex. `pi-a1b2c3d4`). Tu l’affiches sur la page de confirmation et/ou tu l’envoies par email.
  5. L’utilisateur ouvre les options de l’extension, colle sa licence, et peut commencer à utiliser Prep jusqu’à atteindre le quota ou l’expiration.

## 5. Prochaines étapes

1. **Déploiement backend** : renseigner les variables d’environnement sur Vercel, déployer, puis mettre à jour l’URL backend dans les options de l’extension + `manifest.json` (host permissions).
2. **Site Stripe** : implémenter la page client + webhook → appel `/licenses/register`.
3. **Monitoring** : consulter `licenses`, `license_events`, `proxy_logs` pour suivre l’usage et révoquer si nécessaire.
4. **Évolution** : ajuster `PLAN_QUOTAS` dans `backend/app/services/license_service.py` si tu modifies les offres, implémenter des scripts admin (ex. réinitialisation du quota, suspension).

Ce document peut être partagé avec la personne qui développe le site pour qu’elle sache :

- Quels endpoints appeler et avec quelles données.
- Comment l’extension interagit avec le backend.
- Pourquoi la clé Pay reste côté backend (et donc pourquoi on a besoin de ce proxy).
