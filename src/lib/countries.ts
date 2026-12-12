type Country = {
  code: string;
  name: string;
  currency: string;
};

const NIGERIA: Country = { code: "NG", name: "Nigeria", currency: "NGN" };

export function countryByCode(_code: string) {
  return NIGERIA;
}

export function currencyForCountry(_code: string) {
  return NIGERIA.currency;
}

export function billingCurrency(code: string) {
  return currencyForCountry(code);
}

export function inferCountryCode(_location: string) {
  return "NG";
}
