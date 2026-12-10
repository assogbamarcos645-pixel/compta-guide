# Comptabilité SYSCOHADA — Plateforme PWA de Révision (1re, 2e & 3e année)

**Site officiel en ligne :** [https://compta-guide.vercel.app/](https://compta-guide.vercel.app/)

- [Programme Licence 1 / BTS — Comptabilité Générale I](https://compta-guide.vercel.app/cours-syscohada-l1.html)
- [Programme Licence 2 / BTS — Travaux d'inventaire](https://compta-guide.vercel.app/cours-syscohada-l2.html)
- [Programme Licence 3 — Comptabilité des Sociétés OHADA](https://compta-guide.vercel.app/cours-syscohada-l3.html)
- [Fiches de révision & Annales corrigées PDF](https://compta-guide.vercel.app/annales-fiches-syscohada.html)
- [16 Simulateurs & Outils comptables SYSCOHADA gratuits](https://compta-guide.vercel.app/outils-simulateurs-syscohada.html)

Une application web progressive (PWA) moderne, interactive et complète pour l'apprentissage et la révision de la **Comptabilité Générale I (1re année)**, de la **Comptabilité Générale II — Travaux d'inventaire (2e année)** et de la **Comptabilité des sociétés (3e année)**, conforme au référentiel **SYSCOHADA révisé (OHADA)** et à l'**AUSCGIE**.

---

## Fonctionnalités Clés

### 1. Parcours Complet sur 3 Niveaux (25 Chapitres au total)
Un sélecteur de niveau permanent permet de basculer à tout moment entre les 3 années, chacune disposant de ses chapitres, exercices corrigés, quiz, examens blancs, glossaire, pièges d'examen, progression et certificat :

- **1re année — Comptabilité Générale I (11 chapitres)** : Généralités, cadre comptable SYSCOHADA, charges & produits (AO/HAO), entité & partie double, bilan, compte, facturation & réductions, frais de transport, TVA (18 %), emballages commerciaux, effets de commerce.
- **2e année — Comptabilité Générale II : Travaux d'inventaire (8 chapitres)** : Principes et organisation de l'inventaire, amortissements (linéaire, dégressif fiscal, approche par composants), cessions d'immobilisations, stocks et variations (CMUP, PEPS), dépréciations (créances douteuses, stocks, immobilisations), provisions pour risques et charges, régularisations des charges et produits, passage aux états financiers (SIG et bilan).
- **3e année — Comptabilité des sociétés (6 chapitres)** : Typologie des sociétés commerciales OHADA (SNC, SCS, SARL, SA, SAS), constitution des sociétés (apports, libération partielle, appels), affectation du résultat (réserve légale, dividendes, report à nouveau, IRVM), augmentation du capital (prime d'émission, DPS, incorporation de réserves), réduction du capital, dissolution et liquidation.

---

### 2. Exercices d'Application avec Correction Automatique
- **Saisie au Journal** : Validation ligne par ligne du numéro de compte SYSCOHADA, du sens Débit/Crédit et contrôle immédiat de l'équilibre de la partie double.
- **Factures en Cascade** : Remplissage guidé du montant brut au net à payer avec correction instantanée des calculs intermédiaires.
- **Cas réels intégrés** : Entreprises BAC, CHIC CHOC, AZERD, liquidation de la TVA.
- **Suivi de progression** : Mémorisation des exercices complétés dans le stockage local du navigateur (`localStorage`).

---

### 3. Outils et Simulateurs Interactifs (16 outils pour les 3 années)
1. **Calculateur de Facture avec Vue Miroir** : Remises en cascade, escomptes, port, TVA et comparaison côte à côte acheteur / vendeur.
2. **Simulateur de Compte en T** : Imputez des opérations au débit ou au crédit et observez l'évolution du solde.
3. **Simulateur de Balance à 6 Colonnes** : Vérification de la double égalité fondamentale du SYSCOHADA.
4. **Amortissement & Cession (2e année)** : Amortissement linéaire ou dégressif fiscal (coefficients 1,5 / 2 / 2,5), prorata temporis, bascule automatique en linéaire et écritures de cession (`812` / `822` / `485`).
5. **Simulateur de Fiche de Stock (CMUP & PEPS/FIFO)** : Valorisation des entrées/sorties selon les 3 méthodes et écritures de variation de stock (`6031` / `31`).
6. **Calculateur de SIG & CAFG** : Cascade complète des Soldes Intermédiaires de Gestion SYSCOHADA et Capacité d'Autofinancement Globale.
7. **Simulateur de Rapprochement Bancaire** : État de rapprochement entre compte `521` et relevé bancaire avec écritures de régularisation.
8. **Calculateur d'Affectation du Résultat (3e année)** : Réserve légale plafonnée à 20 % du capital, intérêt statutaire, superdividende, IRVM et écriture au journal (`1301`, `111`, `1181`, `121`, `465`, `447`).
9. **Simulateur Capital & DPS / DA (3e année)** : Augmentation de capital en numéraire (prime d'émission `1051`, valeur après opération, DPS) ou par incorporation de réserves (DA).
10. **Plan Comptable SYSCOHADA Filtrable** : Consultation de tous les comptes des 3 années, filtrables par classe, sens normal et mot-clé.
11. **Guide Décisionnel du Numéro de Compte** : Arbre interactif pour identifier immédiatement le bon compte SYSCOHADA.
12. **Détecteur d'Anomalies (« Trouver l'erreur »)** : Cas pratiques d'audit comptable.
13. **Fiches Mémos 3D & SRS** : Flashcards avec répétition espacée.
14. **Jeu de Tri du Bilan** : Classement actif / passif par glisser-déposer.
15. **Bordereau de Déclaration de TVA** : Calcul mensuel TVA due (`4441`) ou crédit de TVA (`4449`).
16. **Générateur Infini d'Exercices** : Montants aléatoires avec solution masquée jusqu'à validation.
- **Mode Audio / Lecture Vocale** (100 % hors-ligne, vitesses 1x / 1,25x / 1,5x) et **Carnet de Notes personnel** dans chaque chapitre.
- **Planificateur de Révisions** (« Compte à rebours avant examen ») et **Examen Blanc Interactif en Ligne (/20)** avec historique des notes sur le tableau de bord.

---

### 4. Glossaire & Pièges Fréquents d'Examen
- **Glossaire Interactif (15 termes incontournables)** : Recherche instantanée par mot-clé pour maîtriser les concepts fondamentaux (Partie double, Image fidèle, Prudence, Continuité d'exploitation, Coût historique, etc.).
- **Guide des 6 Pièges Fréquents** : Analyse comparative (Erreur classique vs Règle juste) avec conseils pratiques pour éviter les zéros aux examens (calcul de l'escompte, TVA sur transport, règle Débit/Crédit, consignation d'emballages, etc.).

---

### 5. Tableau de Bord, Gamification & Évaluation
- **Streak Journalier** : Compteur de jours consécutifs d'étude pour encourager la régularité d'apprentissage.
- **Trophées & Badges d'Apprentissage** : 7 succès déblocables au fur et à mesure de votre progression (Premier pas, As du Quiz, Maître des calculs, Rat de bibliothèque, etc.).
- **Suivi de Maîtrise par Chapitre** : Barres d'avancement dynamiques visualisant l'assimilation du programme.
- **Sauvegarde & Restauration (JSON)** : Exportez votre progression pour la transférer entre smartphone et ordinateur sans créer de compte.
- **Générateur d'Examen Blanc (PDF)** : Générez en un clic un sujet d'examen officiel type avec QCM, cas pratique de synthèse et **corrigé officiel détachable** prêt à imprimer.

---

### 4. Quiz et Évaluations Multimodales
- **Quiz complet** : 52 questions à choix multiple couvrant l'ensemble du programme.
- **Speed-Coding (60s)** : Défi chronométré intense pour tester et automatiser la saisie des numéros de compte SYSCOHADA.
- **Mode Vrai ou Faux** : 15 affirmations clés du SYSCOHADA pour tester vos réflexes conceptuels avec justifications méthodologiques.
- **Questions de cours (Saisie obligatoire de l'étudiant)** : L'étudiant doit d'abord formuler et soumettre par écrit sa propre réponse avant de débloquer le corrigé officiel du professeur et la vérification des mots-clés attendus.
- **Série rapide** : 10 questions tirées aléatoirement pour une révision express.
- **Calculs** : Questions dédiées aux calculs arithmétiques comptables (réductions, TVA, résultat).
- **Examen blanc chronométré** : 20 questions variées avec note sur 20.
- **Mode « Mes erreurs »** : Enregistrement automatique des questions ratées pour vous entraîner dessus jusqu'à maîtrise complète.
- **Quiz ciblé par chapitre** : Évaluation personnalisée sur le chapitre de votre choix.

---

### 5. Générateur d'Examen Blanc & Corrigé Séparé (PDF)
- Génère en un clic des documents distincts conformes aux examens universitaires officiels :
  1. **Épreuve d'Examen Blanc (Sujet seul)** :
     - **Partie I : Questionnaire à Choix Multiple (QCM)** (tiré aléatoirement de la banque).
     - **Partie II : Questions Vrai ou Faux** sous forme de tableau d'émargement.
     - **Partie III : Questions de réflexion et définitions** avec lignes d'écriture réservées à la rédaction de l'étudiant.
     - **Partie IV : Cas pratique de synthèse** (Facturation en cascade et journalisation).
  2. **Corrigé Officiel et Grille de Notation (Document à part)** :
     - Détail de chaque réponse exacte avec justifications et règles SYSCOHADA.
     - Explications méthodologiques pour chaque Vrai/Faux.
     - Réponses modèles pour les questions de cours.
     - Calculs complets de la facture et imputations comptables au journal de la synthèse.
  3. **Bouton « Nouveau tirage »** pour régénérer un nouveau couple sujet/corrigé à tout moment.
- Compatible avec tous les téléphones (Android/iOS) et ordinateurs, sans blocage de fenêtres pop-up.

---

### 6. Fiches de Synthèse & Antisèche Officielle A4
- Tous les points essentiels, définitions clés et schémas d'écritures réunis sur une seule page.
- **Antisèche officielle A4 (PDF)** : Une synthèse ultra-dense sur une seule page A4 prête pour les révisions de dernière minute et l'impression.
- **Certificat d'Assiduité & de Réussite Numérique (PDF)** : Débloquable dès la lecture de l'intégralité du cours et l'obtention d'un score supérieur ou égal à 80 % au Quiz complet.
- **Mode Lecture Zen** : Affichage épuré sans distractions pour une concentration maximale sur les cours.
- **Feuille de style d'impression dédiée (`@media print`)** : Export PDF ou impression papier nette, sans barre de navigation, sans boutons ni distractions.

---

### 6. PWA Mobile & Hors-Ligne (Offline First)
- **Installable sur Android, iOS, Windows et macOS** comme une application native.
- **Mode hors ligne intégral** grâce au Service Worker (`sw.js`) : révisez sans connexion Internet ni consommation de données mobiles.
- Icônes adaptatives (Maskable icons) haute résolution conformes aux standards Android.

---

## Architecture du Projet

Le projet a été développé sans framework lourd ni dépendance externe superflue, garantissant une rapidité d'exécution maximale, une compatibilité universelle et une grande légèreté :

```text
Init_Compt_Gen_I/
├── index.html                        # Site public (SPA + PWA)
├── manifest.json                     # Manifeste PWA du site public
├── sw.js                             # Service Worker public (hors-ligne)
├── vercel.json                       # Headers HTTPS/sécurité & règles de cache (Vercel)
├── .gitignore                        # Exclusions Git (secrets, temporaires, PDF)
├── README.md                         # Documentation générale du projet
├── admin/                            # Dashboard d'administration mobile-first (PWA)
│   ├── index.html                    # Interface admin (CSP stricte, 11 écrans)
│   ├── admin.css                     # Styles responsive mobile-first & thèmes
│   ├── admin.js                      # Logique CRUD, RBAC UI, upload, audit
│   ├── manifest.json                 # Manifeste PWA d'administration Android
│   └── sw.js                         # Service Worker prudent (shell uniquement)
├── api/                              # Backend REST Laravel / Sanctum (/api/v1)
│   ├── Dockerfile                    # Image Docker production (PHP 8.3 + PostgreSQL)
│   ├── .env.example                  # Modèle de configuration sans secrets
│   ├── app/                          # Contrôleurs, Modèles, Services, Commandes Artisan
│   ├── database/                     # Migrations SQL & Seeders (RBAC, Taxonomie, Legacy)
│   ├── docs/                         # Spécification OpenAPI 3.1.0 (openapi.yaml) & API.md
│   ├── public/docs/                  # Interface Swagger UI interactive (/docs/)
│   ├── routes/api.php                # Routes versionnées /api/v1
│   └── tests/                        # 59 tests PHPUnit isolés (645 assertions)
├── assets/icons/                     # Logo SVG et icônes PWA (192, 512, maskable)
├── css/styles.css                    # Design du site public (4 thèmes, responsive, impression)
├── data/                             # Données pédagogiques locales (repli hors-ligne)
│   ├── data-l1.js                    # 1re année — Comptabilité Générale I (11 chapitres)
│   ├── data-l2.js                    # 2e année — Travaux d'inventaire (8 chapitres)
│   └── data-l3.js                    # 3e année — Comptabilité des sociétés (6 chapitres)
├── docs/                             # Guides techniques & déploiement
│   └── DEPLOIEMENT_PRODUCTION.md     # Checklist de mise en production & procédure de rollback
├── js/                               # Scripts du site public
│   ├── api-config.js                 # Configuration URL de l'API publique
│   ├── public-api.js                 # Couche HTTP centralisée (/api/v1) avec cache hors-ligne
│   ├── app.js                        # Moteur applicatif (routage SPA, 16 outils, quiz, examens)
│   ├── api.js / auth.js              # Intégration optionnelle Supabase
│   └── supabase-config.js            # Configuration Supabase
├── scripts/                          # Outillage CLI (Node.js)
│   ├── export-legacy-data.mjs        # Inventaire, audit doublons & export JSON legacy
│   └── preflight-prod.mjs            # Contrôle pré-vol avant mise en production (18 checks)
├── supabase/schema.sql               # Schéma SQL optionnel Supabase
└── tests/frontend/                   # Tests unitaires JS & E2E navigateur (public + admin)
```

---

## Démarrage Rapide

### Utilisation locale
Aucun serveur ni installation préalable (`npm`, `pip`, etc.) n'est requis. Il suffit d'ouvrir le fichier `index.html` dans n'importe quel navigateur moderne (Google Chrome, Microsoft Edge, Mozilla Firefox, Safari) :

```bash
# Cloner le dépôt
git clone https://github.com/assogbamarcos645-pixel/compta-guide.git

# Accéder au dossier
cd compta-guide

# Ouvrir directement dans le navigateur
# Double-cliquez sur index.html ou utilisez un serveur local statique :
npx serve .
# ou avec python :
python -m http.server 8000
```

### Installation sur Mobile (Android / iOS)
1. Ouvrez le site déployé dans votre navigateur mobile (**Google Chrome** sur Android ou **Safari** sur iPhone).
2. Cliquez sur le menu du navigateur (les **trois points** sur Chrome ou le bouton de **partage** sur Safari).
3. Sélectionnez **« Installer l'application »** ou **« Sur l'écran d'accueil »**.
4. L'application est installée sur votre smartphone et accessible hors ligne à tout moment.

---

## Raccourcis Clavier Pratiques
- <kbd>Ctrl</kbd> + <kbd>K</kbd> ou <kbd>/</kbd> : Ouvrir la recherche rapide globale (comptes, notions, chapitres).
- <kbd>Échap</kbd> : Fermer la recherche ou les fenêtres contextuelles.
- <kbd>A</kbd>, <kbd>B</kbd>, <kbd>C</kbd>, <kbd>D</kbd> + <kbd>Entrée</kbd> : Répondre et valider dans le Quiz.
- <kbd>Espace</kbd> : Retourner une fiche mémo 3D.
- <kbd>1</kbd> / <kbd>2</kbd> : Marquer une fiche mémo comme « À revoir » ou « Je savais ».

---

## Auteur & Crédits

- **Conception & Développement Web** : **ASSOGBA Marcos** — Développeur Web Full-Stack (*Abomey-Calavi, Bénin*).
- **Programme Académique & Enseignement** : Conforme aux normes officielles de l'Enseignement Supérieur et de l'espace OHADA pour l'« *Initiation à la Comptabilité Générale I* ».
- **Référentiel Juridique et Comptable** : **SYSCOHADA révisé** — Acte Uniforme relatif au Droit Comptable et à l'Information Financière (AUDCIF / OHADA).

---

*© 2026 — Comptabilité Générale I. Tous droits réservés.*
