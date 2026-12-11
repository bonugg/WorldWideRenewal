import { map, pipe, toArray } from "@fxts/core";

import { countries, findCountryByCode, type Country } from "@/entities/country";
import { OptionSelect } from "@/shared/ui/option-select";

const options = pipe(
  countries,
  map((country) => {
    return { value: country.code, label: `${country.name} · ${country.city} (${country.code})` };
  }),
  toArray,
);

const coordinateCell = "min-w-0 rounded-sm border border-solid border-white/8 bg-black/22 p-2";
const coordinateLabel = "mb-1 text-[0.5625rem] text-white/42";
const coordinateValue = "m-0 text-[0.5rem] whitespace-nowrap text-white/82 tabular-nums compact-up:text-[0.5625rem]";

function formatCoordinate(value: number, positive: string, negative: string) {
  const direction = value >= 0 ? positive : negative;
  return `${Math.abs(value).toFixed(3)}° ${direction}`;
}

type Props = { country: Country | null; onSelect: (country: Country | null) => void };

export function CountryExplorer({ country, onSelect }: Props) {
  return (
    <details className="group/country w-full border-t border-solid border-line">
      <summary
        className="flex min-h-12.5 list-none items-center justify-between py-0 pr-5.5 pl-7.5 text-[0.8125rem] text-white
          transition-[background-color] duration-250 ease-[ease-in-out] group-open/country:bg-[#1e1e1e]/50
          after:ml-4 after:text-[1rem] after:leading-none after:text-accent after:content-['+']
          group-open/country:after:content-['−'] [&::-webkit-details-marker]:hidden"
      >
        <span>국가 탐색</span>
        <span className="truncate text-[0.625rem] text-secondary">{country?.code ?? "선택 안 함"}</span>
      </summary>
      <div className="bg-card px-3.5 pt-3.5 pb-4">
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
          <div className="pt-3" aria-live="polite">
            <p className="m-0 mb-2.25 text-[0.6875rem] text-white/78">{country.city}, {country.name}</p>
            <dl className="m-0 grid grid-cols-2 gap-1.75" aria-label="선택한 위치 좌표">
              <div className={coordinateCell}>
                <dt className={coordinateLabel}>위도</dt>
                <dd className={coordinateValue}>{formatCoordinate(country.lat, "N", "S")}</dd>
              </div>
              <div className={coordinateCell}>
                <dt className={coordinateLabel}>경도</dt>
                <dd className={coordinateValue}>{formatCoordinate(country.lng, "E", "W")}</dd>
              </div>
            </dl>
          </div>
        ) : (
          <p className="m-0 mt-2.75 text-[0.625rem] leading-[1.45] text-white/42">나라를 선택하면 좌표가 표시됩니다.</p>
        )}
      </div>
    </details>
  );
}
