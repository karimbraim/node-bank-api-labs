// server.js

import { createServer } from "node:http";
import { sendJson } from "./lib/send-json.js"; 
import { getBalance } from "./functions/balance.js";
import { transactions } from "./data/transactions.js";

const PORT = 3000;


const server = createServer((req, res) => {

  // 1. Vérifier la méthode HTTP
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');

    sendJson(res, 405, {
      error: 'Méthode non autorisée'
    });

    return;
  }

  // 2. Route health
  if (req.url === '/health') {
    sendJson(res, 200, {
      status: 'ok'
    });

    return;
  }

  // 3. Route transactions
  if (req.url === '/transactions') {
    sendJson(res, 200, transactions);

    return;
  }

  // 4. Route balance
  if (req.url === '/balance') {
    sendJson(res, 200, {
      balance: getBalance(transactions)
    });

    return;
  }

  // 5. Route inconnue
  sendJson(res, 404, {
    error: 'Route introuvable'
  });

});



server.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
