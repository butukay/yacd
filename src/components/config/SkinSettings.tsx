import { useAtomValue } from 'jotai';
import { Check, Contrast, Laptop, Moon, Router, Smartphone, Sparkles, Sun } from 'lucide-react';
import * as React from 'react';
import { useTranslation } from 'react-i18next';

import Select from '~/components/shared/Select';
import { cn } from '~/lib/utils';
import {
  detectPlatformSkin,
  RESOLVED_SKINS,
  resolveColorScheme,
  SKIN_META,
  type ResolvedSkin,
  type SkinPreference,
  type ThemePreference,
} from '~/modules/skin';
import { resolvedSkinAtom, skinAtom, switchSkin, switchTheme, themeAtom } from '~/store/app';

const labelClass =
  'yacd-setting-label pt-2.5 pb-2 text-[0.85rem] tracking-[0.5px] uppercase text-muted-foreground';

const skinIcons: Record<SkinPreference, React.ComponentType<{ className?: string }>> = {
  auto: Sparkles,
  'graphite-lavender': Contrast,
  iphone: Smartphone,
  mac: Laptop,
  openwrt: Router,
};

const COLOR_MODES: Array<{
  id: ThemePreference;
  labelKey: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'auto', labelKey: 'color_mode_auto', Icon: Contrast },
  { id: 'light', labelKey: 'color_mode_light', Icon: Sun },
  { id: 'dark', labelKey: 'color_mode_dark', Icon: Moon },
];

export function SkinSettings() {
  const { t } = useTranslation();
  const skin = useAtomValue(resolvedSkinAtom);
  const skinPref = useAtomValue(skinAtom);
  const themePref = useAtomValue(themeAtom) as ThemePreference;
  const detectedSkin = React.useMemo<ResolvedSkin>(() => detectPlatformSkin(), []);
  const activeScheme = resolveColorScheme(themePref);

  const skinOptions: Array<{
    id: SkinPreference;
    label: string;
    subtitle?: string;
    swatches: [string, string, string];
  }> = [
    {
      id: 'auto',
      label: t('skin_auto'),
      subtitle: t(SKIN_META[detectedSkin].labelKey),
      swatches: SKIN_META[detectedSkin].swatches[activeScheme],
    },
    ...RESOLVED_SKINS.map((id) => ({
      id,
      label: t(SKIN_META[id].labelKey),
      swatches: SKIN_META[id].swatches[activeScheme],
    })),
  ];

  if (skin === 'graphite-lavender' || skin === 'openwrt' || skin === 'mac') {
    return (
      <div className="yacd-appearance">
        <label>
          <span className={labelClass}>{t('interface_theme')}</span>
          <Select
            options={skinOptions.map(({ id, label, subtitle }) => [
              id,
              subtitle ? `${label} · ${subtitle}` : label,
            ])}
            selected={skinPref}
            onChange={(event) => switchSkin(event.target.value as SkinPreference)}
          />
        </label>
        {skin === 'mac' ? (
          <div className="mac-appearance-picker">
            <span className={labelClass}>{t('color_mode')}</span>
            <div className="yacd-color-modes" role="group" aria-label={t('color_mode')}>
              {COLOR_MODES.map(({ id, labelKey }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={themePref === id}
                  onClick={() => switchTheme(id)}
                >
                  <span className="mac-appearance-sample" data-mode={id} aria-hidden="true" />
                  {t(labelKey)}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <label>
            <span className={labelClass}>{t('color_mode')}</span>
            <Select
              options={COLOR_MODES.map(({ id, labelKey }) => [id, t(labelKey)])}
              selected={themePref}
              onChange={(event) => switchTheme(event.target.value)}
            />
          </label>
        )}
      </div>
    );
  }

  return (
    <div className="yacd-appearance col-span-full flex flex-col gap-5">
      <div>
        <div className={labelClass}>{t('interface_theme')}</div>
        <div className="yacd-skin-options grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {skinOptions.map((option) => {
            const selected = skinPref === option.id;
            const Icon = skinIcons[option.id];
            const [bg, surface, accent] = option.swatches;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={selected}
                onClick={() => switchSkin(option.id)}
                className={cn(
                  'group relative flex flex-col items-start gap-2.5 rounded-card border p-3 text-left transition-[border-color,background-color,box-shadow] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2',
                  selected
                    ? 'border-primary bg-accent-soft/60 shadow-segment'
                    : 'border-border bg-secondary/45 hover:border-primary/60 hover:bg-accent',
                )}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <div
                    className="flex h-6 w-12 items-center gap-1 rounded-[5px] border border-black/15 p-1"
                    style={{ backgroundColor: bg }}
                    aria-hidden="true"
                  >
                    <span
                      className="h-full flex-1 rounded-[3px]"
                      style={{ backgroundColor: surface }}
                    />
                    <span
                      className="h-full w-3 rounded-[3px]"
                      style={{ backgroundColor: accent }}
                    />
                  </div>
                  {selected ? (
                    <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-3" strokeWidth={2.6} />
                    </span>
                  ) : (
                    <Icon className="size-4 text-muted-foreground transition-colors group-hover:text-foreground" />
                  )}
                </div>
                <div className="min-w-0 w-full">
                  <div className="truncate text-[0.84rem] font-semibold text-foreground-strong">
                    {option.label}
                  </div>
                  {option.subtitle ? (
                    <div className="truncate text-[0.72rem] text-muted-foreground">
                      {option.subtitle}
                    </div>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className={labelClass}>{t('color_mode')}</div>
        <div className="yacd-color-modes inline-flex items-center gap-1 rounded-card border border-border bg-secondary p-1">
          {COLOR_MODES.map(({ id, labelKey, Icon }) => {
            const active = themePref === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => switchTheme(id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-[calc(var(--border-radius)-2px)] px-3 py-1.5 text-[0.82rem] font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-ring',
                  active
                    ? 'bg-card text-foreground-strong shadow-segment'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className="size-3.5" />
                {t(labelKey)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
