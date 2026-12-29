export const LOOPBACK_API_URL = 'http://127.0.0.1:9090';

// The router serves both the dashboard and the API. Use the browser-facing
// origin, including the proxy's scheme and port, before starting any streams.
// Changing only the visual skin must never change the selected controller.
const configured = globalThis.document?.getElementById('app')?.dataset.baseUrl;
export const usesRouterOrigin =
  import.meta.env.MODE === 'openwrt' &&
  (!configured || configured === LOOPBACK_API_URL) &&
  typeof window !== 'undefined' &&
  ['http:', 'https:'].includes(window.location.protocol);

export const defaultAPIBaseURL = usesRouterOrigin
  ? window.location.origin
  : configured || LOOPBACK_API_URL;

// The connection editor spells out :80 or :443, whereas location.origin
// omits default ports. Treat only the exact root endpoint as equivalent.
export function isRouterAPI(baseURL: string) {
  if (!usesRouterOrigin) return false;
  try {
    return new URL(baseURL).href === defaultAPIBaseURL + '/';
  } catch {
    return false;
  }
}
