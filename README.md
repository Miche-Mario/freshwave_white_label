# FreshWave - Système de Gestion de Commandes de Lavage

DEMO : https://freshwave.vercel.app/

Une application web complète et professionnelle pour gérer les commandes de service de lavage et repassage. Développée avec Next.js, TypeScript, MongoDB et Tailwind CSS.

## 🚀 Fonctionnalités

### Pour les Clients

- **Réservation en ligne** : Interface intuitive pour réserver un créneau de service
- **Gestion des créneaux** : Sélection de date et heure selon les disponibilités
- **Codes promotionnels** : Application automatique de réductions
- **Paiement flexible** : Support pour paiement en espèces ou par virement bancaire
- **Suivi des commandes** : Confirmation immédiate avec ID de commande

### Pour les Administrateurs

- **Dashboard complet** : Vue d'ensemble des commandes et statistiques
- **Gestion des créneaux** : Création et modification des disponibilités
- **Gestion des tarifs** : Configuration des prix pour chaque type de service
- **Codes promotionnels** : Création et gestion des codes promo
- **Statistiques détaillées** : Revenus, commandes, analyses par période
- **Configuration flexible** :
  - Personnalisation de la monnaie (symbole et nom)
  - Configuration du nom de l'entreprise (white label)
  - Gestion des informations bancaires

## 📋 Prérequis

- Node.js 18+ et npm
- MongoDB (local ou MongoDB Atlas)
- Compte email SMTP (pour les notifications)

## 🛠️ Installation

1. **Cloner le repository**

   ```bash
   git clone <repository-url>
   cd freshwave
   ```

2. **Installer les dépendances**

   ```bash
   npm install
   ```

3. **Configurer les variables d'environnement**

   ```bash
   cp env.example .env.local
   ```

   Éditez `.env.local` et configurez toutes les variables nécessaires (voir section Configuration).

4. **Lancer le serveur de développement**

   ```bash
   npm run dev
   ```

5. **Créer le compte Admin (Première connexion)**

   Le compte admin est créé automatiquement lors de la première connexion :

   - Accédez à http://localhost:3000/admin/login
   - Utilisez les identifiants que vous avez configurés dans `.env.local` :
     - **Email** : La valeur de `ADMIN_EMAIL`
     - **Mot de passe** : La valeur de `ADMIN_PASSWORD`
   - Lors de la première connexion avec ces identifiants, le compte admin sera automatiquement créé dans la base de données
   - **Important** : Après la première connexion, changez votre mot de passe via `/admin/change-password` pour des raisons de sécurité

6. **Accéder à l'application**
   - Frontend : http://localhost:3000
   - Admin : http://localhost:3000/admin/login

## ⚙️ Configuration

### Variables d'environnement

Créez un fichier `.env.local` à la racine du projet avec les variables suivantes :

```env
# Base de données MongoDB
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/dbname

# Authentification Admin
# IMPORTANT: Ces identifiants seront utilisés pour créer automatiquement le compte admin lors de la première connexion
JWT_SECRET=votre_secret_jwt_long_et_securise
ADMIN_EMAIL=votre@email.com
ADMIN_PASSWORD=votre_mot_de_passe_securise

# Informations bancaires (par défaut)
BANK_NUMBER=+79205868497
BANK_NAME=Tinkoff
NEXT_PUBLIC_BANK_NUMBER=+79205868497

# Configuration de l'entreprise (optionnel, peut être configuré via l'admin)
CURRENCY_SYMBOL=₽
CURRENCY_NAME=Rouble
COMPANY_NAME=FreshWave

# Configuration Email (pour les notifications)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=votre@email.com
EMAIL_PASSWORD=votre_mot_de_passe_application
EMAIL_FROM=FreshWave <votre@email.com>
```

### Configuration via l'interface Admin

Après la première connexion, vous pouvez configurer :

- **Monnaie** : Symbole et nom de la monnaie utilisée
- **Nom de l'entreprise** : Personnalisation du nom affiché partout
- **Informations bancaires** : Numéro de compte et nom de la banque

Accédez à `/admin/bank-info` pour ces configurations.

## 🏗️ Structure du Projet

```
freshwave/
├── app/
│   ├── admin/          # Interface d'administration
│   │   ├── dashboard/   # Tableau de bord
│   │   ├── pricing/     # Gestion des tarifs
│   │   ├── slots/      # Gestion des créneaux
│   │   ├── stats/       # Statistiques
│   │   └── ...
│   ├── api/             # Routes API
│   ├── commande/        # Page de commande client
│   └── ...
├── lib/                 # Utilitaires et helpers
│   ├── auth.ts         # Authentification JWT
│   ├── email.ts        # Envoi d'emails
│   ├── format.ts       # Formatage prix/monnaie
│   └── mongoose.ts     # Connexion MongoDB
├── models/              # Modèles Mongoose
│   ├── Admin.ts
│   ├── BankInfo.ts
│   ├── Order.ts
│   ├── Pricing.ts
│   ├── PromotionCode.ts
│   ├── Settings.ts
│   └── Slot.ts
└── public/              # Assets statiques
```

## 📖 Guide d'Utilisation

### Première Configuration

1. **Création du Compte Admin**

   Le compte admin est créé automatiquement lors de la première connexion :

   - Accédez à `/admin/login`
   - Utilisez l'email et le mot de passe configurés dans `.env.local` :
     - `ADMIN_EMAIL` : L'adresse email de l'administrateur
     - `ADMIN_PASSWORD` : Le mot de passe de l'administrateur
   - Lors de la première connexion avec ces identifiants, le compte admin sera automatiquement créé dans la base de données
   - **Important** : Après la première connexion, vous pouvez changer votre mot de passe depuis `/admin/change-password`
   - **Sécurité** : Changez le mot de passe par défaut immédiatement après la première connexion

2. **Configuration Initiale**

   - Allez dans `/admin/bank-info` pour configurer :
     - Informations bancaires
     - Monnaie (symbole et nom)
     - Nom de l'entreprise
   - Allez dans `/admin/pricing` pour définir les tarifs
   - Allez dans `/admin/slots` pour créer des créneaux disponibles

3. **Créer des Créneaux**
   - Dans `/admin/slots`, cliquez sur "Créer un créneau"
   - Sélectionnez une date, heure de début et de fin
   - Le créneau sera automatiquement disponible pour les clients

### Gestion des Commandes

- **Voir les commandes** : Dashboard principal (`/admin/dashboard`)
- **Filtrer les commandes** : Utilisez les filtres par date, statut, type de service
- **Mettre à jour le statut** : Sélectionnez le nouveau statut dans le menu déroulant
- **Statistiques** : Consultez `/admin/stats` pour des analyses détaillées

### Codes Promotionnels

1. Allez dans `/admin/promotion-codes`
2. Cliquez sur "Créer un code promo"
3. Définissez :
   - Le code (ex: "PROMO10")
   - Le pourcentage de réduction
   - La date d'expiration (optionnel)
4. Les clients peuvent utiliser ce code lors de la commande

## 🚢 Déploiement

### Vercel (Recommandé)

1. **Préparer le projet**

   ```bash
   npm run build
   ```

2. **Déployer sur Vercel**

   - Connectez votre repository GitHub à Vercel
   - Configurez les variables d'environnement dans le dashboard Vercel
   - Déployez

3. **Variables d'environnement à configurer**
   - Toutes les variables de `.env.local` doivent être ajoutées dans Vercel

### Autres Plateformes

Le projet peut être déployé sur n'importe quelle plateforme supportant Next.js :

- Netlify
- AWS Amplify
- Railway
- DigitalOcean App Platform

Assurez-vous de configurer toutes les variables d'environnement nécessaires.

## 🔒 Sécurité

- **Authentification** : JWT pour l'accès admin
- **Validation** : Validation des données côté serveur
- **Variables d'environnement** : Ne jamais commiter `.env.local`
- **MongoDB** : Utilisez une connexion sécurisée (MongoDB Atlas recommandé)

## 🛠️ Technologies Utilisées

- **Framework** : Next.js 14 (App Router)
- **Language** : TypeScript
- **Base de données** : MongoDB avec Mongoose
- **Styling** : Tailwind CSS
- **UI Components** : Ant Design
- **Authentification** : JWT (jsonwebtoken)
- **Email** : Nodemailer

## 📝 Licence

MIT License - Voir le fichier LICENSE pour plus de détails.

## 🤝 Support

Pour toute question ou problème :

- Ouvrez une issue sur le repository
- Contactez le support via email

## 🎯 Roadmap

- [ ] Support multi-langues
- [ ] Intégration de paiement en ligne (Stripe, PayPal)
- [ ] Application mobile
- [ ] Notifications push
- [ ] Export des données (CSV, PDF)

## 📄 Changelog

Voir [CHANGELOG.md](CHANGELOG.md) pour l'historique des versions.

---

**Développé avec ❤️ pour simplifier la gestion des services de lavage**
