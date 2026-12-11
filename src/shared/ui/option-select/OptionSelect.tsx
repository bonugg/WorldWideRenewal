import { Selector } from "@astryxdesign/core/Selector";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
  placeholder: string;
  clearable?: boolean;
  htmlName?: string;
  isLabelHidden?: boolean;
};

export function OptionSelect({ value, onChange, options, clearable = false, ...fieldProps }: Props) {
  const common = { ...fieldProps, options: [...options] };

  if (clearable) {
    return (
      <Selector
        {...common}
        hasClear
        value={value || null}
        onChange={(next) => {
          onChange(next ?? "");
        }}
      />
    );
  }

  return <Selector {...common} value={value || undefined} onChange={onChange} />;
}
