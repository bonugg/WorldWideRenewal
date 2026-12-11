import { map, pipe, toArray } from "@fxts/core";

import { countries, findCountryByCode, type Country } from "@/entities/country";
import { OptionSelect } from "@/shared/ui/option-select";

import "./country-explorer.css";

const options = pipe(
  countries,
  map((country) => {
    return { value: country.code, label: `${country.name} · ${country.city} (${country.code})` };
  }),
  toArray,
);

function formatCoordinate(value: number, positive: string, negative: string) {
  const direction = value >= 0 ? positive : negative;
  return `${Math.abs(value).toFixed(3)}° ${direction}`;
}

type Props = { country: Country | null; onSelect: (country: Country | null) => void };

export function CountryExplorer({ country, onSelect }: Props) {
  return (
    <details className="explorer-country-details">
      <summary>
        <span>국가 탐색</span>
        <span className="explorer-country-summary-code">{country?.code ?? "선택 안 함"}</span>
      </summary>
      <div className="explorer-country-body">
        <OptionSelect
          label="나라 선택"
          value={country?.code ?? ""}
          options={options}
          placeholder="국가 선택"
          onChange={(code) => {
            onSelect(findCountryByCode(code));
          }}
          clearable
        />

        {country ? (
          <div className="explorer-country-location" aria-live="polite">
            <p>{country.city}, {country.name}</p>
            <dl aria-label="선택한 위치 좌표">
              <div>
                <dt>위도</dt>
                <dd>{formatCoordinate(country.lat, "N", "S")}</dd>
              </div>
              <div>
                <dt>경도</dt>
                <dd>{formatCoordinate(country.lng, "E", "W")}</dd>
              </div>
            </dl>
          </div>
        ) : (
          <p className="explorer-country-empty">나라를 선택하면 좌표가 표시됩니다.</p>
        )}
      </div>
    </details>
  );
}
