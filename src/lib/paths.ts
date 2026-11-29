const base = import.meta.env.BASE_URL;

/** Resolve a root-relative path against the deployed base (`/website/` on Pages). */
export function withBase(path: string): string {
  return path.startsWith('/') ? `${base}${path.slice(1)}` : path;
}

/** The inverse of `withBase`, for comparing `Astro.url.pathname` to route literals. */
export function stripBase(pathname: string): string {
  if (base === '/' || !pathname.startsWith(base)) return pathname;
  return `/${pathname.slice(base.length)}`;
}
