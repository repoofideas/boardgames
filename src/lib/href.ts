/** Prefix an internal link with the folder the site is served from. */
export function href(path: string, base: string = import.meta.env.BASE_URL): string {
  return base.replace(/\/+$/, '') + path;
}
