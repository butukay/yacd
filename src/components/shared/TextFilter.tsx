import { useAtomValue } from 'jotai';
import type { PrimitiveAtom } from 'jotai';
import { useTranslation } from 'react-i18next';

import { useMediaQuery } from '~/hooks/useMediaQuery';
import { useTextInput } from '~/hooks/useTextInput';
import { resolvedSkinAtom } from '~/store/app';

export function TextFilter(props: { textAtom: PrimitiveAtom<string>; placeholder?: string }) {
  const { t } = useTranslation();
  const skin = useAtomValue(resolvedSkinAtom);
  const narrow = useMediaQuery('(max-width: 380px)');
  const [onChange, text] = useTextInput(props.textAtom);
  return (
    <input
      className="appearance-none bg-input-bg rounded-lg border border-transparent box-border text-foreground inline-block text-[0.95em] outline-none px-4 transition-all duration-200 w-full h-10 shadow-[0_2px_6px_rgba(0,0,0,0.06)] placeholder:text-muted-foreground placeholder:opacity-60 focus:border-ring focus:ring-3 focus:ring-accent-soft"
      type={skin === 'graphite-lavender' || skin === 'mac' ? 'search' : 'text'}
      aria-label={props.placeholder}
      value={text}
      onChange={onChange}
      placeholder={skin === 'mac' && narrow ? t('Search') : props.placeholder}
    />
  );
}
