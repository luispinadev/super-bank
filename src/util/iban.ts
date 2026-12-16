/** IBANs are commonly written in groups separated by spaces, and may be typed in lower case */
export const normalizeIban = (iban: string) =>
  iban.replace(/\s/g, '').toUpperCase();
