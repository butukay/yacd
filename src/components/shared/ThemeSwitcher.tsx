import { useAtomValue } from 'jotai';
import { Contrast, Moon, Sun } from 'lucide-react';
import * as React from 'react';
import { useTranslation } from 'react-i18next';

import { Tooltip } from '~/components/shared/Tooltip';
import { switchTheme, themeAtom } from '~/store/app';

export function ThemeSwitcher({ unifiedIcon = false }: { unifiedIcon?: boolean }) {
  const theme = useAtomValue(themeAtom);
  const { t } = useTranslation();

  const themeIcon = React.useMemo(() => {
    const cls = 'animate-[yacd-theme-in_0.35s_ease-out] motion-reduce:animate-none';
    if (unifiedIcon)
      return (
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="10" cy="10" r="8.5" stroke="currentColor" fill="none" strokeWidth="1.7" />
          <path d="M10 1.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor" />
        </svg>
      );
    switch (theme) {
      case 'dark':
        return <Moon key="dark" size={20} className={cls} />;
      case 'auto':
        return <Contrast key="auto" size={20} className={cls} />;
      case 'light':
        return <Sun key="light" size={20} className={cls} />;
      default:
        console.assert(false, 'Unknown theme');
        return <Moon key="fallback" size={20} className={cls} />;
    }
  }, [theme, unifiedIcon]);

  const onChange = React.useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => switchTheme(e.target.value),
    [],
  );

  return (
    <Tooltip label={t('switch_theme')} aria-label="switch theme">
      <div className="group relative flex items-center justify-center size-10 rounded-full border border-transparent bg-[var(--color-bg-sidebar)] has-[:focus-visible]:border-ring overflow-hidden">
        <span
          className="pointer-events-none flex items-center justify-center p-[5px] text-foreground transition-opacity group-hover:opacity-60"
          aria-hidden
        >
          {themeIcon}
        </span>
        <select
          value={theme}
          onChange={onChange}
          aria-label={t('switch_theme')}
          className="absolute inset-0 size-full cursor-pointer opacity-0 [&_option]:bg-[var(--color-bg-sidebar)] [&_option]:text-foreground"
        >
          <option value="auto">Auto</option>
          <option value="dark">Dark</option>
          <option value="light">Light</option>
        </select>
      </div>
    </Tooltip>
  );
}
