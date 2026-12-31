export const getTransactionErrors = (data) => {
  const errors = [];

  if (typeof data.label !== "string" || data.label.trim() === "") {
    errors.push("Le libellé est obligatoire");
  }

  if (typeof data.category !== "string" || data.category.trim() === "") {
    errors.push("La catégorie est obligatoire");
  }

  if (
    typeof data.amount !== "number" ||
    !Number.isFinite(data.amount) ||
    data.amount === 0
  ) {
    errors.push("Le montant doit être un nombre différent de 0");
  }

  return errors;
};