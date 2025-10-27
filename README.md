# Exercice 3 – Création d'une application web Node.js

## Objectif
Containeriser une application web Node.js complète avec Express, construire une image Docker, exécuter le conteneur, tester les routes, et optimiser le Dockerfile pour réduire la taille de l'image.

---

## 1. Créer la structure du projet

Dans un dossier nommé `node-app`, créer les fichiers suivants :

```
node-app/
├── package.json
├── server.js
├── Dockerfile
└── .dockerignore
```

---

## 2.1 Contenu du fichier package.json

```json
{
  "name": "node-app",
  "version": "1.0.0",
  "description": "Application web simple avec Express",
  "main": "server.js",
  "scripts": {
    "start": "node server.js"
  },
  "dependencies": {
    "express": "^4.18.2"
  }
}
```

Explication :

* `main`: `server.js` : fichier principal.
* `scripts.start` indique à npm de lancer le fichier `server.js` via la commande `npm start`.
* `dependencies` contient les modules nécessaires pour exécuter le projet (Express).

---

## 2.2 Contenu du fichier server.js

```javascript
const express = require("express");
const app = express();

app.get("/", (req, res) => {
  res.send("Bienvenue dans l'application Node.js avec Docker !");
});

app.get("/api/health", (req, res) => {
  res.json({ status: "OK" });
});

app.get("/api/info", (req, res) => {
  res.json({
    node_version: process.version,
    environment: process.env.NODE_ENV || "development"
  });
});

app.get("/api/time", (req, res) => {
  res.json({ time: new Date().toLocaleString() });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});
```

Explication :

* Application Express avec quatre routes :
  * `/` : page d'accueil
  * `/api/health` : vérifie l'état de l'application
  * `/api/info` : affiche des informations d'environnement
  * `/api/time` : retourne l'heure actuelle

---

## 2.3 Contenu du fichier .dockerignore

```
node_modules
npm-debug.log
.git
Dockerfile
```

Explication :

* Évite de copier dans l'image Docker des fichiers inutiles ou volumineux.
* Améliore la vitesse du build et réduit la taille du contexte Docker.

---

## 2.4 Créer le Dockerfile (version simple)

```dockerfile
FROM node:18

WORKDIR /app

COPY package.json ./

RUN npm install

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

Explication :

* `FROM node:18` : image de base officielle Node.js.
* `WORKDIR /app` : crée le dossier de travail dans le conteneur.
* `COPY package.json ./` : copie uniquement le fichier package.json.
* `RUN npm install` : installe les dépendances nécessaires.
* `COPY . .` : copie tout le code source de l'application.
* `EXPOSE 3000` : documente le port sur lequel l'application écoute.
* `CMD ["npm", "start"]` : démarre l'application.

---

## 3. Construire et exécuter l'image

### Construire l'image

```bash
docker build -t node-app:1.0 .
```

### Lancer le conteneur

```bash
docker run -d -p 3000:3000 --name node-app node-app:1.0
```

Explication :

* `-d` : exécution en arrière-plan.
* `-p 3000:3000` : mappe le port 3000 du conteneur au port 3000 de la machine.
* `--name node-app` : nom du conteneur.



---

## 5. Tester les routes de l'application

### Route d'accueil

```
http://localhost:3000/
```

Résultat attendu :
```
Bienvenue dans l'application Node.js avec Docker !
```

### Route de santé

```
http://localhost:3000/api/health
```

Résultat attendu :

```json
{"status": "OK"}
```

### Route d'information

```
http://localhost:3000/api/info
```

Résultat attendu :

```json
{"node_version":"v18.x.x","environment":"development"}
```

### Route de l'heure

```
http://localhost:3000/api/time
```

Résultat attendu :

```json
{"time":"2025-10-27 10:00:00"}
```

---

## 6. Optimisation du Dockerfile (version 1.1)

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --production

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

Explication :

* `node:18-alpine` : image allégée basée sur Alpine Linux (beaucoup plus petite).
* `npm install --production` : installe uniquement les dépendances nécessaires à l'exécution.
---

## 8. Comparer la taille des images

```bash
docker images
```

Resultats attendu :

```
REPOSITORY    TAG       SIZE
node-app      1.0       950MB
node-app      1.1       120MB
```

Explication :

* L'image `1.1` est beaucoup plus légère grâce à l'image de base `alpine` et à l'installation en mode production.

---
## 9. Ajouter un health

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --production

COPY . .

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget -qO- http://localhost:3000/api/health | grep -q '"status":"OK"' || exit 1

CMD ["npm", "start"]
```

Explication :

* `HEALTHCHECK` : Docker surveille automatiquement la santé du conteneur.
  * Teste l'URL `/api/health` toutes les 30 secondes.
  * Si l'application ne répond pas, l'état devient "unhealthy".

---

## 10. Vérifier le health check

```bash
docker inspect --format='{{json .State.Health}}' node-app
```

Exemple de sortie :

```json
{"Status":"healthy","FailingStreak":0,"Log":[]}
```

---
