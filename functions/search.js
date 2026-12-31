// functions/search.js

/**
 * Garde les opérations d'une catégorie.
 *
 * @param {Object[]} transactions - Les opérations du relevé
 * @param {string} category - La catégorie à garder
 * @returns {Object[]} Un nouveau tableau, vide si rien ne correspond
 */


/**
 *  les opérations d'une catégorie.
 */
export const filterByCategory = (transactions, category) =>
  transactions.filter((transaction) => transaction.category === category);

/**
 * Recherche une opération par son identifiant.
 */
export const findById = (transactions, id) =>
  transactions.find((transaction) => transaction.id === id);