/**
 * Public origin for canonical / Open Graph URLs. Prerender runs on a fake host
 * (`http://sveltekit-prerender`), so `page.url.origin` can't be used in meta tags.
 * Override with `VITE_SITE_URL` for staging or the github.io project URL.
 */
export const SITE_URL = (
	(import.meta.env.VITE_SITE_URL as string | undefined) ?? 'https://sharedpurpose.storycorps.org'
).replace(/\/$/, '');

export const SITE_NAME = 'Shared Purpose';

/** Absolute public URL for a base-prefixed path (e.g. from `assetUrl` or `page.url.pathname`). */
export function siteUrl(path: string): string {
	return new URL(path, `${SITE_URL}/`).href;
}
