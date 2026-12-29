export const RESOLVED_SKINS = ['graphite-lavender', 'iphone', 'mac', 'openwrt'] as const;

export type ResolvedSkin = (typeof RESOLVED_SKINS)[number];
export type SkinPreference = 'auto' | ResolvedSkin;
export type ThemePreference = 'auto' | 'light' | 'dark';
export type ResolvedColorScheme = 'light' | 'dark';

export type SkinMeta = {
  id: ResolvedSkin;
  labelKey: string;
  defaultLabel: string;
  swatches: {
    dark: [string, string, string];
    light: [string, string, string];
  };
  themeColor: {
    dark: string;
    light: string;
  };
};

export const SKIN_META: Record<ResolvedSkin, SkinMeta> = {
  'graphite-lavender': {
    id: 'graphite-lavender',
    labelKey: 'skin_graphite_lavender',
    defaultLabel: 'Graphite Lavender',
    swatches: {
      dark: ['#14121b', '#1c1926', '#c4b5fd'],
      light: ['#f5f2f8', '#ffffff', '#5c5293'],
    },
    themeColor: {
      dark: '#14121b',
      light: '#f5f2f8',
    },
  },
  iphone: {
    id: 'iphone',
    labelKey: 'skin_iphone',
    defaultLabel: 'iOS 27',
    swatches: {
      dark: ['#000000', '#1c1c1e', '#0a84ff'],
      light: ['#f2f2f7', '#ffffff', '#007aff'],
    },
    themeColor: {
      dark: '#000000',
      light: '#f2f2f7',
    },
  },
  mac: {
    id: 'mac',
    labelKey: 'skin_mac',
    defaultLabel: 'macOS',
    swatches: {
      dark: ['#1e1e20', '#282c3a', '#0a84ff'],
      light: ['#ffffff', '#dee8fc', '#007aff'],
    },
    themeColor: {
      dark: '#1e1e20',
      light: '#ffffff',
    },
  },
  openwrt: {
    id: 'openwrt',
    labelKey: 'skin_openwrt',
    defaultLabel: 'OpenWrt LuCI',
    swatches: {
      dark: ['#222222', '#282828', '#4da1c0'],
      light: ['#ffffff', '#f9f9f9', '#1976d2'],
    },
    themeColor: {
      dark: '#222222',
      light: '#333333',
    },
  },
};

export function isResolvedSkin(value: unknown): value is ResolvedSkin {
  return typeof value === 'string' && (RESOLVED_SKINS as readonly string[]).includes(value);
}

export function isSkinPreference(value: unknown): value is SkinPreference {
  return value === 'auto' || isResolvedSkin(value);
}

export function parseSkinPreference(value: string | undefined): SkinPreference | undefined {
  if (value === 'macos') return 'mac';
  if (value === 'ios' || value === 'ios27') return 'iphone';
  return isSkinPreference(value) ? value : undefined;
}

function isEmbeddedInLuci(): boolean {
  try {
    const path = window.location.pathname.toLowerCase();
    const host = window.location.hostname.toLowerCase();
    if (path.includes('/cgi-bin/luci') || path.includes('/luci-static')) return true;
    if (host.includes('openwrt') || host.includes('luci')) return true;
    if (window.self !== window.top) {
      const ref = document.referrer.toLowerCase();
      if (ref.includes('/cgi-bin/luci') || ref.includes('openwrt')) return true;
    }
  } catch {
    // ignore cross-origin access errors
  }
  return false;
}

export function detectPlatformSkin(): ResolvedSkin {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 'graphite-lavender';
  }

  if (isEmbeddedInLuci()) {
    return 'openwrt';
  }

  const ua = navigator.userAgent || '';
  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ||
    navigator.platform ||
    '';

  const isIOS =
    /iPhone|iPod|iPad/i.test(ua) ||
    (/Mac/i.test(platform) &&
      typeof navigator.maxTouchPoints === 'number' &&
      navigator.maxTouchPoints > 1);
  if (isIOS) {
    return 'iphone';
  }

  const isMac = /Macintosh|Mac OS X/i.test(ua) || /macOS|Mac/i.test(platform);
  if (isMac) {
    return 'mac';
  }

  return 'graphite-lavender';
}

export function resolveSkin(preference: SkinPreference): ResolvedSkin {
  return preference === 'auto' ? detectPlatformSkin() : preference;
}

export function resolveColorScheme(theme: ThemePreference): ResolvedColorScheme {
  if (theme === 'dark' || theme === 'light') return theme;
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}
