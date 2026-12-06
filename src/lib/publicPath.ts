/** Next's Link prefixes app routes; files in public/ need an explicit base path instead. */
export function publicPath(path: string): string {
  return `${process.env.CWP_BASE_PATH ?? ''}/${path.replace(/^\/+/, '')}`
}

/** Link routing can include a trailing slash on the static export; UI state ignores it. */
export function routeKey(pathname: string): string {
  return pathname.replace(/\/+$/, '') || '/'
}
