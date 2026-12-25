export const DEFAULT_SITE_URL = 'https://movenihon.com';

const rawSiteUrl =
  (typeof process !== 'undefined' && process.env?.PUBLIC_SITE_URL) ||
  import.meta.env?.PUBLIC_SITE_URL ||
  DEFAULT_SITE_URL;

export const SITE_URL = rawSiteUrl.trim().replace(/\/+$/, '') || DEFAULT_SITE_URL;

export const SITE_HOSTNAME = (() => {
  try {
    return new URL(SITE_URL).hostname;
  } catch {
    return 'movenihon.com';
  }
})();

export const SITE_APEX_DOMAIN = SITE_HOSTNAME.replace(/^www\./i, '');

export const SITE_CONTACT_EMAIL = `hello@${SITE_APEX_DOMAIN}`;

export const IS_STAGING =
  ((typeof process !== 'undefined' && process.env?.PUBLIC_IS_STAGING) ||
    import.meta.env?.PUBLIC_IS_STAGING) === 'true';

export function toAbsoluteUrl(pathname: string): string {
  if (/^https?:\/\//i.test(pathname)) {
    return pathname;
  }
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${SITE_URL}${normalized === '/' ? '' : normalized}`;
}
