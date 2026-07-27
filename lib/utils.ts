import { customAlphabet } from "nanoid";

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no ambiguous chars
const shortId = customAlphabet(alphabet, 4);

/** Generates a human-friendly order code like "A7K2-104". */
export function generateOrderNumber(sequence: number) {
  return `${shortId()}-${100 + (sequence % 900)}`;
}

export function formatCurrency(amount: number, currency = "RWF") {
  const locale = currency === "RWF" ? "rw-RW" : "en-US";
  return new Intl.NumberFormat(locale, { style: "currency", currency }).format(amount);
}

export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
