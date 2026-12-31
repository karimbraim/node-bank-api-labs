// server.js

import { createServer } from "node:http";
import { transactions } from "./data/transactions.js";
import { getBalance } from "./functions/balance.js";
import { filterByCategory, findById } from "./functions/search.js";
import { getTransactionErrors } from "./functions/validation.js";
import { readJsonBody } from "./lib/read-json-body.js";
import { sendJson } from "./lib/send-json.js";
import { renderReport } from "./functions/report.js";


const PORT = 3000;
const TRANSACTION_PATH = "/transactions/";

/**
 * Vérifie l'opération reçue, puis l'ajoute au relevé.
 *
 * @param {Object} res - La réponse du serveur
 * @param {Object | undefined} body - Le corps de la requête
 */
const createTransaction = (res, body) => {
  if (body === undefined) {
    sendJson(res, 400, { error: "JSON invalide" });
    return;
  }

  const errors = getTransactionErrors(body);
  if (errors.length > 0) {
    sendJson(res, 400, { errors: errors });
    return;
  }

  // On ne garde que les champs attendus, même si le client en envoie d'autres
  const transaction = {
    id: transactions.at(-1).id + 1,
    label: body.label,
    category: body.category,
    amount: body.amount,
  };
  transactions.push(transaction);

  res.setHeader("Location", `${TRANSACTION_PATH}${transaction.id}`);
  sendJson(res, 201, transaction);
};

const server = createServer((req, res) => {
  console.log(req.method, req.url);
  console.log("Accept:",  req.headers.accept);

  // pathname contient le chemin sans les paramètres : /transactions?category=courses → /transactions
  const url = new URL(`http://localhost${req.url}`);
  const pathname = url.pathname;

  if (req.method === "POST" && pathname === "/transactions") {
    readJsonBody(req, (body) => {
      createTransaction(res, body);
    });
    return;
  }

  if (req.method !== "GET") {
    res.setHeader("Allow", pathname === "/transactions" ? "GET, POST" : "GET");
    sendJson(res, 405, { error: "Méthode non autorisée" });
    return;
  }

  if (pathname === "/") {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Bienvenue sur l'API du relevé bancaire");
    return;
  }

  if (pathname === "/health") {
    sendJson(res, 200, { status: "ok" });
    return;
  }

  if (pathname === "/transactions") {
    const category = url.searchParams.get("category");
    if (category === null) {
      sendJson(res, 200, transactions);
      return;
    }
    sendJson(res, 200, filterByCategory(transactions, category));
    return;
  }

  if (pathname.startsWith(TRANSACTION_PATH)) {
    const id = Number(pathname.slice(TRANSACTION_PATH.length));
    if (!Number.isInteger(id) || id < 1) {
      sendJson(res, 400, { error: "Identifiant invalide" });
      return;
    }

    const transaction = findById(transactions, id);
    if (transaction === undefined) {
      sendJson(res, 404, { error: "Opération introuvable" });
      return;
    }
    sendJson(res, 200, transaction);
    return;
  }

  if (pathname === "/balance") {
  res.setHeader("Vary", "Accept");

  if ((req.headers.accept ?? "").includes("text/html")) {
    res.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
    });
    res.end(renderReport(transactions));
    return;
  }

  sendJson(res, 200, { balance: getBalance(transactions) });
  return;
}

  sendJson(res, 404, { error: "Route introuvable" });
});

server.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
