# 🎓 PFE Connect

Bienvenue sur le dépôt de **PFE Connect**, une application mobile développée avec **Ionic & Angular**.

L'objectif de ce projet est de simplifier la mise en relation entre les **étudiants** à la recherche de stages/PFE et les **entreprises** qui recrutent, le tout via une interface mobile moderne et fluide.

---

## 📹 Démonstration Vidéo

J'ai réalisé une courte vidéo d'une minute pour montrer le parcours complet (Candidat & Recruteur).

👉 **[Cliquez ici pour lancer la vidéo de démo](demo/demo_pfe.mp4)**

*(Si la lecture ne se lance pas directement dans le navigateur, vous pouvez télécharger le fichier situé dans le dossier `demo/`)*

---

## 📱 Fonctionnalités du Projet

L'application gère deux types d'utilisateurs avec des interfaces dédiées :

### 👨‍🎓 Pour les Candidats (Étudiants)
*   **Onboarding complet :** Création de profil avec photo, compétences, parcours académique.
*   **CV Numérique :** Upload et stockage optimisé du CV (PDF) via **Cloudinary**.
*   **Recherche d'offres :** Fil d'actualité (Feed) avec filtres par type de contrat (PFE, Stage, CDI).
*   **Candidature simplifiée :** Postuler en un clic avec un message personnalisé.
*   **Suivi en temps réel :** Statut de la candidature (En attente, Accepté, Refusé) visible directement sur l'offre.
*   **Interaction :** Espace commentaires/questions sous chaque offre pour discuter avec les recruteurs.

### 🏢 Pour les Entreprises (Recruteurs)
*   **Page Entreprise :** Gestion de l'image de marque (Logo, Site Web, Description).
*   **Gestion des Offres :** Création, modification et suppression d'annonces de stage/emploi.
*   **Tableau de Bord (Dashboard) :** 
    *   Vue globale des statistiques (nombre de vues, candidatures).
    *   Liste des postulants par offre (système d'accordéon).
    *   Consultation des CVs.
    *   **Décision :** Accepter ou Refuser un candidat (met à jour le statut instantanément).
*   **Modération :** Possibilité de modérer les commentaires sur ses propres offres.

---

## 🛠️ Choix Techniques

J'ai opté pour une architecture **hybride** et **Serverless** pour garantir performance et rapidité de développement :

*   **Frontend :** Ionic 7 avec Angular (Architecture moderne basée sur les **Standalone Components**).
*   **Backend (BaaS) :** Firebase.
    *   **Authentication :** Gestion sécurisée des utilisateurs.
    *   **Firestore :** Base de données NoSQL temps réel (pour le chat et les notifs).
*   **Stockage de fichiers :** API **Cloudinary** (pour gérer les images et les PDF sans surcharger le backend).
*   **Design :** SCSS personnalisé (Cartes arrondies, Ombres douces, Gradients).

---

## 💻 Comment lancer le projet ?

Si vous souhaitez tester l'application localement :

1.  **Cloner le dépôt :**
    ```bash
    git clone https://github.com/NassibaHM/pfeconnect.git
    cd pfeconnect
    ```

2.  **Installer les dépendances :**
    ```bash
    npm install
    ```

3.  **Lancer le serveur de développement :**
    ```bash
    ionic serve
    ```
    *L'application s'ouvrira automatiquement sur http://localhost:8100*

---

