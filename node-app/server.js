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