import { find } from "@fxts/core";
import { countries, type Country } from "./countries";

export function findCountryByCode(code: string): Country | null {
  if (code === "") {
    return null;
  }

  return find((country) => country.code === code, countries) ?? null;
}
