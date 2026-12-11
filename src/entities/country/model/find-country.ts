import { find } from "@fxts/core";

import { countries, type Country } from "./countries";

export function findCountryByCode(code: string): Country | null {
  if (code === "") {
    return null;
  }

  const match = find((country) => {
    return country.code === code;
  }, countries);

  return match ?? null;
}
