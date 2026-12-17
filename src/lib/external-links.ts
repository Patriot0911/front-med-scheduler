export const MAX_EXTERNAL_URL_LENGTH = 2048;

const hasSpaceOrControlChars = (value: string) => [...value].some((char) => {
  const code = char.charCodeAt(0);
  return code <= 0x20 || code === 0x7f || /\s/.test(char);
});

const parseUrl = (value: string): URL | null => {
  try {
    return new URL(value);
  } catch {
    return null;
  }
};

/**
 * The only way a stored link becomes an `href`: https, no login / password, a host, no spaces, control chars or backslashes,
 * at most 2048 chars before and after normalization (mirrors the API's `IsSafeHttpsUrl`). Anything else → null,
 * and the link is shown as plain text.
 */
export const toSafeExternalHref = (value: string): string | null => {
  if (value.length > MAX_EXTERNAL_URL_LENGTH || hasSpaceOrControlChars(value) || value.includes('\\')) return null;
  const url = parseUrl(value);
  if (!url || url.protocol !== 'https:' || url.username || url.password || !url.hostname) return null;
  return url.href.length > MAX_EXTERNAL_URL_LENGTH ? null : url.href;
};

/** As is, in punycode: a decoded IDN host could imitate another one */
export const getUrlHostname = (value: string): string | null => parseUrl(value)?.hostname || null;
