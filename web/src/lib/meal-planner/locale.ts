import type { MeasurementSystem } from "./types";

/** Imperial measurement defaults: US, Liberia, Myanmar. */
const IMPERIAL_COUNTRIES = new Set(["LR", "MM", "US"]);

/**
 * Common ISO 3166-1 alpha-2 → ISO 4217 mappings used to validate
 * request currency against country.
 */
const COUNTRY_CURRENCY: Record<string, string> = {
  AU: "AUD",
  BR: "BRL",
  CA: "CAD",
  CH: "CHF",
  DE: "EUR",
  ES: "EUR",
  FR: "EUR",
  GB: "GBP",
  IE: "EUR",
  IN: "INR",
  IT: "EUR",
  JP: "JPY",
  KR: "KRW",
  LR: "LRD",
  MX: "MXN",
  MM: "MMK",
  NL: "EUR",
  NZ: "NZD",
  SE: "SEK",
  SG: "SGD",
  US: "USD",
};

export const currencyForCountry = (country: string): string | undefined =>
  COUNTRY_CURRENCY[country.toUpperCase()];

export const defaultMeasurementForCountry = (
  country: string
): MeasurementSystem =>
  IMPERIAL_COUNTRIES.has(country.toUpperCase()) ? "imperial" : "metric";

export const isCurrencyValidForCountry = (
  country: string,
  currency: string
): boolean => {
  const expected = currencyForCountry(country);
  if (expected === undefined) {
    // Unknown country: accept any 3-letter currency (Zod already checks length).
    return true;
  }
  return expected === currency.toUpperCase();
};
