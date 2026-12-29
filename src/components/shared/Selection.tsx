import type * as React from 'react';
import { useTranslation } from 'react-i18next';

type SelectionProps = {
  OptionComponent: (...args: any[]) => any;
  optionPropsList: any[];
  selectedIndex: number;
  onChange: (value: string) => void;
};

export function Selection2({
  OptionComponent,
  optionPropsList,
  selectedIndex,
  onChange,
}: SelectionProps) {
  const { t } = useTranslation();
  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };
  return (
    <fieldset className="m-0 p-0 border-0 flex flex-wrap flex-row">
      {optionPropsList.map((props, idx) => {
        return (
          <label key={idx}>
            <input
              type="radio"
              checked={selectedIndex === idx}
              name="selection"
              value={idx}
              aria-label={t('chart_style') + ' ' + (idx + 1)}
              onChange={onInputChange}
              className="peer sr-only"
            />
            <div className="border border-transparent rounded cursor-pointer mb-[5px] peer-focus:border-ring peer-checked:border-ring">
              <OptionComponent {...props} />
            </div>
          </label>
        );
      })}
    </fieldset>
  );
}
