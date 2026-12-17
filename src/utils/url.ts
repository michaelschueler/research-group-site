/**
 * Prefix a site-internal path with the configured `base` (astro.config.mjs),
 * so links and images work when the site is served from a sub-path such as
 * https://<user>.github.io/research-group-site/.
 *
 * Use it for every root-relative path: url('/research/'), url('/img/x.webp').
 * External URLs and relative paths are returned unchanged.
 */
export function url(path: string): string {
  if (!path.startsWith('/') || path.startsWith('//')) return path;
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return base + path;
}

/** The current page's path with the base removed, e.g. '/research/'. */
export function pathWithoutBase(pathname: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const rest = base && pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
  return rest.startsWith('/') ? rest : '/' + rest;
}
