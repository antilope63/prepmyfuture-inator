This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Configuration des environnements

### Structure des fichiers d'environnement

Le projet utilise trois fichiers d'environnement différents :

1. `.env.development` - Variables d'environnement pour le développement local
2. `.env.production` - Variables d'environnement pour la production
3. `.env.local` - Variables d'environnement communes ou surcharges locales (non versionnées)

### Variables d'environnement importantes

#### URLs de base

```
# Développement
NEXT_PUBLIC_BASE_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Production
NEXT_PUBLIC_BASE_URL=https://projet-voltaire-inator.fr
NEXT_PUBLIC_APP_URL=https://projet-voltaire-inator.fr
```

#### Configuration Stripe

```
# Développement
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PORTAL_CONFIGURATION_ID=bpc_...

# Production
STRIPE_SECRET_KEY=sk_live_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PORTAL_CONFIGURATION_ID=bpc_...
```

### Configuration sur Vercel

Pour déployer l'application sur Vercel, vous devez configurer les variables d'environnement dans les paramètres du projet :

1. Accédez à votre projet sur Vercel
2. Allez dans "Settings" > "Environment Variables"
3. Ajoutez toutes les variables d'environnement de production

#### Important concernant NODE_ENV

**Ne configurez pas manuellement `NODE_ENV` dans Vercel**. Cette variable est automatiquement définie par Vercel :

- En production : `NODE_ENV=production`
- En preview : `NODE_ENV=production`
- En développement local : `NODE_ENV=development`

Si vous définissez manuellement `NODE_ENV` dans vos fichiers `.env`, ces valeurs seront ignorées par Vercel en production et en preview.

### Détection automatique de l'environnement

Le projet utilise des fonctions utilitaires pour détecter automatiquement l'environnement et utiliser les bonnes variables.

### Vérification des variables d'environnement

Le système vérifie automatiquement au démarrage que toutes les variables d'environnement nécessaires sont définies. Si certaines variables sont manquantes, un avertissement sera affiché dans la console.

## Configuration du Webhook Stripe

### Points importants à noter

1. **Nomenclature** :

   - Dans Stripe, l'endpoint est configuré comme "webhook" (sans s)
   - Dans notre code, nous utilisons également "webhook" (sans s) pour maintenir la cohérence

2. **Configuration en développement** :

   - Utilisez la commande suivante pour tester le webhook en local :

   ```
   stripe listen --forward-to localhost:3000/api/webhook
   ```

3. **Configuration en production** :
   - URL du webhook : `https://www.projet-voltaire-inator.fr/api/webhook`
   - Assurez-vous que la clé secrète du webhook est correctement configurée dans les variables d'environnement

### Événements à activer

Assurez-vous que les événements suivants sont activés dans la configuration du webhook Stripe :

- `customer.subscription.updated`
- `customer.subscription.deleted`
- `checkout.session.completed`
- `invoice.payment_failed`

### Vérification

Pour vérifier que votre webhook fonctionne correctement :

1. Consultez les logs du webhook dans le dashboard Stripe
2. Vérifiez que les événements sont correctement reçus et traités
3. Testez le processus complet d'abonnement et de désabonnement

## Mise à jour des IDs de produits Stripe

Lorsque vous migrez vos produits de test vers la production, vous devrez mettre à jour les IDs de produits dans le code. Ces IDs sont actuellement codés en dur dans le fichier `src/components/Individuals/PriceCard.tsx`.

Après avoir créé vos produits dans l'environnement de production de Stripe, remplacez les IDs de test par les IDs de production.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

Le site est deployé sur Vercel à https://vercel.com/just1bidons-projects/projet-voltaire-inator-site
