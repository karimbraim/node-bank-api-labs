// server.js

import { createServer } from "node:http";
import { transactions } from "./data/transactions.js";
import { getBalance } from "./functions/balance.js";
import { sendJson } from "./lib/send-json.js";
import { filterByCategory, findById } from "./functions/search.js";

const PORT = 3000;

const server = createServer((req, res) => {
  console.log(req.method, req.url);

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    sendJson(res, 405, { error: "Méthode non autorisée" });
    return;
  }

    // 2. Analyser l'URL
  const url = new URL(`http://localhost${req.url}`);
  const pathname = url.pathname;
  const category = url.searchParams.get("category");


  if (req.url === "/") {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Bienvenue sur l'API du relevé bancaire");
    return;
  }

  if (req.url === "/health") {
    sendJson(res, 200, { status: "ok" });
    return;
  }

  if (pathname === "/transactions") {
  if (category) {
    const filteredTransactions = filterByCategory(transactions, category);
    sendJson(res, 200, filteredTransactions);
    return;
  }

  sendJson(res, 200, transactions);
  return;
}

  if (req.url === "/balance") {
    sendJson(res, 200, { balance: getBalance(transactions) });
    return;
  }

  // 6. Route recherche par identifiant
if (pathname.startsWith("/transactions/")) {

  const id = Number(pathname.split("/")[2]);

  if (!Number.isInteger(id) || id <= 0) {
    sendJson(res, 400, {
      error: "Identifiant invalide"
    });

    return;
  }

  const transaction = findById(transactions, id);

  if (!transaction) {
    sendJson(res, 404, {
      error: "Opération introuvable"
    });

    return;
  }

  sendJson(res, 200, transaction);
  return;
}



  sendJson(res, 404, { error: "Route introuvable" });
});

server.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
