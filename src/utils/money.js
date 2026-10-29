import { formatCurrency } from "./formatCurrency";

export function toCents(value) {
  const text = String(value)
    .trim()
    .replace(",", ".");

  if (!/^\d+(\.\d{1,2})?$/.test(text)) {
    throw new Error(
      "Informe um valor válido, com até duas casas decimais."
    );
  }

  const number = Number(text);

  if (!Number.isFinite(number) || number > 20000000) {
    throw new Error("Valor fora do limite permitido.");
  }

  return Math.round(number * 100);
}

export function formatCents(cents) {
  return formatCurrency(cents / 100);
}

export function centsToInput(cents) {
  return (cents / 100).toFixed(2);
}

export function currentMonth() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(
    today.getMonth() + 1
  ).padStart(2, "0");

  return `${year}-${month}`;
}

export function localToday() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(
    today.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    today.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function formatMonth(month) {
  const [year, number] = month
    .split("-")
    .map(Number);

  return new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
  }).format(
    new Date(year, number - 1, 15)
  );
}

export function formatDate(dateString) {
  if (!dateString) return "Sem data";

  return new Intl.DateTimeFormat("pt-BR").format(
    new Date(`${dateString}T12:00:00`)
  );
}