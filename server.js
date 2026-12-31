import express from "express";
import { transactions } from "./data/transactions.js";
import { getBalance } from "./functions/balance.js";
import { filterByCategory, findById } from "./functions/search.js";
import { getTransactionErrors } from "./functions/validation.js";
import { renderReport } from "./functions/report.js";

const PORT = 3000;
const app = express();

app.use((req, res, next) => {
  console.log(req.method, req.url);
  next();
});

app.use(express.json());

app.get("/", (req, res) => {
  res.type("text/plain").send("Bienvenue sur l'API du relevé bancaire");
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/transactions", (req, res) => {
  const { category } = req.query;

  if (category === undefined) {
    res.json(transactions);
    return;
  }

  res.json(filterByCategory(transactions, category));
});

app.get("/transactions/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ error: "Identifiant invalide" });
    return;
  }

  const transaction = findById(transactions, id);

  if (transaction === undefined) {
    res.status(404).json({ error: "Opération introuvable" });
    return;
  }

  res.json(transaction);
});

app.get("/balance", (req, res) => {
  res.vary("Accept");

  res.format({
    "application/json": () => {
      res.json({ balance: getBalance(transactions) });
    },
    "text/html": () => {
      res.send(renderReport(transactions));
    },
  });
});

app.post("/transactions", (req, res) => {
  if (req.body === undefined) {
    res.status(400).json({ error: "JSON invalide" });
    return;
  }

  const errors = getTransactionErrors(req.body);
  if (errors.length > 0) {
    res.status(400).json({ errors });
    return;
  }

  const transaction = {
    id: transactions.at(-1).id + 1,
    label: req.body.label,
    category: req.body.category,
    amount: req.body.amount,
  };

  transactions.push(transaction);
  res
    .status(201)
    .location(`/transactions/${transaction.id}`)
    .json(transaction);
});

app.use((req, res) => {
  if (req.path === "/transactions") {
    res.set("Allow", "GET, POST");
    res.status(405).json({ error: "Méthode non autorisée" });
    return;
  }

  const getRouteExists =
    req.path === "/" ||
    req.path === "/health" ||
    req.path === "/balance" ||
    /^\/transactions\/[^/]+$/.test(req.path);

  if (getRouteExists) {
    res.set("Allow", "GET");
    res.status(405).json({ error: "Méthode non autorisée" });
    return;
  }

  res.status(404).json({ error: "Route introuvable" });
});

app.use((error, req, res, next) => {
  if (error.type === "entity.parse.failed") {
    res.status(400).json({ error: "JSON invalide" });
    return;
  }

  next(error);
});

app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});