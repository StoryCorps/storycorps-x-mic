import { isPlaceholder } from './text.ts';
import type { SiteCopy, VideoItem } from './types.ts';

export type PageVideo = VideoItem & {
	id: string;
	title: string;
	src: string;
};

/** Playable catalog entries — the same list `/videos` renders and counts. */
export function catalogVideos(copy: SiteCopy): PageVideo[] {
	return (copy.videos ?? [])
		.filter(
			(v): v is VideoItem & { src: string; title: string } =>
				Boolean(v.src) &&
				!isPlaceholder(v.src) &&
				Boolean(v.title?.trim()) &&
				!isPlaceholder(v.title)
		)
		.map((v, i) => ({
			...v,
			id: v.id?.trim() || `video-${i}`,
			title: v.title
				.trim()
				.replace(/\s*[·•]\s*(Animation|Documentary|Montage)\s*$/i, '')
				.trim(),
			src: v.src,
			poster: v.poster || undefined
		}));
}

/** Fill every `{count}` token in the copy with the catalog size, so all pages quote one number. */
export function withVideoCount(copy: SiteCopy, count: number): SiteCopy {
	return JSON.parse(JSON.stringify(copy).replaceAll('{count}', String(count))) as SiteCopy;
}
