import { asset, resolve } from '$app/paths';

/**
 * Kit 3 `resolve` typing is awkward for param-less routes (`{}` vs `Record<string, never>`).
 * Runtime only needs the route id; cast keeps svelte-check quiet.
 */
export function appPath(route: '/' | '/videos'): string {
	return (resolve as (id: typeof route, params?: Record<string, never>) => string)(route, {});
}

/** Deep link into `/videos?v=<id>` for share / open-from-URL. */
export function videoSharePath(videoId: string): string {
	return `${appPath('/videos')}?v=${encodeURIComponent(videoId)}`;
}

/** Copy uses these placeholder anchors for the download CTAs; swap a PDF here when it's revised. */
const DOWNLOADS: Record<string, string> = {
	'#download-report': '/media/pdfs/Shared_Purpose_V23.pdf',
	'#download-checklist': '/media/pdfs/Shared_Purpose_Checklist_V4.pdf'
};

/** PDFs open in a new tab (the browser viewer offers download) so the scrolly page keeps its place. */
export function fileLinkAttrs(href: string): { target?: '_blank'; rel?: string } {
	return /\.pdf(?:[?#]|$)/i.test(href) ? { target: '_blank', rel: 'noopener' } : {};
}

/**
 * Prefix known app routes and `static/` files with `paths.base` so prerender / GH Pages
 * links stay in-base. Download placeholders resolve to their PDFs. Leaves other hashes,
 * absolute URLs, and unknown paths unchanged.
 */
export function resolveAppHref(href: string | undefined | null): string {
	const raw = (href ?? '').trim();
	if (!raw) return '';
	const download = DOWNLOADS[raw.toLowerCase()];
	if (download) return assetUrl(download);
	if (raw.startsWith('/media/')) return assetUrl(raw);
	if (raw === '/') return appPath('/');
	if (raw === '/videos' || raw.startsWith('/videos?') || raw.startsWith('/videos#')) {
		return `${appPath('/videos')}${raw.slice('/videos'.length)}`;
	}
	return raw;
}

/** Absolute URL for Web Share / clipboard (client-only; falls back to the path). */
export function absoluteUrl(pathOrUrl: string): string {
	if (/^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(pathOrUrl)) return pathOrUrl;
	if (typeof window === 'undefined') return pathOrUrl;
	return new URL(pathOrUrl, window.location.origin).href;
}

/**
 * Resolve a `static/` file (e.g. `/media/figma/decor/x.svg`) with the configured base path.
 * Accepts paths coming from ArchieML copy, so the argument is a plain string.
 */
function encodeStaticPath(path: string): string {
	return path
		.replace(/^\//, '')
		.split('/')
		.map((segment) => {
			let decoded = segment;
			try {
				decoded = decodeURIComponent(segment);
			} catch {
				/* keep raw segment */
			}
			/* Percent-encode spaces, `&`, etc. Required for GitHub Pages / real HTTP hosts. */
			return encodeURIComponent(decoded);
		})
		.join('/');
}

export function assetUrl(path: string | undefined | null): string {
	if (!path) return '';
	if (/^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(path) || path.startsWith('data:')) return path;
	return (asset as (file: string) => string)(encodeStaticPath(path));
}
