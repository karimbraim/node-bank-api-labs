import { getBalance } from "./balance.js";


const escapeHtml = (text) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");


export const renderReport = (transactions) => {
  const balance = getBalance(transactions);

  const items = transactions
    .map(
      (transaction) =>
        `<li>${escapeHtml(transaction.label)} — ${escapeHtml(transaction.category)} : ${transaction.amount} €</li>`
    )
    .join("\n");

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <title>Relevé bancaire</title>
</head>
<body>
  <h1>Solde : ${balance} €</h1>
  <ul>
    ${items}
  </ul>
</body>
</html>`;
};  